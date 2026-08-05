const ProductModel = require('../models/ProductModel');
const CategoryModel = require('../models/CategoryModel');
const ReviewModel = require('../models/ReviewModel');
const WishlistModel = require('../models/WishlistModel');
const { toPositiveInt } = require('../utils/helpers');

exports.index = async (req, res) => {
  const allowedRatings = ['', '3', '4', '5'];
  const allowedSorts = [
    '', 'newest', 'best_selling', 'price_asc', 'price_desc',
    'name_asc', 'rating_desc', 'discount_desc'
  ];

  const filters = {
    q: String(req.query.q || '').trim().slice(0, 100),
    category: String(req.query.category || ''),
    brand: String(req.query.brand || ''),
    minPrice: req.query.minPrice || '',
    maxPrice: req.query.maxPrice || '',
    minRating: allowedRatings.includes(String(req.query.minRating || ''))
      ? String(req.query.minRating || '')
      : '',
    inStock: req.query.inStock === '1',
    onSale: req.query.onSale === '1',
    sort: allowedSorts.includes(String(req.query.sort || '')) ? String(req.query.sort || '') : '',
    page: toPositiveInt(req.query.page, 1),
    limit: 12,
    activeOnly: true
  };

  const minPriceNumber = Number(filters.minPrice);
  const maxPriceNumber = Number(filters.maxPrice);
  if (filters.minPrice !== '' && (!Number.isFinite(minPriceNumber) || minPriceNumber < 0)) {
    filters.minPrice = '';
  }
  if (filters.maxPrice !== '' && (!Number.isFinite(maxPriceNumber) || maxPriceNumber < 0)) {
    filters.maxPrice = '';
  }
  if (filters.minPrice !== '' && filters.maxPrice !== '' && Number(filters.minPrice) > Number(filters.maxPrice)) {
    [filters.minPrice, filters.maxPrice] = [filters.maxPrice, filters.minPrice];
  }

  const total = await ProductModel.countFiltered(filters);
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  filters.page = Math.min(filters.page, totalPages);

  const [products, categories, brands, wishlistIds] = await Promise.all([
    ProductModel.list(filters),
    CategoryModel.all({ activeOnly: true }),
    ProductModel.brands(),
    req.session.user ? WishlistModel.productIds(req.session.user.id) : []
  ]);

  res.render('products/index', {
    title: 'Sản phẩm', products, categories, brands, filters,
    total, totalPages, wishlistIds
  });
};

exports.detail = async (req, res, next) => {
  const product = await ProductModel.findBySlug(req.params.slug);
  if (!product || product.status !== 'active' || product.category_status !== 'active') return next();

  const userId = req.session.user ? req.session.user.id : null;
  const [related, reviews, ratingSummary, canReview, wishlistIds] = await Promise.all([
    ProductModel.list({ activeOnly: true, category: product.category_slug, limit: 4 }),
    ReviewModel.approvedByProduct(product.id),
    ReviewModel.summaryByProduct(product.id),
    userId ? ReviewModel.hasCompletedPurchase(userId, product.id) : false,
    userId ? WishlistModel.productIds(userId) : []
  ]);

  res.render('products/detail', {
    title: product.name,
    product,
    related: related.filter((item) => item.id !== product.id).slice(0, 4),
    reviews,
    ratingSummary,
    canReview,
    wishlistIds
  });
};
