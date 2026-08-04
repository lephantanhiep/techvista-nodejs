function requireAuth(req, res, next) {
  if (!req.session.user) {
    req.session.returnTo = req.originalUrl;
    req.flash('error', 'Vui lòng đăng nhập để tiếp tục.');
    return res.redirect('/auth/dang-nhap');
  }
  return next();
}

function requireGuest(req, res, next) {
  if (req.session.user) return res.redirect('/');
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) {
    req.flash('error', 'Vui lòng đăng nhập tài khoản quản trị.');
    return res.redirect('/auth/dang-nhap');
  }
  if (req.session.user.role !== 'admin') {
    return res.status(403).render('errors/403', { title: 'Không có quyền truy cập' });
  }
  return next();
}

module.exports = { requireAuth, requireGuest, requireAdmin };
