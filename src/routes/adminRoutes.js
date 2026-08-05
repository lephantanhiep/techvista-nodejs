const express = require('express');
const controller = require('../controllers/adminController');
const { requireAdmin } = require('../middleware/auth');
const { categoryRules, productRules, couponRules, orderStatusRules } = require('../middleware/validation');
const router = express.Router();
router.use(requireAdmin);

router.get('/', controller.dashboard);
router.get('/san-pham', controller.products);
router.get('/san-pham/them', controller.newProduct);
router.post('/san-pham', productRules, controller.createProduct);
router.get('/san-pham/:id/sua', controller.editProduct);
router.put('/san-pham/:id', productRules, controller.updateProduct);
router.delete('/san-pham/:id', controller.deleteProduct);

router.get('/danh-muc', controller.categories);
router.post('/danh-muc', categoryRules, controller.createCategory);
router.put('/danh-muc/:id', categoryRules, controller.updateCategory);
router.delete('/danh-muc/:id', controller.deleteCategory);

router.get('/don-hang', controller.orders);
router.get('/don-hang/:code', controller.orderDetail);
router.put('/don-hang/:id/trang-thai', orderStatusRules, controller.updateOrder);

router.get('/nguoi-dung', controller.users);
router.put('/nguoi-dung/:id', controller.updateUser);
router.put('/nguoi-dung/:id/mo-khoa-dang-nhap', controller.unlockUser);

router.get('/ma-giam-gia', controller.coupons);
router.get('/ma-giam-gia/them', controller.newCoupon);
router.post('/ma-giam-gia', couponRules, controller.createCoupon);
router.get('/ma-giam-gia/:id/sua', controller.editCoupon);
router.put('/ma-giam-gia/:id', couponRules, controller.updateCoupon);
router.delete('/ma-giam-gia/:id', controller.deleteCoupon);

router.get('/danh-gia', controller.reviews);
router.put('/danh-gia/:id', controller.updateReview);
router.get('/lien-he', controller.contacts);
router.put('/lien-he/:id', controller.updateContact);
module.exports = router;
