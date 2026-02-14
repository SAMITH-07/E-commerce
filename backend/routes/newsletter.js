const express = require('express');
const newsletterController = require('../controllers/newsletterController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.post('/subscribe', newsletterController.subscribeNewsletter);
router.get('/unsubscribe/:token', newsletterController.unsubscribeNewsletter);

// Admin only routes
router.use(protect);
router.use(authorize('admin'));

router.get('/subscribers', newsletterController.getSubscribers);
router.get('/stats', newsletterController.getSubscriberStats);

module.exports = router;
