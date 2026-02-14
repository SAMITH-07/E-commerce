const mongoose = require('mongoose');
const Product = require('./models/Product');
const Category = require('./models/Category');
require('dotenv').config();

// Sample products data - 20 diverse products
const sampleProducts = [
  // Electronics
  {
    name: "Wireless Bluetooth Headphones",
    slug: "wireless-bluetooth-headphones",
    description: "Premium wireless headphones with active noise cancellation and 30-hour battery life.",
    shortDescription: "Premium wireless headphones with ANC",
    sku: "WBH-001",
    price: 89.99,
    comparePrice: 129.99,
    brand: "TechSound",
    category: "electronics",
    subcategory: "audio",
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
      dimensions: { length: 20, width: 15, height: 8 },
      requiresShipping: true
    },
    tags: ["electronics", "audio", "wireless", "bluetooth"],
    status: "active",
    featured: true,
    rating: { average: 4.5, count: 128 },
    salesCount: 245,
    viewCount: 1520
  },
  {
    name: "Smart Watch Ultra",
    slug: "smart-watch-ultra",
    description: "Advanced smartwatch with health tracking, GPS, and 7-day battery life.",
    shortDescription: "Advanced smartwatch with health tracking",
    sku: "SWU-002",
    price: 299.99,
    comparePrice: 399.99,
    brand: "TechTime",
    category: "electronics",
    subcategory: "smartphones",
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
      dimensions: { length: 4, width: 4, height: 1 },
      requiresShipping: true
    },
    tags: ["electronics", "wearable", "smart", "fitness"],
    status: "active",
    featured: true,
    rating: { average: 4.2, count: 89 },
    salesCount: 156,
    viewCount: 890
  },
  {
    name: "Laptop Pro 16",
    slug: "laptop-pro-16",
    description: "High-performance laptop with Intel i7 processor, 16GB RAM, and 512GB SSD.",
    shortDescription: "Professional laptop for power users",
    sku: "LP-003",
    price: 1299.99,
    comparePrice: 1599.99,
    brand: "TechBook",
    category: "electronics",
    subcategory: "laptops",
    images: [
      {
        url: "https://picsum.photos/400/400?random=3",
        alt: "Laptop Pro 15",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 15,
      allowBackorder: false,
      lowStockThreshold: 3
    },
    shipping: {
      weight: 2.5,
      dimensions: { length: 35, width: 25, height: 2 },
      requiresShipping: true
    },
    tags: ["electronics", "laptop", "computer", "professional"],
    status: "active",
    featured: true,
    rating: { average: 4.7, count: 203 },
    salesCount: 89,
    viewCount: 2340
  },
  {
    name: "Digital Camera 4K",
    slug: "digital-camera-4k",
    description: "Professional 4K digital camera with 24MP sensor and image stabilization.",
    shortDescription: "Professional 4K digital camera",
    sku: "DC-004",
    price: 899.99,
    comparePrice: 1199.99,
    brand: "PhotoPro",
    category: "electronics",
    subcategory: "cameras",
    images: [
      {
        url: "https://picsum.photos/400/400?random=4",
        alt: "Digital Camera 4K",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 8,
      allowBackorder: false,
      lowStockThreshold: 2
    },
    shipping: {
      weight: 1.2,
      dimensions: { length: 15, width: 12, height: 10 },
      requiresShipping: true
    },
    tags: ["electronics", "camera", "photography", "4k"],
    status: "active",
    featured: false,
    rating: { average: 4.6, count: 67 },
    salesCount: 34,
    viewCount: 567
  },
  {
    name: "Wireless Gaming Mouse",
    slug: "wireless-gaming-mouse",
    description: "RGB gaming mouse with 16000 DPI sensor and programmable buttons.",
    shortDescription: "High-performance wireless gaming mouse",
    sku: "WGM-005",
    price: 59.99,
    comparePrice: 79.99,
    brand: "GameGear",
    category: "electronics",
    subcategory: "audio",
    images: [
      {
        url: "https://picsum.photos/400/400?random=5",
        alt: "Wireless Gaming Mouse",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 75,
      allowBackorder: false,
      lowStockThreshold: 15
    },
    shipping: {
      weight: 0.2,
      dimensions: { length: 12, width: 8, height: 4 },
      requiresShipping: true
    },
    tags: ["electronics", "gaming", "mouse", "wireless"],
    status: "active",
    featured: false,
    rating: { average: 4.3, count: 156 },
    salesCount: 234,
    viewCount: 1890
  },

  // Clothing
  {
    name: "Organic Cotton T-Shirt",
    slug: "organic-cotton-t-shirt",
    description: "Comfortable 100% organic cotton t-shirt available in multiple colors.",
    shortDescription: "Premium organic cotton t-shirt",
    sku: "OCT-006",
    price: 24.99,
    comparePrice: 34.99,
    brand: "EcoWear",
    category: "clothing",
    images: [
      {
        url: "https://picsum.photos/400/400?random=6",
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
      dimensions: { length: 30, width: 25, height: 2 },
      requiresShipping: true
    },
    tags: ["clothing", "organic", "cotton", "casual"],
    status: "active",
    featured: false,
    rating: { average: 4.0, count: 45 },
    salesCount: 78,
    viewCount: 445
  },
  {
    name: "Denim Jeans Classic",
    slug: "denim-jeans-classic",
    description: "Classic fit denim jeans with premium quality fabric and timeless style.",
    shortDescription: "Classic fit premium denim jeans",
    sku: "DJC-007",
    price: 79.99,
    comparePrice: 99.99,
    brand: "DenimCo",
    category: "clothing",
    images: [
      {
        url: "https://picsum.photos/400/400?random=7",
        alt: "Denim Jeans Classic",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 60,
      allowBackorder: false,
      lowStockThreshold: 12
    },
    shipping: {
      weight: 0.5,
      dimensions: { length: 40, width: 30, height: 5 },
      requiresShipping: true
    },
    tags: ["clothing", "denim", "jeans", "casual"],
    status: "active",
    featured: true,
    rating: { average: 4.4, count: 234 },
    salesCount: 567,
    viewCount: 3450
  },
  {
    name: "Sports Performance Hoodie",
    slug: "sports-performance-hoodie",
    description: "Moisture-wicking performance hoodie perfect for workouts and athletic activities.",
    shortDescription: "Performance athletic hoodie",
    sku: "SPH-008",
    price: 49.99,
    comparePrice: 69.99,
    brand: "SportFit",
    category: "clothing",
    images: [
      {
        url: "https://picsum.photos/400/400?random=8",
        alt: "Sports Performance Hoodie",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 40,
      allowBackorder: false,
      lowStockThreshold: 8
    },
    shipping: {
      weight: 0.4,
      dimensions: { length: 35, width: 30, height: 4 },
      requiresShipping: true
    },
    tags: ["clothing", "sports", "hoodie", "athletic"],
    status: "active",
    featured: false,
    rating: { average: 4.1, count: 89 },
    salesCount: 123,
    viewCount: 890
  },
  {
    name: "Leather Jacket Premium",
    slug: "leather-jacket-premium",
    description: "Genuine leather jacket with modern styling and superior craftsmanship.",
    shortDescription: "Premium genuine leather jacket",
    sku: "LJP-009",
    price: 299.99,
    comparePrice: 399.99,
    brand: "LeatherLux",
    category: "clothing",
    images: [
      {
        url: "https://picsum.photos/400/400?random=9",
        alt: "Leather Jacket Premium",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 12,
      allowBackorder: false,
      lowStockThreshold: 2
    },
    shipping: {
      weight: 1.5,
      dimensions: { length: 45, width: 35, height: 5 },
      requiresShipping: true
    },
    tags: ["clothing", "leather", "jacket", "premium"],
    status: "active",
    featured: true,
    rating: { average: 4.8, count: 67 },
    salesCount: 45,
    viewCount: 1234
  },

  // Home & Garden
  {
    name: "Smart LED Bulb Set",
    slug: "smart-led-bulb-set",
    description: "WiFi-enabled LED bulbs with app control and scheduling features.",
    shortDescription: "Smart WiFi LED bulbs with app control",
    sku: "SLB-010",
    price: 39.99,
    comparePrice: 59.99,
    brand: "SmartHome",
    category: "home-garden",
    images: [
      {
        url: "https://picsum.photos/400/400?random=10",
        alt: "Smart LED Bulb Set",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 80,
      allowBackorder: false,
      lowStockThreshold: 16
    },
    shipping: {
      weight: 0.3,
      dimensions: { length: 10, width: 10, height: 8 },
      requiresShipping: true
    },
    tags: ["home", "smart", "led", "lighting"],
    status: "active",
    featured: false,
    rating: { average: 4.2, count: 145 },
    salesCount: 234,
    viewCount: 1678
  },
  {
    name: "Indoor Plant Collection",
    slug: "indoor-plant-collection",
    description: "Set of 3 low-maintenance indoor plants with decorative pots.",
    shortDescription: "Low-maintenance indoor plant set",
    sku: "IPC-011",
    price: 34.99,
    comparePrice: 49.99,
    brand: "GreenLife",
    category: "home-garden",
    images: [
      {
        url: "https://picsum.photos/400/400?random=11",
        alt: "Indoor Plant Collection",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 30,
      allowBackorder: false,
      lowStockThreshold: 6
    },
    shipping: {
      weight: 2.0,
      dimensions: { length: 25, width: 25, height: 30 },
      requiresShipping: true
    },
    tags: ["home", "plants", "indoor", "decor"],
    status: "active",
    featured: false,
    rating: { average: 4.3, count: 78 },
    salesCount: 89,
    viewCount: 567
  },
  {
    name: "Kitchen Knife Set",
    slug: "kitchen-knife-set",
    description: "Professional 6-piece stainless steel knife set with wooden block.",
    shortDescription: "Professional kitchen knife set",
    sku: "KKS-012",
    price: 89.99,
    comparePrice: 129.99,
    brand: "ChefPro",
    category: "home-garden",
    images: [
      {
        url: "https://picsum.photos/400/400?random=12",
        alt: "Kitchen Knife Set",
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
      weight: 1.0,
      dimensions: { length: 20, width: 15, height: 5 },
      requiresShipping: true
    },
    tags: ["home", "kitchen", "knives", "cooking"],
    status: "active",
    featured: true,
    rating: { average: 4.6, count: 234 },
    salesCount: 178,
    viewCount: 2340
  },
  {
    name: "Yoga Mat Premium",
    slug: "yoga-mat-premium",
    description: "Extra thick yoga mat with alignment lines and carrying strap.",
    shortDescription: "Premium exercise yoga mat",
    sku: "YMP-013",
    price: 29.99,
    comparePrice: 44.99,
    brand: "FitGear",
    category: "home-garden",
    images: [
      {
        url: "https://picsum.photos/400/400?random=13",
        alt: "Yoga Mat Premium",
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
      weight: 1.5,
      dimensions: { length: 70, width: 25, height: 5 },
      requiresShipping: true
    },
    tags: ["home", "fitness", "yoga", "exercise"],
    status: "active",
    featured: false,
    rating: { average: 4.4, count: 167 },
    salesCount: 289,
    viewCount: 1456
  },

  // Sports & Outdoors
  {
    name: "Running Shoes Pro",
    slug: "running-shoes-pro",
    description: "Professional running shoes with advanced cushioning and breathable mesh upper.",
    shortDescription: "High-performance running shoes",
    sku: "RSP-014",
    price: 119.99,
    comparePrice: 159.99,
    brand: "SpeedRun",
    category: "sports-outdoors",
    images: [
      {
        url: "https://picsum.photos/400/400?random=14",
        alt: "Running Shoes Pro",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 35,
      allowBackorder: false,
      lowStockThreshold: 7
    },
    shipping: {
      weight: 0.8,
      dimensions: { length: 30, width: 20, height: 10 },
      requiresShipping: true
    },
    tags: ["sports", "running", "shoes", "fitness"],
    status: "active",
    featured: true,
    rating: { average: 4.5, count: 289 },
    salesCount: 456,
    viewCount: 3456
  },
  {
    name: "Camping Tent 4-Person",
    slug: "camping-tent-4-person",
    description: "Waterproof 4-person camping tent with easy setup and ventilation.",
    shortDescription: "Spacious waterproof camping tent",
    sku: "CT-015",
    price: 149.99,
    comparePrice: 199.99,
    brand: "CampPro",
    category: "sports-outdoors",
    images: [
      {
        url: "https://picsum.photos/400/400?random=15",
        alt: "Camping Tent 4-Person",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 15,
      allowBackorder: false,
      lowStockThreshold: 3
    },
    shipping: {
      weight: 4.5,
      dimensions: { length: 60, width: 30, height: 20 },
      requiresShipping: true
    },
    tags: ["sports", "camping", "tent", "outdoor"],
    status: "active",
    featured: false,
    rating: { average: 4.3, count: 123 },
    salesCount: 67,
    viewCount: 890
  },
  {
    name: "Mountain Bike Hybrid",
    slug: "mountain-bike-hybrid",
    description: "Versatile hybrid bike perfect for both trail riding and city commuting.",
    shortDescription: "Versatile hybrid mountain bike",
    sku: "MBH-016",
    price: 599.99,
    comparePrice: 799.99,
    brand: "TrailRider",
    category: "sports-outdoors",
    images: [
      {
        url: "https://picsum.photos/400/400?random=16",
        alt: "Mountain Bike Hybrid",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 8,
      allowBackorder: false,
      lowStockThreshold: 2
    },
    shipping: {
      weight: 15.0,
      dimensions: { length: 120, width: 60, height: 80 },
      requiresShipping: true
    },
    tags: ["sports", "bike", "cycling", "mountain"],
    status: "active",
    featured: true,
    rating: { average: 4.7, count: 89 },
    salesCount: 34,
    viewCount: 567
  },
  {
    name: "Fitness Resistance Bands",
    slug: "fitness-resistance-bands",
    description: "Set of 5 resistance bands with different resistance levels for full-body workouts.",
    shortDescription: "Complete resistance band workout set",
    sku: "FRB-017",
    price: 24.99,
    comparePrice: 34.99,
    brand: "FitFlex",
    category: "sports-outdoors",
    images: [
      {
        url: "https://picsum.photos/400/400?random=17",
        alt: "Fitness Resistance Bands",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 60,
      allowBackorder: false,
      lowStockThreshold: 12
    },
    shipping: {
      weight: 0.3,
      dimensions: { length: 20, width: 15, height: 5 },
      requiresShipping: true
    },
    tags: ["sports", "fitness", "resistance", "workout"],
    status: "active",
    featured: false,
    rating: { average: 4.1, count: 234 },
    salesCount: 345,
    viewCount: 1890
  },

  // Books & Media
  {
    name: "Bestseller Novel Collection",
    slug: "bestseller-novel-collection",
    description: "Collection of 5 bestselling novels from various genres.",
    shortDescription: "Curated bestselling novel collection",
    sku: "BNC-018",
    price: 49.99,
    comparePrice: 69.99,
    brand: "ReadMore",
    category: "books-media",
    images: [
      {
        url: "https://picsum.photos/400/400?random=18",
        alt: "Bestseller Novel Collection",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 40,
      allowBackorder: false,
      lowStockThreshold: 8
    },
    shipping: {
      weight: 1.2,
      dimensions: { length: 25, width: 20, height: 5 },
      requiresShipping: true
    },
    tags: ["books", "novels", "bestseller", "reading"],
    status: "active",
    featured: false,
    rating: { average: 4.4, count: 167 },
    salesCount: 234,
    viewCount: 1234
  },
  {
    name: "Cookbook Master Chef",
    slug: "cookbook-master-chef",
    description: "Professional cookbook with 200+ recipes from renowned chefs.",
    shortDescription: "Master chef cookbook collection",
    sku: "CMC-019",
    price: 34.99,
    comparePrice: 49.99,
    brand: "ChefBooks",
    category: "books-media",
    images: [
      {
        url: "https://picsum.photos/400/400?random=19",
        alt: "Cookbook Master Chef",
        isMain: true
      }
    ],
    inventory: {
      trackQuantity: true,
      quantity: 30,
      allowBackorder: false,
      lowStockThreshold: 6
    },
    shipping: {
      weight: 1.5,
      dimensions: { length: 25, width: 20, height: 3 },
      requiresShipping: true
    },
    tags: ["books", "cookbook", "recipes", "cooking"],
    status: "active",
    featured: true,
    rating: { average: 4.6, count: 89 },
    salesCount: 123,
    viewCount: 789
  },
  {
    name: "Language Learning Software",
    slug: "language-learning-software",
    description: "Interactive language learning software with speech recognition and progress tracking.",
    shortDescription: "Interactive language learning program",
    sku: "LLS-020",
    price: 89.99,
    comparePrice: 119.99,
    brand: "LangLearn",
    category: "books-media",
    images: [
      {
        url: "https://picsum.photos/400/400?random=20",
        alt: "Language Learning Software",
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
      dimensions: { length: 15, width: 10, height: 2 },
      requiresShipping: false
    },
    tags: ["books", "software", "language", "learning"],
    status: "active",
    featured: false,
    rating: { average: 4.2, count: 67 },
    salesCount: 89,
    viewCount: 456
  }
];

// Sample categories
const sampleCategories = [
  {
    name: "Electronics",
    slug: "electronics",
    description: "Electronic devices and accessories",
    image: "https://picsum.photos/200/200?random=10",
    isActive: true,
    sortOrder: 1
  },
  {
    name: "Clothing",
    slug: "clothing", 
    description: "Apparel and fashion items",
    image: "https://picsum.photos/200/200?random=11",
    isActive: true,
    sortOrder: 2
  },
  {
    name: "Audio",
    slug: "audio",
    description: "Headphones, speakers, and audio equipment",
    image: "https://picsum.photos/200/200?random=12",
    isActive: true,
    sortOrder: 3,
    parent: null
  }
];

async function seedDatabase() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    
    console.log('Clearing existing products...');
    await Product.deleteMany({});
    
    console.log('Creating products...');
    
    // Get actual categories from database
    const categories = await Category.find({ isActive: true });
    console.log(`Found ${categories.length} categories in database`);
    
    // Create category lookup map
    const categoryMap = categories.reduce((map, cat) => {
      map[cat.slug] = cat._id;
      return map;
    }, {});
    
    // Assign category IDs to products
    const productsWithCategories = sampleProducts.map((product) => {
      if (product.category && categoryMap[product.category]) {
        product.category = categoryMap[product.category];
      }
      if (product.subcategory && categoryMap[product.subcategory]) {
        product.subcategory = categoryMap[product.subcategory];
      }
      return product;
    });
    
    const createdProducts = await Product.create(productsWithCategories);
    console.log(`Created ${createdProducts.length} products`);
    
    // Display created products
    console.log('\n📦 Created Products:');
    createdProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - $${product.price} (${product.category})`);
    });
    
    console.log('\n📊 Database Info:');
    console.log(`Database: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce'}`);
    console.log(`Collections: products, categories, newsletter, users, orders`);
    
    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
