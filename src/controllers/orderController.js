const UserModel = require('../models/UserModel');
const CartModel = require('../models/CartModel');
const OrderModel = require('../models/OrderModel');
const CouponModel = require('../models/CouponModel');
const { validationErrors } = require('../middleware/validation');
const { calculateCouponDiscount, calculateShippingFee } = require('../utils/helpers');

exports.checkout = async (req, res) => {
  const [user, items, summary] = await Promise.all([
    UserModel.findById(req.session.user.id),
    CartModel.getItems(req.session.user.id),
    CartModel.summary(req.session.user.id)
  ]);
  if (!items.length) {
    req.flash('error', 'Giỏ hàng đang trống.');
    return res.redirect('/gio-hang');
  }

  const requestedCode = String(req.query.coupon || '').trim();
  const coupon = requestedCode
    ? await CouponModel.findValidByCode(requestedCode, req.session.user.id)
    : null;
  const errors = [];
  if (requestedCode && !coupon) {
    errors.push('Mã giảm giá không hợp lệ hoặc tài khoản đã hết lượt sử dụng.');
  }
  const discount = calculateCouponDiscount(coupon, summary.subtotal);
  if (coupon && !discount) {
    errors.push(`Đơn hàng chưa đạt mức tối thiểu ${coupon.min_order_amount}.`);
  }
  const shippingFee = calculateShippingFee(summary.subtotal - discount);

  res.status(errors.length ? 422 : 200).render('orders/checkout', {
    title: 'Thanh toán', user, items, summary,
    coupon, discount, shippingFee,
    errors, old: requestedCode ? { couponCode: requestedCode } : {}
  });
};

exports.previewCoupon = async (req, res) => {
  const [user, items, summary] = await Promise.all([
    UserModel.findById(req.session.user.id),
    CartModel.getItems(req.session.user.id),
    CartModel.summary(req.session.user.id)
  ]);
  const coupon = req.body.couponCode
    ? await CouponModel.findValidByCode(req.body.couponCode, req.session.user.id)
    : null;
  const errors = [];
  if (req.body.couponCode && !coupon) errors.push('Mã giảm giá không hợp lệ hoặc đã hết hạn.');
  const discount = calculateCouponDiscount(coupon, summary.subtotal);
  if (coupon && !discount) errors.push(`Đơn hàng chưa đạt mức tối thiểu ${coupon.min_order_amount}.`);
  const shippingFee = calculateShippingFee(summary.subtotal - discount);
  res.status(errors.length ? 422 : 200).render('orders/checkout', {
    title: 'Thanh toán', user, items, summary,
    coupon, discount, shippingFee, errors, old: req.body
  });
};

exports.create = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    const [user, items, summary] = await Promise.all([
      UserModel.findById(req.session.user.id),
      CartModel.getItems(req.session.user.id),
      CartModel.summary(req.session.user.id)
    ]);
    return res.status(422).render('orders/checkout', {
      title: 'Thanh toán', user, items, summary,
      coupon: null, discount: 0,
      shippingFee: calculateShippingFee(summary.subtotal),
      errors, old: req.body
    });
  }
  try {
    const orderCode = await OrderModel.createFromCart(req.session.user.id, req.body);
    req.flash('success', `Đặt hàng thành công. Mã đơn: ${orderCode}`);
    return res.redirect(`/don-hang/${orderCode}`);
  } catch (error) {
    req.flash('error', error.message);
    return res.redirect('/don-hang/thanh-toan');
  }
};

exports.history = async (req, res) => {
  const orders = await OrderModel.listByUser(req.session.user.id);
  res.render('orders/history', { title: 'Lịch sử đơn hàng', orders });
};

exports.detail = async (req, res, next) => {
  const order = await OrderModel.findByCode(req.params.code, req.session.user.id);
  if (!order) return next();
  res.render('orders/detail', { title: `Đơn hàng ${order.order_code}`, order });
};

exports.cancel = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    req.flash('error', errors.join(' '));
    return res.redirect(`/don-hang/${req.params.code}`);
  }

  try {
    await OrderModel.cancelByUser(req.params.code, req.session.user.id, req.body.reason);
    req.flash('success', 'Đã hủy đơn hàng và hoàn lại tồn kho.');
  } catch (error) {
    req.flash('error', error.message);
  }
  return res.redirect(`/don-hang/${req.params.code}`);
};
