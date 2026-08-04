const express = require('express');
const controller = require('../controllers/wishlistController');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();
router.use(requireAuth);
router.get('/', controller.index);
router.post('/:productId/toggle', controller.toggle);
module.exports = router;
