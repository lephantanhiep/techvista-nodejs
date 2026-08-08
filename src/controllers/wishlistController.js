const WishlistModel = require('../models/WishlistModel');

exports.index = async (req, res) => {
  const products = await WishlistModel.list(req.session.user.id);
  res.render('wishlist/index', {
    title: 'Sản phẩm yêu thích', products,
    wishlistIds: products.map((item) => Number(item.id))
  });
};

exports.toggle = async (req, res) => {
  const added = await WishlistModel.toggle(req.session.user.id, req.params.productId);
  req.flash('success', added ? 'Đã thêm vào danh sách yêu thích.' : 'Đã xóa khỏi danh sách yêu thích.');
  return res.redirect(req.get('referer') || '/yeu-thich');
};

exports.moveToCart = async (req, res) => {
  try {
    const productName = await WishlistModel.moveToCart(
      req.session.user.id,
      req.params.productId
    );
    req.flash('success', `Đã chuyển ${productName} vào giỏ hàng.`);
  } catch (error) {
    req.flash('error', error.message);
  }
  return res.redirect('/yeu-thich');
};

exports.moveAllToCart = async (req, res) => {
  try {
    const result = await WishlistModel.moveAllToCart(req.session.user.id);
    if (result.moved.length) {
      req.flash('success', `Đã chuyển ${result.moved.length} sản phẩm vào giỏ hàng.`);
    }
    if (result.skipped.length) {
      req.flash('info', `${result.skipped.length} sản phẩm được giữ lại vì hết hàng hoặc giỏ đã đạt tồn kho.`);
    }
    if (!result.moved.length && !result.skipped.length) {
      req.flash('info', 'Danh sách yêu thích đang trống.');
    }
  } catch (error) {
    req.flash('error', error.message);
  }
  return res.redirect('/yeu-thich');
};
