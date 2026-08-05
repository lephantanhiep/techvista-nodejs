const ProductModel = require('../models/ProductModel');
const CategoryModel = require('../models/CategoryModel');
const ReviewModel = require('../models/ReviewModel');
const WishlistModel = require('../models/WishlistModel');
const { toPositiveInt } = require('../utils/helpers');

exports.index = async (req, res) => {
  const filters = {
    q: String(req.query.q || '').trim(),
    category: String(req.query.category || ''),
    brand: String(req.query.brand || ''),
    minPrice: req.query.minPrice || '',
    maxPrice: req.query.maxPrice || '',
    sort: req.query.sort || '',
    page: toPositiveInt(req.query.page, 1),
    limit: 12,
    activeOnly: true
  };
  const [products, total, categories, brands, wishlistIds] = await Promise.all([
    ProductModel.list(filters),
    ProductModel.countFiltered(filters),
    CategoryModel.all({ activeOnly: true }),
    ProductModel.brands(),
    req.session.user ? WishlistModel.productIds(req.session.user.id) : []
  ]);
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  res.render('products/index', {
    title: 'Sản phẩm', products, categories, brands, filters,
    total, totalPages, wishlistIds
  });
};

exports.detail = async (req, res, next) => {
  const product = await ProductModel.findBySlug(req.params.slug);
  if (!product || product.status !== 'active' || product.category_status !== 'active') return next();
  const [related, reviews, wishlistIds] = await Promise.all([
    ProductModel.list({ activeOnly: true, category: product.category_slug, limit: 4 }),
    ReviewModel.approvedByProduct(product.id),
    req.session.user ? WishlistModel.productIds(req.session.user.id) : []
  ]);
  res.render('products/detail', {
    title: product.name,
    product,
    related: related.filter((item) => item.id !== product.id).slice(0, 4),
    reviews,
    wishlistIds
  });
};
