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
