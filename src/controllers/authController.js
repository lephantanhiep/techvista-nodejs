const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');
const { validationErrors } = require('../middleware/validation');

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return String(forwarded).split(',')[0].trim().slice(0, 64);
  return String(req.socket?.remoteAddress || '').replace('::ffff:', '').slice(0, 64) || null;
}

function userAgent(req) {
  return String(req.get('user-agent') || '').slice(0, 500) || null;
}

function minutesUntil(dateValue) {
  const milliseconds = new Date(dateValue).getTime() - Date.now();
  return Math.max(1, Math.ceil(milliseconds / 60000));
}

async function regenerateSession(req) {
  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
}

exports.showLogin = (req, res) => {
  res.render('auth/login', { title: 'Đăng nhập', errors: [], old: {} });
};

exports.login = async (req, res) => {
  const errors = validationErrors(req);
  const email = String(req.body.email || '').trim().toLowerCase();
  const activityBase = {
    email,
    ipAddress: clientIp(req),
    userAgent: userAgent(req)
  };

  if (errors.length) {
    return res.status(422).render('auth/login', {
      title: 'Đăng nhập', errors, old: { email }
    });
  }

  let user = await UserModel.findByEmail(email);

  // Tự mở khóa khi thời hạn khóa tạm đã kết thúc.
  if (user?.locked_until && new Date(user.locked_until) <= new Date()) {
    await UserModel.clearExpiredLock(user.id);
    user = await UserModel.findByEmail(email);
  }

  if (user?.locked_until && new Date(user.locked_until) > new Date()) {
    await UserModel.recordLoginActivity({
      ...activityBase,
      userId: user.id,
      status: 'blocked',
      note: 'Tài khoản đang bị khóa tạm do đăng nhập sai nhiều lần.'
    });
    return res.status(423).render('auth/login', {
      title: 'Đăng nhập',
      errors: [`Tài khoản đang bị khóa tạm. Vui lòng thử lại sau khoảng ${minutesUntil(user.locked_until)} phút.`],
      old: { email }
    });
  }

  const validPassword = user && await bcrypt.compare(req.body.password, user.password_hash);
  if (!validPassword) {
    let lockedNow = false;
    if (user) {
      const security = await UserModel.registerFailedLogin(
        user.id,
        MAX_LOGIN_ATTEMPTS,
        LOCK_MINUTES
      );
      lockedNow = Boolean(security.locked_until && new Date(security.locked_until) > new Date());
    }

    await UserModel.recordLoginActivity({
      ...activityBase,
      userId: user?.id || null,
      status: lockedNow ? 'blocked' : 'failed',
      note: lockedNow
        ? `Đã khóa tạm ${LOCK_MINUTES} phút sau ${MAX_LOGIN_ATTEMPTS} lần đăng nhập sai.`
        : 'Email hoặc mật khẩu không chính xác.'
    });

    return res.status(401).render('auth/login', {
      title: 'Đăng nhập',
      errors: [lockedNow
        ? `Đăng nhập sai quá ${MAX_LOGIN_ATTEMPTS} lần. Tài khoản đã bị khóa tạm ${LOCK_MINUTES} phút.`
        : 'Email hoặc mật khẩu không chính xác.'],
      old: { email }
    });
  }

  if (user.status !== 'active') {
    await UserModel.recordLoginActivity({
      ...activityBase,
      userId: user.id,
      status: 'blocked',
      note: 'Tài khoản bị quản trị viên khóa.'
    });
    return res.status(403).render('auth/login', {
      title: 'Đăng nhập', errors: ['Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.'],
      old: { email }
    });
  }

  // Tạo session id mới sau khi đăng nhập để giảm nguy cơ session fixation.
  const returnTo = req.session.returnTo;
  await regenerateSession(req);
  req.session.user = {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role
  };

  await UserModel.updateLastLogin(user.id, activityBase.ipAddress);
  await UserModel.recordLoginActivity({
    ...activityBase,
    userId: user.id,
    status: 'success',
    note: 'Đăng nhập thành công.'
  });

  const destination = returnTo || (user.role === 'admin' ? '/admin' : '/');
  req.flash('success', `Xin chào ${user.full_name}!`);
  return res.redirect(destination);
};

exports.showRegister = (req, res) => {
  res.render('auth/register', { title: 'Đăng ký', errors: [], old: {} });
};

exports.register = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    return res.status(422).render('auth/register', {
      title: 'Đăng ký', errors, old: req.body
    });
  }

  const duplicate = await UserModel.findByEmail(req.body.email);
  if (duplicate) {
    return res.status(409).render('auth/register', {
      title: 'Đăng ký', errors: ['Email đã được sử dụng.'], old: req.body
    });
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const userId = await UserModel.create({
    fullName: req.body.fullName,
    email: req.body.email,
    passwordHash,
    phone: req.body.phone,
    address: req.body.address
  });

  await regenerateSession(req);
  req.session.user = {
    id: userId,
    fullName: req.body.fullName,
    email: req.body.email,
    role: 'customer'
  };
  await UserModel.recordLoginActivity({
    userId,
    email: req.body.email,
    ipAddress: clientIp(req),
    userAgent: userAgent(req),
    status: 'registered',
    note: 'Tạo tài khoản khách hàng và đăng nhập tự động.'
  });
  req.flash('success', 'Đăng ký thành công. Tài khoản đã được đăng nhập.');
  return res.redirect('/');
};

exports.logout = async (req, res, next) => {
  const sessionUser = req.session.user;
  if (sessionUser) {
    try {
      await UserModel.recordLoginActivity({
        userId: sessionUser.id,
        email: sessionUser.email,
        ipAddress: clientIp(req),
        userAgent: userAgent(req),
        status: 'logout',
        note: 'Người dùng chủ động đăng xuất.'
      });
    } catch (error) {
      console.error('[Logout activity error]', error);
    }
  }

  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('techvista.sid');
    return res.redirect('/');
  });
};
