const express = require('express');
const controller = require('../controllers/reviewController');
const { requireAuth } = require('../middleware/auth');
const { reviewRules } = require('../middleware/validation');
const router = express.Router();
router.post('/:productId', requireAuth, reviewRules, controller.store);
module.exports = router;
