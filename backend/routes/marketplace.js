const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const { protect } = require('../middleware/auth');
const sellerController = require('../controllers/sellerController');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');

// Flipkart-style Marketplace APIs for our e-commerce platform

// Seller Registration
router.post('/sellers/register', sellerController.registerSeller);

// Seller Dashboard
router.get('/sellers/dashboard', protect, sellerController.getSellerDashboard);

// Product Listing Management
router.post('/products/listings', protect, sellerController.bulkProductListing);

// Get Seller Products
router.get('/sellers/products', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, status = 'active' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const products = await Product.find({ 
      seller: req.user.id,
      status: status 
    })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));
    
    const total = await Product.countDocuments({ 
      seller: req.user.id,
      status: status 
    });
    
    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Order Fulfilment
router.get('/orders/pending', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const orders = await Order.find({ 
      seller: req.user.id,
      status: 'pending' 
    })
    .populate('user', 'name email')
    .populate('items.product', 'name sku images')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));
    
    const total = await Order.countDocuments({ 
      seller: req.user.id,
      status: 'pending' 
    });
    
    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Order Status Update
router.put('/orders/:orderId/status', protect, async (req, res) => {
  try {
    const { status, trackingNumber, comment } = req.body;
    const orderId = req.params.orderId;
    
    const order = await Order.findOneAndUpdate(
      { 
        _id: orderId,
        seller: req.user.id 
      },
      { 
        status,
        trackingNumber,
        statusHistory: {
          status,
          timestamp: new Date(),
          comment: comment || `Order status updated to ${status}`
        }
      },
      { new: true }
    );
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Return Management
router.get('/returns', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, status = 'all' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const query = { seller: req.user.id };
    if (status !== 'all') {
      query.returnStatus = status;
    }
    
    const returns = await Order.find(query)
      .populate('user', 'name email')
      .populate('items.product', 'name sku')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Order.countDocuments(query);
    
    res.json({
      returns,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Inventory Management
router.get('/inventory', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, stockLevel = 'all' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    let query = { seller: req.user.id };
    
    if (stockLevel === 'low') {
      query['inventory.quantity'] = { $lt: 10 };
    } else if (stockLevel === 'out') {
      query['inventory.quantity'] = 0;
    }
    
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ 'inventory.quantity': 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Product.countDocuments(query);
    
    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Performance Analytics
router.get('/analytics', protect, async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { period = '30d' } = req.query;
    
    let startDate;
    const endDate = new Date();
    
    switch (period) {
      case '7d':
        startDate = new Date();
        startDate.setDate(endDate.getDate() - 7);
        break;
      case '30d':
        startDate = new Date();
        startDate.setDate(endDate.getDate() - 30);
        break;
      case '90d':
        startDate = new Date();
        startDate.setDate(endDate.getDate() - 90);
        break;
      default:
        startDate = new Date();
        startDate.setDate(endDate.getDate() - 30);
    }
    
    // Sales data
    const salesData = await Order.aggregate([
      {
        $match: {
          seller: new mongoose.Types.ObjectId(sellerId),
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          totalSales: { $sum: "$total" },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Top products
    const topProducts = await Order.aggregate([
      { $match: { seller: new mongoose.Types.ObjectId(sellerId) } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { totalSold: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' }
    ]);
    
    // Overall stats
    const stats = await Order.aggregate([
      { $match: { seller: new mongoose.Types.ObjectId(sellerId) } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$total' }
        }
      }
    ]);
    
    res.json({
      period,
      salesData,
      topProducts,
      stats: stats[0] || {
        totalRevenue: 0,
        totalOrders: 0,
        avgOrderValue: 0
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Payment Settlement
router.get('/payments/settlements', protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, status = 'all' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    let query = { seller: req.user.id };
    if (status !== 'all') {
      query.status = status;
    }
    
    const settlements = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Order.countDocuments(query);
    
    res.json({
      settlements,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Catalog Management
router.get('/catalog/categories', protect, async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ name: 1 });
    
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Pricing Rules
router.post('/pricing/rules', protect, async (req, res) => {
  try {
    const { rule } = req.body;
    // Implementation for pricing rules
    res.json({ success: true, message: 'Pricing rule created' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
