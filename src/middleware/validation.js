const { body, validationResult } = require('express-validator');

function validationErrors(req) {
  return validationResult(req).array().map((item) => item.msg);
}

const registerRules = [
  body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Họ tên phải từ 2 đến 100 ký tự.'),
  body('email').trim().isEmail().withMessage('Email không đúng định dạng.').normalizeEmail(),
  body('phone').optional({ checkFalsy: true }).matches(/^0\d{9}$/).withMessage('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.'),
  body('password')
    .isLength({ min: 8, max: 72 }).withMessage('Mật khẩu phải từ 8 đến 72 ký tự.')
    .matches(/[a-z]/).withMessage('Mật khẩu phải có ít nhất một chữ thường.')
    .matches(/[A-Z]/).withMessage('Mật khẩu phải có ít nhất một chữ hoa.')
    .matches(/\d/).withMessage('Mật khẩu phải có ít nhất một chữ số.')
    .not().matches(/\s/).withMessage('Mật khẩu không được chứa khoảng trắng.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.password)
    .withMessage('Mật khẩu xác nhận không khớp.')
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Email không đúng định dạng.').normalizeEmail(),
  body('password').notEmpty().withMessage('Vui lòng nhập mật khẩu.')
];

const profileRules = [
  body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Họ tên phải từ 2 đến 100 ký tự.'),
  body('phone').optional({ checkFalsy: true }).matches(/^0\d{9}$/).withMessage('Số điện thoại không hợp lệ.'),
  body('address').optional({ checkFalsy: true }).isLength({ max: 255 }).withMessage('Địa chỉ tối đa 255 ký tự.'),
  body('avatarUrl').optional({ checkFalsy: true }).isURL().withMessage('Đường dẫn ảnh đại diện không hợp lệ.')
];

const passwordRules = [
  body('currentPassword').notEmpty().withMessage('Vui lòng nhập mật khẩu hiện tại.'),
  body('newPassword')
    .isLength({ min: 8, max: 72 }).withMessage('Mật khẩu mới phải từ 8 đến 72 ký tự.')
    .matches(/[a-z]/).withMessage('Mật khẩu mới phải có ít nhất một chữ thường.')
    .matches(/[A-Z]/).withMessage('Mật khẩu mới phải có ít nhất một chữ hoa.')
    .matches(/\d/).withMessage('Mật khẩu mới phải có ít nhất một chữ số.')
    .not().matches(/\s/).withMessage('Mật khẩu mới không được chứa khoảng trắng.'),
  body('confirmPassword').custom((value, { req }) => value === req.body.newPassword)
    .withMessage('Xác nhận mật khẩu mới không khớp.')
];


const categoryRules = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Tên danh mục phải từ 2 đến 100 ký tự.'),
  body('slug').trim().matches(/^[a-z0-9-]+$/).withMessage('Slug danh mục chỉ gồm chữ thường không dấu, số và dấu gạch ngang.'),
  body('description').optional({ checkFalsy: true }).isLength({ max: 2000 }).withMessage('Mô tả danh mục tối đa 2000 ký tự.'),
  body('icon').optional({ checkFalsy: true }).isLength({ max: 30 }).withMessage('Biểu tượng danh mục tối đa 30 ký tự.'),
  body('status').isIn(['active', 'inactive']).withMessage('Trạng thái danh mục không hợp lệ.')
];

const productRules = [
  body('categoryId').isInt({ min: 1 }).withMessage('Vui lòng chọn danh mục.'),
  body('name').trim().isLength({ min: 3, max: 180 }).withMessage('Tên sản phẩm phải từ 3 đến 180 ký tự.'),
  body('slug').trim().matches(/^[a-z0-9-]+$/).withMessage('Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang.'),
  body('sku').trim().isLength({ min: 3, max: 50 }).withMessage('SKU phải từ 3 đến 50 ký tự.'),
  body('brand').trim().isLength({ min: 1, max: 80 }).withMessage('Vui lòng nhập thương hiệu.'),
  body('price').isFloat({ min: 1 }).withMessage('Giá bán phải lớn hơn 0.'),
  body('originalPrice').optional({ checkFalsy: true }).isFloat({ min: 1 })
    .withMessage('Giá gốc phải lớn hơn 0.')
    .custom((value, { req }) => {
      if (!value) return true;
      return Number(value) >= Number(req.body.price);
    }).withMessage('Giá gốc phải lớn hơn hoặc bằng giá bán.'),
  body('stock').isInt({ min: 0 }).withMessage('Tồn kho phải là số nguyên không âm.'),
  body('warrantyMonths').optional({ checkFalsy: true }).isInt({ min: 0, max: 120 }).withMessage('Số tháng bảo hành không hợp lệ.'),
  body('status').isIn(['active', 'inactive']).withMessage('Trạng thái sản phẩm không hợp lệ.'),
  body('shortDescription').optional({ checkFalsy: true }).trim().isLength({ max: 500 })
    .withMessage('Mô tả ngắn tối đa 500 ký tự.'),
  body('tags').optional({ checkFalsy: true }).trim().isLength({ max: 500 })
    .withMessage('Từ khóa sản phẩm tối đa 500 ký tự.')
];

