const express = require('express');
const controller = require('../controllers/homeController');
const { contactRules } = require('../middleware/validation');
const router = express.Router();

router.get('/', controller.index);
router.get('/gioi-thieu', controller.about);
router.get('/cau-hoi-thuong-gap', controller.faq);
router.get('/chinh-sach', controller.policy);
router.get('/lien-he', controller.contact);
router.post('/lien-he', contactRules, controller.submitContact);
module.exports = router;
