const mongoose = require('mongoose');
const Product = require('./models/Product');
require('dotenv').config();

// Simple products data without category references
const simpleProducts = [
  {
    name: "Wireless Bluetooth Headphones",
    slug: "wireless-bluetooth-headphones",
    description: "Premium wireless headphones with active noise cancellation and 30-hour battery life.",
    shortDescription: "Premium wireless headphones with ANC",
    sku: "WBH-001",
    price: 89.99,
    comparePrice: 129.99,
    brand: "TechSound",
    category: new mongoose.Types.ObjectId(), // Dummy ObjectId for now
    images: [
      {
        url: "https://picsum.photos/400/400?random=1",
        alt: "Wireless Bluetooth Headphones",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 50,
      allowBackorder: false,
      lowStockThreshold: 10
    },
    shipping: {
      weight: 0.5,
      dimensions: {
        length: 20,
        width: 15,
        height: 8
      },
      requiresShipping: true
    },
    tags: ["electronics", "audio", "wireless", "bluetooth"],
    status: "active",
    featured: true,
    rating: {
      average: 4.5,
      count: 128
    },
    salesCount: 245,
    viewCount: 1520
  },
  {
    name: "Smart Watch Pro",
    slug: "smart-watch-pro",
    description: "Advanced smartwatch with health tracking, GPS, and 5-day battery life.",
    shortDescription: "Advanced smartwatch with health tracking",
    sku: "SWP-002",
    price: 299.99,
    comparePrice: 399.99,
    brand: "TechTime",
    category: new mongoose.Types.ObjectId(), // Dummy ObjectId for now
    images: [
      {
        url: "https://picsum.photos/400/400?random=2",
        alt: "Smart Watch Pro",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 25,
      allowBackorder: false,
      lowStockThreshold: 5
    },
    shipping: {
      weight: 0.1,
      dimensions: {
        length: 4,
        width: 4,
        height: 1
      },
      requiresShipping: true
    },
    tags: ["electronics", "wearable", "smart", "fitness"],
    status: "active",
    featured: true,
    rating: {
      average: 4.2,
      count: 89
    },
    salesCount: 156,
    viewCount: 890
  },
  {
    name: "Organic Cotton T-Shirt",
    slug: "organic-cotton-t-shirt",
    description: "Comfortable 100% organic cotton t-shirt available in multiple colors.",
    shortDescription: "Premium organic cotton t-shirt",
    sku: "OCT-003",
    price: 24.99,
    comparePrice: 34.99,
    brand: "EcoWear",
    category: new mongoose.Types.ObjectId(), // Dummy ObjectId for now
    images: [
      {
        url: "https://picsum.photos/400/400?random=3",
        alt: "Organic Cotton T-Shirt",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 100,
      allowBackorder: false,
      lowStockThreshold: 20
    },
    shipping: {
      weight: 0.2,
      dimensions: {
        length: 30,
        width: 25,
        height: 2
      },
      requiresShipping: true
    },
    tags: ["clothing", "organic", "cotton", "casual"],
    status: "active",
    featured: false,
    rating: {
      average: 4.0,
      count: 45
    },
    salesCount: 78,
    viewCount: 445
  }
];

async function seedDatabase() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('Clearing existing products...');
    await Product.deleteMany({});
    
    console.log('Creating products...');
    const createdProducts = await Product.create(simpleProducts);
    console.log(`Created ${createdProducts.length} products`);
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
