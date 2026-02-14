const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Dashboard statistics
router.get('/dashboard/stats', adminController.getDashboardStats);

// Analytics
router.get('/analytics/sales', adminController.getSalesAnalytics);
router.get('/analytics/users', adminController.getUserAnalytics);

// Inventory management
router.get('/inventory/alerts', adminController.getInventoryAlerts);

module.exports = router;
