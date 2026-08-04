const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');
const { validationErrors } = require('../middleware/validation');

exports.showLogin = (req, res) => {
  res.render('auth/login', { title: 'Đăng nhập', errors: [], old: {} });
};

exports.login = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    return res.status(422).render('auth/login', {
      title: 'Đăng nhập', errors, old: { email: req.body.email }
    });
  }

  const user = await UserModel.findByEmail(req.body.email);
  const validPassword = user && await bcrypt.compare(req.body.password, user.password_hash);
  if (!validPassword) {
    return res.status(401).render('auth/login', {
      title: 'Đăng nhập', errors: ['Email hoặc mật khẩu không chính xác.'],
      old: { email: req.body.email }
    });
  }
  if (user.status !== 'active') {
    return res.status(403).render('auth/login', {
      title: 'Đăng nhập', errors: ['Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.'],
      old: { email: req.body.email }
    });
  }

  req.session.user = {
    id: user.id,
    fullName: user.full_name,
    email: user.email,
    role: user.role
  };
  await UserModel.updateLastLogin(user.id);
  const destination = req.session.returnTo || (user.role === 'admin' ? '/admin' : '/');
  delete req.session.returnTo;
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
  req.session.user = {
    id: userId,
    fullName: req.body.fullName,
    email: req.body.email,
    role: 'customer'
  };
  req.flash('success', 'Đăng ký thành công. Tài khoản đã được đăng nhập.');
  return res.redirect('/');
};

exports.logout = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('techvista.sid');
    return res.redirect('/');
  });
};
