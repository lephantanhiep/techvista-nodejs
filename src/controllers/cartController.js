const CartModel = require('../models/CartModel');
const ProductModel = require('../models/ProductModel');
const { toPositiveInt } = require('../utils/helpers');

exports.index = async (req, res) => {
  const [items, summary] = await Promise.all([
    CartModel.getItems(req.session.user.id),
    CartModel.summary(req.session.user.id)
  ]);
  res.render('cart/index', { title: 'Giỏ hàng', items, summary });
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
