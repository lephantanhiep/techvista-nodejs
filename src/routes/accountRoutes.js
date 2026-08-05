const express = require('express');
const controller = require('../controllers/accountController');
const { requireAuth } = require('../middleware/auth');
const { profileRules, passwordRules } = require('../middleware/validation');
const router = express.Router();

router.use(requireAuth);
router.get('/ho-so', controller.profile);
router.put('/ho-so', profileRules, controller.updateProfile);
router.get('/doi-mat-khau', controller.showChangePassword);
router.put('/doi-mat-khau', passwordRules, controller.changePassword);
router.get('/bao-mat', controller.security);
module.exports = router;
