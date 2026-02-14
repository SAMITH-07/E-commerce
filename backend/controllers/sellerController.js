const Seller = require('../models/Seller');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

// Get seller dashboard stats
const getSellerStats = async (sellerId) => {
  try {
    const [
      totalProducts,
      totalOrders,
      totalRevenue,
      pendingOrders,
      completedOrders,
      returnedOrders
    ] = await Promise.all([
      Product.countDocuments({ seller: sellerId, status: 'active' }),
      Order.countDocuments({ seller: sellerId }),
      Order.aggregate([
        { $match: { seller: sellerId, status: { $in: ['processing', 'shipped', 'delivered'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.countDocuments({ seller: sellerId, status: 'pending' }),
      Order.countDocuments({ seller: sellerId, status: 'delivered' }),
      Order.countDocuments({ seller: sellerId, status: 'returned' })
    ]);

    const revenue = totalRevenue.length > 0 ? totalRevenue[0].total : 0;

    return {
      totalProducts,
      totalOrders,
      totalRevenue: revenue,
      pendingOrders,
      completedOrders,
      returnedOrders,
      averageRating: 4.5 // Placeholder
    };
  } catch (error) {
    console.error('Get seller stats error:', error);
    throw error;
  }
};

// Seller registration
const registerSeller = async (req, res) => {
  try {
    const sellerData = req.body;
    const seller = new Seller(sellerData);
    await seller.save();
    res.status(201).json({ success: true, sellerId: seller._id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get seller dashboard
const getSellerDashboard = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const stats = await getSellerStats(sellerId);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Bulk product listing
const bulkProductListing = async (req, res) => {
  try {
    const { products } = req.body;
    // Add seller ID to each product
    const productsWithSeller = products.map(product => ({
      ...product,
      seller: req.user.id
    }));
    const results = await Product.insertMany(productsWithSeller);
    res.json({ success: true, listedCount: results.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  registerSeller,
  getSellerDashboard,
  bulkProductListing
};
