const mongoose = require('mongoose');
require('dotenv').config();

// Newsletter subscribers to add
const newsletterSubscribers = [
  {
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    source: 'homepage'
  },
  {
    email: 'jane.smith@example.com',
    firstName: 'Jane',
    lastName: 'Smith',
    source: 'homepage'
  },
  {
    email: 'mike.wilson@example.com',
    firstName: 'Mike',
    lastName: 'Wilson',
    source: 'footer'
  },
  {
    email: 'sarah.jones@example.com',
    firstName: 'Sarah',
    lastName: 'Jones',
    source: 'popup'
  },
  {
    email: 'david.brown@example.com',
    firstName: 'David',
    lastName: 'Brown',
    source: 'checkout'
  },
  {
    email: 'emily.davis@example.com',
    firstName: 'Emily',
    lastName: 'Davis',
    source: 'homepage'
  },
  {
    email: 'chris.miller@example.com',
    firstName: 'Chris',
    lastName: 'Miller',
    source: 'homepage'
  },
  {
    email: 'lisa.garcia@example.com',
    firstName: 'Lisa',
    lastName: 'Garcia',
    source: 'homepage'
  },
  {
    email: 'james.wilson@example.com',
    firstName: 'James',
    lastName: 'Wilson',
    source: 'footer'
  }
];

// Simple newsletter schema without pre-save hook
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

const addSubscribersDirect = async () => {
  try {
    console.log('🔌 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');
    
    // Create Newsletter model
    const Newsletter = mongoose.model('Newsletter', newsletterSchema);
    
    console.log(`📧 Adding ${newsletterSubscribers.length} newsletter subscribers...`);
    
    let addedCount = 0;
    let skippedCount = 0;
    
    for (const subscriber of newsletterSubscribers) {
      try {
        // Generate unsubscribe token
        const unsubscribeToken = require('crypto').randomBytes(32).toString('hex');
        
        // Create new subscriber document
        const newSubscriber = new Newsletter({
          email: subscriber.email.toLowerCase().trim(),
          firstName: subscriber.firstName || '',
          lastName: subscriber.lastName || '',
          source: subscriber.source || 'homepage',
          unsubscribeToken: unsubscribeToken,
          preferences: {
            promotions: true,
            newProducts: true,
            updates: true
          }
        });
        
        // Save directly to database
        await newSubscriber.save();
        console.log(`✅  Added: ${subscriber.email} (${subscriber.source})`);
        addedCount++;
        
      } catch (error) {
        if (error.code === 11000) {
          console.log(`⚠️  ${subscriber.email} already exists, skipping...`);
          skippedCount++;
        } else {
          console.error(`❌  Error adding ${subscriber.email}:`, error.message);
        }
      }
    }
    
    // Get final count
    const totalSubscribers = await Newsletter.countDocuments();
    const activeSubscribers = await Newsletter.countDocuments({ isActive: true });
    
    console.log('\n📊 Newsletter Statistics:');
    console.log(`  Total Subscribers: ${totalSubscribers}`);
    console.log(`  Active Subscribers: ${activeSubscribers}`);
    console.log(`  Inactive Subscribers: ${totalSubscribers - activeSubscribers}`);
    console.log(`  Added this session: ${addedCount}`);
    console.log(`  Skipped (duplicates): ${skippedCount}`);
    
    console.log('\n🎉 Newsletter subscribers added successfully!');
    console.log('📧 Check your MongoDB Atlas dashboard under:');
    console.log('   Cluster0 → ecommerce → newsletters');
    
    // Show sample subscriber
    const sampleSubscriber = await Newsletter.findOne();
    if (sampleSubscriber) {
      console.log('\n📄 Sample Subscriber:');
      console.log(`  Email: ${sampleSubscriber.email}`);
      console.log(`  Name: ${sampleSubscriber.firstName} ${sampleSubscriber.lastName}`);
      console.log(`  Source: ${sampleSubscriber.source}`);
      console.log(`  Active: ${sampleSubscriber.isActive}`);
      console.log(`  Subscribed: ${sampleSubscriber.subscribedAt}`);
    }
    
  } catch (error) {
    console.error('❌ Error adding newsletter subscribers:', error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run the function
addSubscribersDirect();
