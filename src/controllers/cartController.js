const CartModel = require('../models/CartModel');
const ProductModel = require('../models/ProductModel');
const CouponModel = require('../models/CouponModel');
const { toPositiveInt, calculateShippingFee } = require('../utils/helpers');

exports.index = async (req, res) => {
  const repairResult = await CartModel.repair(req.session.user.id);
  if (repairResult.removed.length || repairResult.adjusted.length) {
    if (repairResult.removed.length) {
      req.flash('info', `Đã bỏ ${repairResult.removed.length} sản phẩm hết hàng hoặc ngừng bán khỏi giỏ.`);
    }
    if (repairResult.adjusted.length) {
      const names = repairResult.adjusted.map((item) => `${item.name} còn ${item.quantity}`).join(', ');
      req.flash('info', `Đã đồng bộ số lượng theo tồn kho: ${names}.`);
    }
    return res.redirect('/gio-hang');
  }

  const [items, summary] = await Promise.all([
    CartModel.getItems(req.session.user.id),
    CartModel.summary(req.session.user.id)
  ]);
  const availableCoupons = await CouponModel.listAvailableForUser(
    req.session.user.id,
    summary.subtotal
  );
  const shippingFee = calculateShippingFee(summary.subtotal);
  const freeShippingRemaining = Math.max(0, 10_000_000 - Number(summary.subtotal));

  res.render('cart/index', {
    title: 'Giỏ hàng',
    items,
    summary,
    availableCoupons,
    shippingFee,
    freeShippingRemaining
  });
};

exports.add = async (req, res) => {
  const product = await ProductModel.findById(req.body.productId);
  if (!product) {
    req.flash('error', 'Không tìm thấy sản phẩm.');
    return res.redirect('/san-pham');
  }
  try {
    const quantity = toPositiveInt(req.body.quantity, 1, 99);
    await CartModel.add(req.session.user.id, product.id, quantity);
    req.flash('success', `Đã thêm ${product.name} vào giỏ hàng.`);
  } catch (error) {
    req.flash('error', error.message);
  }
  return res.redirect(req.get('referer') || '/gio-hang');
};

exports.update = async (req, res) => {
  try {
    const quantity = toPositiveInt(req.body.quantity, 1, 99);
    await CartModel.update(req.session.user.id, req.params.itemId, quantity);
    req.flash('success', 'Đã cập nhật số lượng.');
  } catch (error) {
    req.flash('error', error.message);
  }
  return res.redirect('/gio-hang');
};

exports.remove = async (req, res) => {
  await CartModel.remove(req.session.user.id, req.params.itemId);
  req.flash('success', 'Đã xóa sản phẩm khỏi giỏ hàng.');
  return res.redirect('/gio-hang');
};

exports.clear = async (req, res) => {
  await CartModel.clear(req.session.user.id);
  req.flash('success', 'Đã xóa toàn bộ sản phẩm khỏi giỏ hàng.');
  return res.redirect('/gio-hang');
};