const checkoutRules = [
  body('receiverName').trim().isLength({ min: 2, max: 100 }).withMessage('Tên người nhận không hợp lệ.'),
  body('receiverPhone').trim().matches(/^0\d{9}$/).withMessage('Số điện thoại người nhận không hợp lệ.'),
  body('shippingAddress').trim().isLength({ min: 10, max: 255 }).withMessage('Địa chỉ giao hàng phải từ 10 đến 255 ký tự.'),
  body('paymentMethod').isIn(['cod', 'bank_transfer']).withMessage('Phương thức thanh toán không hợp lệ.'),
  body('note').optional({ checkFalsy: true }).isLength({ max: 500 }).withMessage('Ghi chú tối đa 500 ký tự.'),
  body('couponCode').optional({ checkFalsy: true }).isLength({ max: 30 }).withMessage('Mã giảm giá không hợp lệ.')
];


const cancelOrderRules = [
  body('reason').trim().isLength({ min: 5, max: 255 })
    .withMessage('Lý do hủy phải từ 5 đến 255 ký tự.')
];

const orderStatusRules = [
  body('status').isIn(['confirmed', 'shipping', 'completed', 'cancelled'])
    .withMessage('Trạng thái đơn hàng không hợp lệ.'),
  body('note').optional({ checkFalsy: true }).trim().isLength({ max: 255 })
    .withMessage('Ghi chú cập nhật tối đa 255 ký tự.')
];

const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Điểm đánh giá phải từ 1 đến 5.'),
  body('comment').trim().isLength({ min: 10, max: 1000 }).withMessage('Nội dung đánh giá phải từ 10 đến 1000 ký tự.')
];

const contactRules = [
  body('fullName').trim().isLength({ min: 2, max: 100 }).withMessage('Họ tên không hợp lệ.'),
  body('email').trim().isEmail().withMessage('Email không đúng định dạng.').normalizeEmail(),
  body('phone').optional({ checkFalsy: true }).matches(/^0\d{9}$/).withMessage('Số điện thoại không hợp lệ.'),
  body('subject').trim().isLength({ min: 3, max: 180 }).withMessage('Tiêu đề phải từ 3 đến 180 ký tự.'),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Nội dung liên hệ phải từ 10 đến 3000 ký tự.')
];

const couponRules = [
  body('code').trim().isLength({ min: 3, max: 30 }).withMessage('Mã giảm giá phải từ 3 đến 30 ký tự.'),
  body('name').trim().isLength({ min: 3, max: 120 }).withMessage('Tên chương trình không hợp lệ.'),
  body('discountType').isIn(['percent', 'fixed']).withMessage('Loại giảm giá không hợp lệ.'),
  body('discountValue').isFloat({ min: 1 }).withMessage('Giá trị giảm phải lớn hơn 0.'),
  body('minOrderAmount').optional({ checkFalsy: true }).isFloat({ min: 0 }).withMessage('Đơn tối thiểu không hợp lệ.'),
  body('usageLimit').optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage('Giới hạn toàn hệ thống phải là số nguyên dương.'),
  body('perUserLimit').optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage('Giới hạn mỗi khách phải là số nguyên dương.'),
  body('startAt').isISO8601().withMessage('Ngày bắt đầu không hợp lệ.'),
  body('endAt').isISO8601().withMessage('Ngày kết thúc không hợp lệ.')
];

module.exports = {
  validationErrors,
  registerRules,
  loginRules,
  profileRules,
  passwordRules,
  categoryRules,
  productRules,
  checkoutRules,
  cancelOrderRules,
  orderStatusRules,
  reviewRules,
  contactRules,
  couponRules
};
