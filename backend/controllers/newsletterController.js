const Newsletter = require('../models/Newsletter');
const crypto = require('crypto');

// Subscribe to newsletter
const subscribeNewsletter = async (req, res) => {
  try {
    const { email, firstName, lastName, source = 'homepage' } = req.body;

    // Validate email
    if (!email || !email.match(/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Check if already subscribed
    const existingSubscriber = await Newsletter.findOne({ 
      email: email.toLowerCase().trim() 
    });

    if (existingSubscriber) {
      if (existingSubscriber.isActive) {
        return res.status(409).json({
          success: false,
          message: 'This email is already subscribed to our newsletter'
        });
      } else {
        // Reactivate inactive subscription
        existingSubscriber.isActive = true;
        existingSubscriber.subscribedAt = new Date();
        existingSubscriber.source = source;
        await existingSubscriber.save();

        return res.status(200).json({
          success: true,
          message: 'Welcome back! Your subscription has been reactivated',
          data: {
            email: existingSubscriber.email,
            subscribedAt: existingSubscriber.subscribedAt
          }
        });
      }
    }

    // Create new subscription
    const newSubscriber = new Newsletter({
      email: email.toLowerCase().trim(),
      firstName: firstName?.trim() || '',
      lastName: lastName?.trim() || '',
      source,
      unsubscribeToken: crypto.randomBytes(32).toString('hex')
    });

    await newSubscriber.save();

    // TODO: Send welcome email
    // await sendWelcomeEmail(newSubscriber);

    res.status(201).json({
      success: true,
      message: 'Successfully subscribed to our newsletter!',
      data: {
        email: newSubscriber.email,
        subscribedAt: newSubscriber.subscribedAt
      }
    });

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This email is already subscribed to our newsletter'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during subscription'
    });
  }
};

// Get all subscribers (admin only)
const getSubscribers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;
    const skip = (page - 1) * limit;

    // Build query
    const query = {};
    
    if (status === 'active') {
      query.isActive = true;
    } else if (status === 'inactive') {
      query.isActive = false;
    }

    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } }
      ];
    }

    const subscribers = await Newsletter.find(query)
      .sort({ subscribedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Newsletter.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        subscribers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });

  } catch (error) {
    console.error('Get subscribers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching subscribers'
    });
  }
};

// Unsubscribe from newsletter
const unsubscribeNewsletter = async (req, res) => {
  try {
    const { token } = req.params;

    const subscriber = await Newsletter.findOne({ unsubscribeToken: token });

    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Invalid unsubscribe link'
      });
    }

    subscriber.isActive = false;
    await subscriber.save();

    // TODO: Send confirmation email
    // await sendUnsubscribeConfirmationEmail(subscriber);

    res.status(200).json({
      success: true,
      message: 'Successfully unsubscribed from newsletter'
    });

  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during unsubscribe'
    });
  }
};

// Get subscriber statistics (admin only)
const getSubscriberStats = async (req, res) => {
  try {
    const stats = await Newsletter.aggregate([
      {
        $group: {
          _id: null,
          totalSubscribers: { $sum: 1 },
          activeSubscribers: {
            $sum: { $cond: [{ $eq: ['$isActive', true] }, 1, 0] }
          },
          inactiveSubscribers: {
            $sum: { $cond: [{ $eq: ['$isActive', false] }, 1, 0] }
          },
          recentSubscriptions: {
            $sum: {
              $cond: [
                { $gte: ['$subscribedAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] },
                1,
                0
              ]
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalSubscribers: 1,
          activeSubscribers: 1,
          inactiveSubscribers: 1,
          recentSubscriptions: 1,
          churnRate: {
            $multiply: [
              { $divide: ['$inactiveSubscribers', '$totalSubscribers'] },
              100
            ]
          }
        }
      }
    ]);

    const subscriptionsBySource = await Newsletter.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: stats[0] || {
          totalSubscribers: 0,
          activeSubscribers: 0,
          inactiveSubscribers: 0,
          recentSubscriptions: 0,
          churnRate: 0
        },
        subscriptionsBySource
      }
    });

  } catch (error) {
    console.error('Get subscriber stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching statistics'
    });
  }
};

module.exports = {
  subscribeNewsletter,
  getSubscribers,
  unsubscribeNewsletter,
  getSubscriberStats
};
