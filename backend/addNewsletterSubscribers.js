const mongoose = require('mongoose');
const Newsletter = require('./models/Newsletter');
require('dotenv').config();

// Newsletter subscribers to add
const newsletterSubscribers = [
  {
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    source: 'homepage',
    preferences: {
      promotions: true,
      newProducts: true,
      updates: true
    }
  },
  {
    email: 'jane.smith@example.com',
    firstName: 'Jane',
    lastName: 'Smith',
    source: 'homepage',
    preferences: {
      promotions: true,
      newProducts: false,
      updates: true
    }
  },
  {
    email: 'mike.wilson@example.com',
    firstName: 'Mike',
    lastName: 'Wilson',
    source: 'footer',
    preferences: {
      promotions: true,
      newProducts: true,
      updates: false
    }
  },
  {
    email: 'sarah.jones@example.com',
    firstName: 'Sarah',
    lastName: 'Jones',
    source: 'popup',
    preferences: {
      promotions: false,
      newProducts: true,
      updates: true
    }
  },
  {
    email: 'david.brown@example.com',
    firstName: 'David',
    lastName: 'Brown',
    source: 'checkout',
    preferences: {
      promotions: true,
      newProducts: true,
      updates: true
    }
  },
  {
    email: 'emily.davis@example.com',
    firstName: 'Emily',
    lastName: 'Davis',
    source: 'homepage',
    preferences: {
      promotions: true,
      newProducts: true,
      updates: true
    }
  },
  {
    email: 'chris.miller@example.com',
    firstName: 'Chris',
    lastName: 'Miller',
    source: 'homepage',
    preferences: {
      promotions: true,
      newProducts: false,
      updates: true
    }
  },
  {
    email: 'lisa.garcia@example.com',
    firstName: 'Lisa',
    lastName: 'Garcia',
    source: 'homepage',
    preferences: {
      promotions: true,
      newProducts: true,
      updates: true
    }
  },
  {
    email: 'james.wilson@example.com',
    firstName: 'James',
    lastName: 'Wilson',
    source: 'footer',
    preferences: {
      promotions: true,
      newProducts: true,
      updates: false
    }
  }
];

const addNewsletterSubscribers = async () => {
  try {
    console.log('🔌 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');
    
    console.log(`📧 Adding ${newsletterSubscribers.length} newsletter subscribers...`);
    
    for (const subscriber of newsletterSubscribers) {
      try {
        // Check if subscriber already exists
        const existingSubscriber = await Newsletter.findOne({ 
          email: subscriber.email.toLowerCase().trim() 
        });
        
        if (existingSubscriber) {
          console.log(`⚠️  ${subscriber.email} already exists, skipping...`);
          continue;
        }
        
        // Create new subscriber
        const newSubscriber = new Newsletter({
          email: subscriber.email.toLowerCase().trim(),
          firstName: subscriber.firstName || '',
          lastName: subscriber.lastName || '',
          source: subscriber.source || 'homepage',
          preferences: subscriber.preferences || {
            promotions: true,
            newProducts: true,
            updates: true
          },
          unsubscribeToken: require('crypto').randomBytes(32).toString('hex')
        });
        
        await newSubscriber.save();
        console.log(`✅  Added: ${subscriber.email} (${subscriber.source})`);
        
      } catch (error) {
        console.error(`❌  Error adding ${subscriber.email}:`, error.message);
      }
    }
    
    // Get final count
    const totalSubscribers = await Newsletter.countDocuments();
    const activeSubscribers = await Newsletter.countDocuments({ isActive: true });
    
    console.log('\n📊 Newsletter Statistics:');
    console.log(`  Total Subscribers: ${totalSubscribers}`);
    console.log(`  Active Subscribers: ${activeSubscribers}`);
    console.log(`  Inactive Subscribers: ${totalSubscribers - activeSubscribers}`);
    
    console.log('\n🎉 Newsletter subscribers added successfully!');
    console.log('📧 Check your MongoDB Atlas dashboard under:');
    console.log('   Cluster0 → ecommerce → newsletter');
    
  } catch (error) {
    console.error('❌ Error adding newsletter subscribers:', error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run the function
addNewsletterSubscribers();
