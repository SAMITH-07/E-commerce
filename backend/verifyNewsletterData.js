const mongoose = require('mongoose');
require('dotenv').config();

// Newsletter schema (same as the one used for adding)
const newsletterSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  firstName: {
    type: String,
    trim: true,
    default: ''
  },
  lastName: {
    type: String,
    trim: true,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  subscribedAt: {
    type: Date,
    default: Date.now
  },
  unsubscribeToken: {
    type: String,
    unique: true
  },
  source: {
    type: String,
    enum: ['homepage', 'footer', 'popup', 'checkout', 'other'],
    default: 'homepage'
  },
  preferences: {
    promotions: {
      type: Boolean,
      default: true
    },
    newProducts: {
      type: Boolean,
      default: true
    },
    updates: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

const verifyNewsletterData = async () => {
  try {
    console.log('🔍 Verifying newsletter data in MongoDB Atlas...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');
    
    // Create Newsletter model
    const Newsletter = mongoose.model('Newsletter', newsletterSchema);
    
    // Get all subscribers
    const subscribers = await Newsletter.find().sort({ subscribedAt: -1 });
    
    console.log(`\n📊 Newsletter Data Verification:`);
    console.log(`  Total Subscribers: ${subscribers.length}`);
    
    if (subscribers.length === 0) {
      console.log('  ❌ No subscribers found');
      return;
    }
    
    // Show all subscribers
    console.log('\n📧 All Newsletter Subscribers:');
    subscribers.forEach((subscriber, index) => {
      console.log(`  ${index + 1}. ${subscriber.email}`);
      console.log(`     Name: ${subscriber.firstName} ${subscriber.lastName}`);
      console.log(`     Source: ${subscriber.source}`);
      console.log(`     Active: ${subscriber.isActive}`);
      console.log(`     Subscribed: ${subscriber.subscribedAt.toLocaleDateString()}`);
      console.log(`     Preferences: Promotions=${subscriber.preferences.promotions}, NewProducts=${subscriber.preferences.newProducts}, Updates=${subscriber.preferences.updates}`);
      console.log('');
    });
    
    // Statistics by source
    const sourceStats = await Newsletter.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('📈 Subscribers by Source:');
    sourceStats.forEach(stat => {
      console.log(`  ${stat._id}: ${stat.count} subscribers`);
    });
    
    // Recent subscriptions (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentSubscriptions = await Newsletter.countDocuments({
      subscribedAt: { $gte: oneDayAgo }
    });
    
    console.log(`\n📅 Recent Subscriptions (last 24 hours): ${recentSubscriptions}`);
    
    // Check for duplicates
    const duplicateEmails = await Newsletter.aggregate([
      { $group: { _id: '$email', count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } }
    ]);
    
    if (duplicateEmails.length > 0) {
      console.log(`\n⚠️  Duplicate Emails Found: ${duplicateEmails.length}`);
      duplicateEmails.forEach(dup => {
        console.log(`  ${dup._id}: ${dup.count} entries`);
      });
    } else {
      console.log('\n✅ No duplicate emails found');
    }
    
    console.log('\n🎉 Newsletter data verification completed!');
    console.log('📧 You can now view this data in MongoDB Atlas:');
    console.log('   Cluster0 → ecommerce → newsletters');
    
  } catch (error) {
    console.error('❌ Error verifying newsletter data:', error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run the verification
verifyNewsletterData();
