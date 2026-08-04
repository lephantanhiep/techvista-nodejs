const ProductModel = require('../models/ProductModel');
const CategoryModel = require('../models/CategoryModel');
const OrderModel = require('../models/OrderModel');
const { toPositiveInt } = require('../utils/helpers');

function success(res, data, meta = undefined, status = 200) {
  const payload = { success: true, data };
  if (meta) payload.meta = meta;
  return res.status(status).json(payload);
}

function failure(res, message, status = 400) {
  return res.status(status).json({ success: false, message });
}

exports.products = async (req, res) => {
  const page = toPositiveInt(req.query.page, 1);
  const limit = toPositiveInt(req.query.limit, 12, 50);
  const filters = {
    q: req.query.q || '', category: req.query.category || '',
    brand: req.query.brand || '', minPrice: req.query.minPrice || '',
    maxPrice: req.query.maxPrice || '', sort: req.query.sort || '',
    activeOnly: true, page, limit
  };
  const [products, total] = await Promise.all([
    ProductModel.list(filters), ProductModel.countFiltered(filters)
  ]);
  return success(res, products, {
    page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit))
  });
};

exports.product = async (req, res) => {
  const product = await ProductModel.findById(req.params.id);
  if (!product) return failure(res, 'Không tìm thấy sản phẩm.', 404);
  return success(res, product);
};

exports.categories = async (req, res) => {
  return success(res, await CategoryModel.all({ activeOnly: true }));
};

exports.orderStatus = async (req, res) => {
  const order = await OrderModel.findByCode(req.params.code);
  if (!order) return failure(res, 'Không tìm thấy đơn hàng.', 404);
  return success(res, {
    orderCode: order.order_code,
    status: order.status,
    paymentStatus: order.payment_status,
    totalAmount: Number(order.total_amount),
    createdAt: order.created_at,
    updatedAt: order.updated_at
  });
};

exports.adminSummary = async (req, res) => {
  const [orderStats, monthlyRevenue, topProducts] = await Promise.all([
    OrderModel.dashboard(), OrderModel.monthlyRevenue(6), OrderModel.topProducts(5)
  ]);
  return success(res, { orderStats, monthlyRevenue, topProducts });
};
