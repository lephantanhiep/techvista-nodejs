const express = require('express');
const controller = require('../controllers/authController');
const { requireGuest } = require('../middleware/auth');
const { loginRules, registerRules } = require('../middleware/validation');
const router = express.Router();

router.get('/dang-nhap', requireGuest, controller.showLogin);
router.post('/dang-nhap', requireGuest, loginRules, controller.login);
router.get('/dang-ky', requireGuest, controller.showRegister);
router.post('/dang-ky', requireGuest, registerRules, controller.register);
router.post('/dang-xuat', controller.logout);
module.exports = router;
