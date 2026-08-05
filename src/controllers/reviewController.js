const ReviewModel = require('../models/ReviewModel');
const ProductModel = require('../models/ProductModel');
const { validationErrors } = require('../middleware/validation');

exports.store = async (req, res) => {
  const product = await ProductModel.findById(req.params.productId);
  if (!product) {
    req.flash('error', 'Không tìm thấy sản phẩm.');
    return res.redirect('/san-pham');
  }
  const errors = validationErrors(req);
  if (errors.length) {
    req.flash('error', errors.join(' '));
    return res.redirect(`/san-pham/${product.slug}#reviews`);
  }
  await ReviewModel.upsert(
    req.session.user.id, product.id, Number(req.body.rating), req.body.comment
  );
  req.flash('success', 'Đánh giá đã được gửi và đang chờ quản trị viên duyệt.');
  return res.redirect(`/san-pham/${product.slug}#reviews`);
};
