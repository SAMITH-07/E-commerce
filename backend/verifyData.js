const mongoose = require('mongoose');
const Product = require('./models/Product');
const Category = require('./models/Category');
const Newsletter = require('./models/Newsletter');
require('dotenv').config();

const verifyData = async () => {
  try {
    console.log('🔍 Verifying data in MongoDB...\n');
    
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    console.log(`✅ Connected to: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce'}\n`);
    
    // Check categories
    const categories = await Category.find({ isActive: true });
    console.log(`📂 Categories: ${categories.length} found`);
    categories.forEach((cat, index) => {
      console.log(`  ${index + 1}. ${cat.name} (${cat.slug}) - ${cat.productCount || 0} products`);
    });
    
    // Check products
    const products = await Product.find({});
    console.log(`\n📦 Products: ${products.length} found`);
    products.forEach((product, index) => {
      console.log(`  ${index + 1}. ${product.name} - $${product.price} - ${product.status}`);
    });
    
    // Check newsletter subscribers
    const subscribers = await Newsletter.find({});
    console.log(`\n📧 Newsletter Subscribers: ${subscribers.length} found`);
    subscribers.forEach((sub, index) => {
      console.log(`  ${index + 1}. ${sub.email} - ${sub.isActive ? 'Active' : 'Inactive'} - ${sub.source}`);
    });
    
    // Database statistics
    console.log('\n📊 Database Statistics:');
    console.log(`  Database: ecommerce`);
    console.log(`  Categories: ${categories.length}`);
    console.log(`  Products: ${products.length}`);
    console.log(`  Newsletter Subscribers: ${subscribers.length}`);
    console.log(`  Featured Products: ${products.filter(p => p.featured).length}`);
    console.log(`  Active Products: ${products.filter(p => p.status === 'active').length}`);
    
    // Sample product details
    if (products.length > 0) {
      console.log('\n🔍 Sample Product Details:');
      const sample = products[0];
      console.log(`  Name: ${sample.name}`);
      console.log(`  SKU: ${sample.sku}`);
      console.log(`  Price: $${sample.price}`);
      console.log(`  Category: ${sample.category}`);
      console.log(`  Status: ${sample.status}`);
      console.log(`  Featured: ${sample.featured}`);
      console.log(`  Rating: ${sample.rating?.average || 'N/A'} (${sample.rating?.count || 0} reviews)`);
    }
    
    console.log('\n✅ Data verification completed successfully!');
    
  } catch (error) {
    console.error('❌ Error verifying data:', error);
  } finally {
    await mongoose.disconnect();
  }
};

verifyData();
