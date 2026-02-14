const mongoose = require('mongoose');
const Category = require('./models/Category');
require('dotenv').config();

// Sample categories data
const categories = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Electronic devices and gadgets',
    icon: '📱',
    image: 'https://picsum.photos/200/200?random=electronics',
    isActive: true,
    sortOrder: 1,
    parent: null
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    description: 'Fashion and apparel',
    icon: '👕',
    image: 'https://picsum.photos/200/200?random=clothing',
    isActive: true,
    sortOrder: 2,
    parent: null
  },
  {
    name: 'Home & Garden',
    slug: 'home-garden',
    description: 'Home improvement and garden supplies',
    icon: '🏠',
    image: 'https://picsum.photos/200/200?random=home',
    isActive: true,
    sortOrder: 3,
    parent: null
  },
  {
    name: 'Sports & Outdoors',
    slug: 'sports-outdoors',
    description: 'Sports equipment and outdoor gear',
    icon: '⚽',
    image: 'https://picsum.photos/200/200?random=sports',
    isActive: true,
    sortOrder: 4,
    parent: null
  },
  {
    name: 'Books & Media',
    slug: 'books-media',
    description: 'Books, movies, and digital media',
    icon: '📚',
    image: 'https://picsum.photos/200/200?random=books',
    isActive: true,
    sortOrder: 5,
    parent: null
  },
  {
    name: 'Toys & Games',
    slug: 'toys-games',
    description: 'Toys, games, and entertainment',
    icon: '🎮',
    image: 'https://picsum.photos/200/200?random=toys',
    isActive: true,
    sortOrder: 6,
    parent: null
  },
  {
    name: 'Beauty & Health',
    slug: 'beauty-health',
    description: 'Beauty products and health supplies',
    icon: '💄',
    image: 'https://picsum.photos/200/200?random=beauty',
    isActive: true,
    sortOrder: 7,
    parent: null
  },
  {
    name: 'Food & Beverages',
    slug: 'food-beverages',
    description: 'Food items and beverages',
    icon: '🍔',
    image: 'https://picsum.photos/200/200?random=food',
    isActive: true,
    sortOrder: 8,
    parent: null
  }
];

// Subcategories for Electronics
const electronicsSubcategories = [
  {
    name: 'Smartphones',
    slug: 'smartphones',
    description: 'Mobile phones and accessories',
    icon: '📱',
    image: 'https://picsum.photos/200/200?random=smartphones',
    isActive: true,
    sortOrder: 1,
    parent: null // Will be set after finding parent
  },
  {
    name: 'Laptops',
    slug: 'laptops',
    description: 'Laptop computers and accessories',
    icon: '💻',
    image: 'https://picsum.photos/200/200?random=laptops',
    isActive: true,
    sortOrder: 2,
    parent: null // Will be set after finding parent
  },
  {
    name: 'Audio',
    slug: 'audio',
    description: 'Headphones, speakers, and audio equipment',
    icon: '🎧',
    image: 'https://picsum.photos/200/200?random=audio',
    isActive: true,
    sortOrder: 3,
    parent: null // Will be set after finding parent
  },
  {
    name: 'Cameras',
    slug: 'cameras',
    description: 'Digital cameras and photography equipment',
    icon: '📷',
    image: 'https://picsum.photos/200/200?random=cameras',
    isActive: true,
    sortOrder: 4,
    parent: null // Will be set after finding parent
  }
];

const seedCategories = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce');
    console.log('Connected to MongoDB');

    // Clear existing categories
    await Category.deleteMany({});
    console.log('Cleared existing categories');

    // Insert main categories
    const insertedCategories = await Category.insertMany(categories);
    console.log(`Inserted ${insertedCategories.length} main categories`);

    // Find Electronics category for subcategories
    const electronicsCategory = insertedCategories.find(cat => cat.slug === 'electronics');
    
    if (electronicsCategory) {
      // Set parent for electronics subcategories
      const subcategoriesWithParent = electronicsSubcategories.map(sub => ({
        ...sub,
        parent: electronicsCategory._id
      }));

      // Insert subcategories
      const insertedSubcategories = await Category.insertMany(subcategoriesWithParent);
      console.log(`Inserted ${insertedSubcategories.length} electronics subcategories`);
    }

    console.log('Categories seeded successfully!');
    
    // Display seeded categories
    const allCategories = await Category.find().sort({ sortOrder: 1 });
    console.log('\nSeeded Categories:');
    allCategories.forEach(cat => {
      const indent = cat.parent ? '  └─ ' : '├─ ';
      console.log(`${indent}${cat.name} (${cat.slug})`);
    });

  } catch (error) {
    console.error('Error seeding categories:', error);
  } finally {
    await mongoose.disconnect();
  }
};

// Run the seeding function
seedCategories();
