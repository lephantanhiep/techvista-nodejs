const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');
const { validationErrors } = require('../middleware/validation');

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return String(forwarded).split(',')[0].trim().slice(0, 64);
  return String(req.socket?.remoteAddress || '').replace('::ffff:', '').slice(0, 64) || null;
}

async function regenerateSession(req, user) {
  await new Promise((resolve, reject) => {
    req.session.regenerate((error) => (error ? reject(error) : resolve()));
  });
  req.session.user = {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role
  };
}

exports.profile = async (req, res) => {
  const user = await UserModel.findById(req.session.user.id);
  res.render('account/profile', { title: 'Hồ sơ cá nhân', user, errors: [] });
};

exports.updateProfile = async (req, res) => {
  const errors = validationErrors(req);
  const user = await UserModel.findById(req.session.user.id);
  if (errors.length) {
    return res.status(422).render('account/profile', {
      title: 'Hồ sơ cá nhân', user: { ...user, ...req.body }, errors
    });
  }
  await UserModel.updateProfile(req.session.user.id, req.body);
  req.session.user.fullName = req.body.fullName;
  req.flash('success', 'Đã cập nhật hồ sơ cá nhân.');
  return res.redirect('/tai-khoan/ho-so');
};

exports.showChangePassword = (req, res) => {
  res.render('account/change-password', { title: 'Đổi mật khẩu', errors: [] });
};

exports.changePassword = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    return res.status(422).render('account/change-password', {
      title: 'Đổi mật khẩu', errors
    });
  }

  const user = await UserModel.getWithPassword(req.session.user.id);
  const matched = await bcrypt.compare(req.body.currentPassword, user.password_hash);
  if (!matched) {
    return res.status(422).render('account/change-password', {
      title: 'Đổi mật khẩu', errors: ['Mật khẩu hiện tại không đúng.']
    });
  }

  const reusedPassword = await bcrypt.compare(req.body.newPassword, user.password_hash);
  if (reusedPassword) {
    return res.status(422).render('account/change-password', {
      title: 'Đổi mật khẩu', errors: ['Mật khẩu mới phải khác mật khẩu hiện tại.']
    });
  }

  const passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  await UserModel.updatePassword(user.id, passwordHash);
  await UserModel.recordLoginActivity({
    userId: user.id,
    email: user.email,
    ipAddress: clientIp(req),
    userAgent: String(req.get('user-agent') || '').slice(0, 500) || null,
    status: 'password_changed',
    note: 'Mật khẩu tài khoản đã được thay đổi.'
  });

  // Đổi session id sau khi đổi mật khẩu để tăng an toàn cho phiên hiện tại.
  await regenerateSession(req, user);
  req.flash('success', 'Đổi mật khẩu thành công. Phiên đăng nhập đã được làm mới.');
  return res.redirect('/tai-khoan/bao-mat');
};

exports.security = async (req, res) => {
  const userId = req.session.user.id;
  const [security, activities] = await Promise.all([
    UserModel.getSecuritySummary(userId),
    UserModel.listLoginActivity(userId, 15)
  ]);
  res.render('account/security', {
    title: 'Bảo mật tài khoản',
    security,
    activities
  });
};
