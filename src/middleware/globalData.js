const CartModel = require('../models/CartModel');

async function attachGlobalData(req, res, next) {
  try {
    res.locals.currentUser = req.session.user || null;
    res.locals.successMessages = req.flash('success');
    res.locals.errorMessages = req.flash('error');
    res.locals.infoMessages = req.flash('info');
    // Alias giữ tương thích với các EJS cũ của giao diện TechVista.
    res.locals.success = res.locals.successMessages;
    res.locals.error = res.locals.errorMessages;
    res.locals.currentPath = req.path;
    res.locals.cartCount = 0;

    if (req.session.user?.id) {
      const summary = await CartModel.summary(req.session.user.id);
      res.locals.cartCount = summary.totalQuantity;
    }

    res.locals.formatCurrency = (value) => new Intl.NumberFormat('vi-VN', {
      style: 'currency', currency: 'VND', maximumFractionDigits: 0
    }).format(Number(value || 0));
    res.locals.formatDateTime = (value) => value
      ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
      : '-';
    res.locals.statusLabel = {
      pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', shipping: 'Đang giao',
      completed: 'Hoàn thành', cancelled: 'Đã hủy', active: 'Hoạt động',
      inactive: 'Tạm ẩn', blocked: 'Đã khóa', approved: 'Đã duyệt',
      rejected: 'Từ chối', new: 'Mới', processing: 'Đang xử lý', resolved: 'Đã xử lý',
      unpaid: 'Chưa thanh toán', paid: 'Đã thanh toán', refunded: 'Đã hoàn tiền',
      customer: 'Khách hàng', admin: 'Quản trị viên'
    };
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { attachGlobalData };
