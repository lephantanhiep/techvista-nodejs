const ProductModel = require('../models/ProductModel');
const CategoryModel = require('../models/CategoryModel');
const UserModel = require('../models/UserModel');
const OrderModel = require('../models/OrderModel');
const CouponModel = require('../models/CouponModel');
const ReviewModel = require('../models/ReviewModel');
const ContactModel = require('../models/ContactModel');
const { validationErrors } = require('../middleware/validation');

exports.dashboard = async (req, res) => {
  const [productCount, userCount, orderStats, recentOrders, lowStock, monthlyRevenue, topProducts] = await Promise.all([
    ProductModel.count(), UserModel.count(), OrderModel.dashboard(),
    OrderModel.recent(8), ProductModel.lowStock(8),
    OrderModel.monthlyRevenue(6), OrderModel.topProducts(5)
  ]);
  res.render('admin/dashboard', {
    title: 'Dashboard quản trị', productCount, userCount, orderStats,
    recentOrders, lowStock, monthlyRevenue, topProducts
  });
};

exports.products = async (req, res) => {
  const allowedSorts = ['newest', 'price_asc', 'price_desc', 'stock_asc', 'rating_desc', 'discount_desc'];
  const allowedStatuses = ['', 'active', 'inactive'];
  const allowedStocks = ['', 'in_stock', 'low_stock', 'out_of_stock'];
  const filters = {
    q: String(req.query.q || '').trim().slice(0, 100),
    category: String(req.query.category || ''),
    status: allowedStatuses.includes(String(req.query.status || '')) ? String(req.query.status || '') : '',
    stockStatus: allowedStocks.includes(String(req.query.stockStatus || '')) ? String(req.query.stockStatus || '') : '',
    onSale: req.query.onSale === '1',
    sort: allowedSorts.includes(String(req.query.sort || '')) ? String(req.query.sort || '') : 'newest',
    limit: 100
  };
  const [products, categories] = await Promise.all([
    ProductModel.list(filters),
    CategoryModel.all()
  ]);
  res.render('admin/products/index', {
    title: 'Quản lý sản phẩm', products, categories, filters
  });
};

exports.newProduct = async (req, res) => {
  res.render('admin/products/form', {
    title: 'Thêm sản phẩm', product: null,
    categories: await CategoryModel.all(), errors: [], old: {}
  });
};

exports.createProduct = async (req, res) => {
  const errors = validationErrors(req);
  const conflict = errors.length ? null : await ProductModel.findConflict({
    slug: req.body.slug, sku: req.body.sku
  });
  if (conflict) {
    if (conflict.slug === req.body.slug) errors.push('Slug sản phẩm đã tồn tại.');
    if (conflict.sku === req.body.sku) errors.push('SKU sản phẩm đã tồn tại.');
  }
  if (errors.length) {
    return res.status(422).render('admin/products/form', {
      title: 'Thêm sản phẩm', product: null,
      categories: await CategoryModel.all(), errors, old: req.body
    });
  }
  await ProductModel.create(req.body);
  req.flash('success', 'Đã thêm sản phẩm.');
  return res.redirect('/admin/san-pham');
};

exports.editProduct = async (req, res, next) => {
  const product = await ProductModel.findById(req.params.id);
  if (!product) return next();
  res.render('admin/products/form', {
    title: 'Sửa sản phẩm', product,
    categories: await CategoryModel.all(), errors: [], old: {}
  });
};

exports.updateProduct = async (req, res) => {
  const errors = validationErrors(req);
  const product = await ProductModel.findById(req.params.id);
  const conflict = errors.length ? null : await ProductModel.findConflict({
    slug: req.body.slug, sku: req.body.sku, excludeId: req.params.id
  });
  if (conflict) {
    if (conflict.slug === req.body.slug) errors.push('Slug sản phẩm đã được dùng bởi sản phẩm khác.');
    if (conflict.sku === req.body.sku) errors.push('SKU sản phẩm đã được dùng bởi sản phẩm khác.');
  }
  if (errors.length) {
    return res.status(422).render('admin/products/form', {
      title: 'Sửa sản phẩm', product,
      categories: await CategoryModel.all(), errors, old: req.body
    });
  }
  await ProductModel.update(req.params.id, req.body);
  req.flash('success', 'Đã cập nhật sản phẩm.');
  return res.redirect('/admin/san-pham');
};

