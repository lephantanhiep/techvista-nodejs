const bcrypt = require('bcryptjs');
const UserModel = require('../models/UserModel');
const { validationErrors } = require('../middleware/validation');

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
  const passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  await UserModel.updatePassword(user.id, passwordHash);
  req.flash('success', 'Đổi mật khẩu thành công.');
  return res.redirect('/tai-khoan/ho-so');
};
