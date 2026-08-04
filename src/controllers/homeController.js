const ProductModel = require('../models/ProductModel');
const CategoryModel = require('../models/CategoryModel');
const WishlistModel = require('../models/WishlistModel');
const ContactModel = require('../models/ContactModel');
const { validationErrors } = require('../middleware/validation');

exports.index = async (req, res) => {
  const [featured, newest, bestSelling, categories, wishlistIds] = await Promise.all([
    ProductModel.list({ activeOnly: true, featuredOnly: true, limit: 8 }),
    ProductModel.list({ activeOnly: true, sort: 'newest', limit: 8 }),
    ProductModel.list({ activeOnly: true, sort: 'best_selling', limit: 8 }),
    CategoryModel.all({ activeOnly: true }),
    req.session.user ? WishlistModel.productIds(req.session.user.id) : []
  ]);
  res.render('home/index', {
    title: 'TechVista Việt - Thiết bị công nghệ',
    featured, newest, bestSelling, categories, wishlistIds
  });
};

exports.about = (req, res) => res.render('home/about', { title: 'Giới thiệu TechVista' });
exports.faq = (req, res) => res.render('home/faq', { title: 'Câu hỏi thường gặp' });
exports.policy = (req, res) => res.render('home/policy', { title: 'Chính sách mua hàng' });

exports.contact = (req, res) => {
  res.render('home/contact', { title: 'Liên hệ', errors: [], old: {} });
};

exports.submitContact = async (req, res) => {
  const errors = validationErrors(req);
  if (errors.length) {
    return res.status(422).render('home/contact', {
      title: 'Liên hệ', errors, old: req.body
    });
  }
  await ContactModel.create(req.body);
  req.flash('success', 'Đã gửi nội dung liên hệ. TechVista sẽ phản hồi sớm.');
  return res.redirect('/lien-he');
};
