const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const Category = require('../models/Category');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      totalOrders,
      totalUsers,
      pendingOrders,
      lowStockProducts,
      recentOrders
    ] = await Promise.all([
      Product.countDocuments({ status: 'active' }),
      Order.countDocuments(),
      User.countDocuments({ isActive: true }),
      Order.countDocuments({ status: 'pending' }),
      Product.countDocuments({
        status: 'active',
        'inventory.quantity': { $lt: 10 }
      }),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('user', 'name email')
        .select('total status createdAt')
    ]);

    // Calculate total revenue
    const orders = await Order.find({ status: { $in: ['processing', 'shipped', 'delivered'] } });
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

    res.json({
      totalProducts,
      totalOrders,
      totalRevenue,
      totalUsers,
      pendingOrders,
      lowStockProducts,
      recentOrders
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard stats' });
  }
};

// Get sales analytics
const getSalesAnalytics = async (req, res) => {
  try {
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
      case '1y':
        startDate = new Date();
        startDate.setFullYear(endDate.getFullYear() - 1);
        break;
      default:
        startDate = new Date();
        startDate.setDate(endDate.getDate() - 30);
    }

    // Daily sales data
    const dailySales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate },
          status: { $in: ['processing', 'shipped', 'delivered'] }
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
      { $unwind: '$product' },
      {
        $project: {
          productName: '$product.name',
          sku: '$product.sku',
          totalSold: 1,
          revenue: 1
        }
      }
    ]);

    // Category performance
    const categoryPerformance = await Order.aggregate([
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category.name',
          totalSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json({
      period,
      dailySales,
      topProducts,
      categoryPerformance
    });
  } catch (error) {
    console.error('Get sales analytics error:', error);
    res.status(500).json({ message: 'Server error fetching sales analytics' });
  }
};

// Get user analytics
const getUserAnalytics = async (req, res) => {
  try {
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

    // New users over time
    const newUsers = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // User distribution by role
    const userRoles = await User.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    // Top customers by spending
    const topCustomers = await Order.aggregate([
      {
        $group: {
          _id: '$user',
          totalSpent: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          email: '$user.email',
          totalSpent: 1,
          orderCount: 1
        }
      }
    ]);

    res.json({
      period,
      newUsers,
      userRoles,
      topCustomers
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({ message: 'Server error fetching user analytics' });
  }
};

// Get inventory alerts
const getInventoryAlerts = async (req, res) => {
  try {
    const lowStockProducts = await Product.find({
      status: 'active',
      'inventory.quantity': { $lt: 10 }
    })
    .select('name sku inventory.quantity brand')
    .sort({ 'inventory.quantity': 1 });

    const outOfStockProducts = await Product.find({
      status: 'active',
      'inventory.quantity': 0
    })
    .select('name sku brand')
    .sort({ name: 1 });

    res.json({
      lowStockProducts,
      outOfStockProducts,
      totalLowStock: lowStockProducts.length,
      totalOutOfStock: outOfStockProducts.length
    });
  } catch (error) {
    console.error('Get inventory alerts error:', error);
    res.status(500).json({ message: 'Server error fetching inventory alerts' });
  }
};

module.exports = {
  getDashboardStats,
  getSalesAnalytics,
  getUserAnalytics,
  getInventoryAlerts
};