exports.deleteProduct = async (req, res) => {
  try {
    await ProductModel.delete(req.params.id);
    req.flash('success', 'Đã xóa sản phẩm.');
  } catch (error) {
    req.flash('error', 'Không thể xóa sản phẩm đã phát sinh đơn hàng. Hãy chuyển trạng thái sang tạm ẩn.');
  }
  return res.redirect('/admin/san-pham');
};

exports.categories = async (req, res) => {
  res.render('admin/categories/index', {
    title: 'Quản lý danh mục', categories: await CategoryModel.all(), errors: []
  });
};

exports.createCategory = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    req.flash('error', errors.join(' '));
    return res.redirect('/admin/danh-muc');
  }
  try {
    await CategoryModel.create(req.body);
    req.flash('success', 'Đã thêm danh mục.');
  } catch (error) {
    req.flash('error', 'Tên hoặc slug danh mục đã tồn tại.');
  }
  return res.redirect('/admin/danh-muc');
};

exports.updateCategory = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    req.flash('error', errors.join(' '));
    return res.redirect('/admin/danh-muc');
  }
  try {
    await CategoryModel.update(req.params.id, req.body);
    req.flash('success', 'Đã cập nhật danh mục.');
  } catch (error) {
    req.flash('error', 'Không thể cập nhật danh mục. Kiểm tra slug có bị trùng không.');
  }
  return res.redirect('/admin/danh-muc');
};

exports.deleteCategory = async (req, res) => {
  try {
    await CategoryModel.delete(req.params.id);
    req.flash('success', 'Đã xóa danh mục.');
  } catch (error) {
    req.flash('error', 'Danh mục đang có sản phẩm nên không thể xóa.');
  }
  return res.redirect('/admin/danh-muc');
};

exports.orders = async (req, res) => {
  const allowedStatuses = ['pending', 'confirmed', 'shipping', 'completed', 'cancelled'];
  const allowedPayments = ['cod', 'bank_transfer'];
  const isIsoDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));

  const filters = {
    status: allowedStatuses.includes(req.query.status) ? req.query.status : '',
    q: String(req.query.q || '').trim().slice(0, 100),
    paymentMethod: allowedPayments.includes(req.query.paymentMethod) ? req.query.paymentMethod : '',
    dateFrom: isIsoDate(req.query.dateFrom) ? req.query.dateFrom : '',
    dateTo: isIsoDate(req.query.dateTo) ? req.query.dateTo : ''
  };

  if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) {
    req.flash('error', 'Ngày bắt đầu không được lớn hơn ngày kết thúc.');
    filters.dateFrom = '';
    filters.dateTo = '';
  }

  const orders = await OrderModel.list(filters);
  res.render('admin/orders/index', { title: 'Quản lý đơn hàng', orders, filters });
};

exports.orderDetail = async (req, res, next) => {
  const order = await OrderModel.findByCode(req.params.code);
  if (!order) return next();
  res.render('admin/orders/detail', { title: `Đơn ${order.order_code}`, order });
};

exports.updateOrder = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    req.flash('error', errors.join(' '));
    return res.redirect(req.get('referer') || '/admin/don-hang');
  }

  try {
    await OrderModel.updateStatus(req.params.id, req.body.status, {
      userId: req.session.user.id,
      role: 'admin',
      note: req.body.note
    });
    req.flash('success', 'Đã cập nhật trạng thái và ghi nhận lịch sử đơn hàng.');
  } catch (error) {
    req.flash('error', error.message);
  }
  return res.redirect(req.get('referer') || '/admin/don-hang');
};

exports.users = async (req, res) => {
  const filters = {
    q: req.query.q || '', status: req.query.status || '', role: req.query.role || ''
  };
  const users = await UserModel.list(filters);
  res.render('admin/users/index', { title: 'Quản lý người dùng', users, filters });
};

exports.updateUser = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || !['customer', 'admin'].includes(req.body.role) || !['active', 'blocked'].includes(req.body.status)) {
    req.flash('error', 'Vai trò hoặc trạng thái tài khoản không hợp lệ.');
    return res.redirect('/admin/nguoi-dung');
  }
  if (id === Number(req.session.user.id) && req.body.status === 'blocked') {
    req.flash('error', 'Không thể tự khóa tài khoản đang đăng nhập.');
    return res.redirect('/admin/nguoi-dung');
  }
  await UserModel.setStatus(id, req.body.status);
  await UserModel.setRole(id, req.body.role);
  req.flash('success', 'Đã cập nhật tài khoản.');
  return res.redirect('/admin/nguoi-dung');
};


