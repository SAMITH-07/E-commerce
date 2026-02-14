const mongoose = require('mongoose');
require('dotenv').config();

// Simple Newsletter schema without pre-save hook
const simpleNewsletterSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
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

const SimpleNewsletter = mongoose.model('SimpleNewsletter', simpleNewsletterSchema);

const simpleNewsletterTest = async () => {
  try {
    console.log('🧪 Testing simple Newsletter model...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Test creating a simple subscriber with valid enum value
    const testSubscriber = {
      email: 'test@example.com',
      source: 'homepage'
    };
    
    console.log('🧪 Creating test subscriber...');
    const subscriber = new SimpleNewsletter(testSubscriber);
    
    console.log('💾 Saving test subscriber...');
    const savedSubscriber = await subscriber.save();
    console.log('✅ Simple subscriber saved:', savedSubscriber.email);
    console.log('📊 Subscriber ID:', savedSubscriber._id);
    
    // Count all subscribers
    const count = await SimpleNewsletter.countDocuments();
    console.log(`📊 Total subscribers: ${count}`);
    
    console.log('\n🎉 Simple Newsletter model is working!');
    
  } catch (error) {
    console.error('❌ Error with simple newsletter test:', error.message);
  } finally {
    await mongoose.disconnect();
  }
};

simpleNewsletterTest();