exports.unlockUser = async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    req.flash('error', 'Tài khoản không hợp lệ.');
    return res.redirect('/admin/nguoi-dung');
  }
  await UserModel.unlockLogin(id);
  req.flash('success', 'Đã mở khóa đăng nhập tạm thời cho tài khoản.');
  return res.redirect('/admin/nguoi-dung');
};

exports.coupons = async (req, res) => {
  res.render('admin/coupons/index', {
    title: 'Quản lý mã giảm giá', coupons: await CouponModel.list()
  });
};

exports.newCoupon = (req, res) => {
  res.render('admin/coupons/form', {
    title: 'Thêm mã giảm giá', coupon: null, errors: [], old: {}
  });
};

exports.createCoupon = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    return res.status(422).render('admin/coupons/form', {
      title: 'Thêm mã giảm giá', coupon: null, errors, old: req.body
    });
  }
  try {
    await CouponModel.create(req.body);
    req.flash('success', 'Đã tạo mã giảm giá.');
    return res.redirect('/admin/ma-giam-gia');
  } catch (error) {
    return res.status(409).render('admin/coupons/form', {
      title: 'Thêm mã giảm giá', coupon: null,
      errors: ['Mã giảm giá đã tồn tại hoặc dữ liệu chưa hợp lệ.'], old: req.body
    });
  }
};

exports.editCoupon = async (req, res, next) => {
  const coupon = await CouponModel.findById(req.params.id);
  if (!coupon) return next();
  res.render('admin/coupons/form', {
    title: 'Sửa mã giảm giá', coupon, errors: [], old: {}
  });
};

exports.updateCoupon = async (req, res) => {
  const errors = validationErrors(req);
  const coupon = await CouponModel.findById(req.params.id);
  if (errors.length) {
    return res.status(422).render('admin/coupons/form', {
      title: 'Sửa mã giảm giá', coupon, errors, old: req.body
    });
  }
  await CouponModel.update(req.params.id, req.body);
  req.flash('success', 'Đã cập nhật mã giảm giá.');
  return res.redirect('/admin/ma-giam-gia');
};

exports.deleteCoupon = async (req, res) => {
  try {
    await CouponModel.delete(req.params.id);
    req.flash('success', 'Đã xóa mã giảm giá.');
  } catch (error) {
    req.flash('error', 'Mã đã được dùng trong đơn hàng, hãy chuyển sang trạng thái tạm ngưng.');
  }
  return res.redirect('/admin/ma-giam-gia');
};

exports.reviews = async (req, res) => {
  const filters = {
    status: ['pending', 'approved', 'rejected'].includes(req.query.status) ? req.query.status : '',
    verified: ['0', '1'].includes(req.query.verified) ? req.query.verified : '',
    q: String(req.query.q || '').trim().slice(0, 100)
  };
  res.render('admin/reviews/index', {
    title: 'Duyệt đánh giá',
    reviews: await ReviewModel.list(filters),
    filters
  });
};

exports.updateReview = async (req, res) => {
  if (!['pending', 'approved', 'rejected'].includes(req.body.status)) {
    req.flash('error', 'Trạng thái đánh giá không hợp lệ.');
    return res.redirect('/admin/danh-gia');
  }
  await ReviewModel.updateStatus(req.params.id, req.body.status);
  req.flash('success', 'Đã cập nhật trạng thái đánh giá.');
  return res.redirect('/admin/danh-gia');
};

exports.contacts = async (req, res) => {
  const status = req.query.status || '';
  res.render('admin/contacts/index', {
    title: 'Liên hệ khách hàng', messages: await ContactModel.list({ status }), status
  });
};

exports.updateContact = async (req, res) => {
  if (!['new', 'processing', 'resolved'].includes(req.body.status)) {
    req.flash('error', 'Trạng thái liên hệ không hợp lệ.');
    return res.redirect('/admin/lien-he');
  }
  await ContactModel.update(req.params.id, req.body.status, req.body.adminNote);
  req.flash('success', 'Đã cập nhật nội dung liên hệ.');
  return res.redirect('/admin/lien-he');
};
