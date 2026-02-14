const Product = require('../models/Product');
const Category = require('../models/Category');

// Get all products with filtering, sorting, and pagination
const getProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      search,
      sort = 'createdAt',
      order = 'desc',
      featured
    } = req.query;

    // Build query
    const query = { status: 'active' };

    // Category filtering
    if (category) {
      query.category = category;
    }

    if (subcategory) {
      query.subcategory = subcategory;
    }

    // Brand filtering
    if (brand) {
      query.brand = brand;
    }

    // Price range filtering
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Search functionality
    if (search) {
      query.$text = { $search: search };
    }

    // Featured products
    if (featured === 'true') {
      query.featured = true;
    }

    // Sorting
    const sortOptions = {};
    sortOptions[sort] = order === 'desc' ? -1 : 1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-inventory.cost -seo');

    // Get total count for pagination
    const total = await Product.countDocuments(query);

    // Get available brands for filtering
    const brands = await Product.distinct('brand', { status: 'active' });

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      filters: {
        brands: brands.filter(Boolean)
      }
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Server error fetching products' });
  }
};

// Get single product by slug or ID
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Find product (by ID or slug)
    const product = await Product.findOne({
      $or: [
        { _id: id },
        { slug: id }
      ],
      status: 'active'
    })
    .populate('category', 'name slug')
    .populate('subcategory', 'name slug')
    .select('-inventory.cost -seo');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Increment view count
    product.viewCount += 1;
    await product.save();

    res.json({ product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Server error fetching product' });
  }
};

// Get featured products
const getFeaturedProducts = async (req, res) => {
  try {
    const { limit = 12 } = req.query;

    const products = await Product.find({ 
      status: 'active', 
      featured: true 
    })
    .populate('category', 'name slug')
    .sort({ 'rating.average': -1, salesCount: -1 })
    .limit(parseInt(limit))
    .select('-inventory.cost -seo');

    res.json({ products });
  } catch (error) {
    console.error('Get featured products error:', error);
    res.status(500).json({ message: 'Server error fetching featured products' });
  }
};

// Get related products
const getRelatedProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 8 } = req.query;

    // Find the product first
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Find related products (same category, exclude current product)
    const relatedProducts = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      status: 'active'
    })
    .populate('category', 'name slug')
    .sort({ 'rating.average': -1, salesCount: -1 })
    .limit(parseInt(limit))
    .select('-inventory.cost -seo');

    res.json({ products: relatedProducts });
  } catch (error) {
    console.error('Get related products error:', error);
    res.status(500).json({ message: 'Server error fetching related products' });
  }
};

// Search products
const searchProducts = async (req, res) => {
  try {
    const { q, page = 1, limit = 20 } = req.query;

    if (!q) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const query = {
      $text: { $search: q },
      status: 'active'
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ score: { $meta: 'textScore' } })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-inventory.cost -seo');

    const total = await Product.countDocuments(query);

    res.json({
      products,
      query: q,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({ message: 'Server error searching products' });
  }
};

// Get product categories with counts
const getProductCategories = async (req, res) => {
  try {
    const categories = await Category.aggregate([
      {
        $match: { isActive: true, parent: null }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: 'category',
          as: 'products'
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: 'parent',
          as: 'subcategories'
        }
      },
      {
        $project: {
          name: 1,
          slug: 1,
          image: 1,
          description: 1,
          icon: 1,
          productCount: { $size: '$products' },
          subcategories: {
            $map: {
              input: '$subcategories',
              as: 'sub',
              in: {
                _id: '$$sub._id',
                name: '$$sub.name',
                slug: '$$sub.slug'
              }
            }
          }
        }
      },
      {
        $sort: { sortOrder: 1, name: 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        categories: categories.map(cat => ({
          ...cat,
          productCount: cat.productCount || 0,
          subcategories: cat.subcategories || []
        }))
      }
    });
  } catch (error) {
    console.error('Get product categories error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Server error fetching categories' 
    });
  }
};

// Get products by category
const getProductsByCategory = async (req, res) => {
  try {
    const { categorySlug } = req.params;
    const { page = 1, limit = 20, sort = 'createdAt', order = 'desc' } = req.query;

    // Find category by slug
    const category = await Category.findOne({ slug: categorySlug, isActive: true });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Build query
    const query = { 
      status: 'active',
      $or: [
        { category: category._id },
        { subcategory: category._id }
      ]
    };

    // Sorting
    const sortOptions = {};
    sortOptions[sort] = order === 'desc' ? -1 : 1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-inventory.cost -seo');

    // Get total count for pagination
    const total = await Product.countDocuments(query);

    res.json({
      products,
      category: {
        _id: category._id,
        name: category.name,
        slug: category.slug,
        description: category.description
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({ message: 'Server error fetching products by category' });
  }
};

// Get brands list
const getBrands = async (req, res) => {
  try {
    const brands = await Product.aggregate([
      { $match: { status: 'active', brand: { $ne: null, $ne: '' } } },
      { $group: { _id: '$brand', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { name: '$_id', count: 1 } }
    ]);

    res.json({ brands });
  } catch (error) {
    console.error('Get brands error:', error);
    res.status(500).json({ message: 'Server error fetching brands' });
  }
};

// Get new arrivals
const getNewArrivals = async (req, res) => {
  try {
    const { limit = 12 } = req.query;

    const products = await Product.find({ 
      status: 'active' 
    })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .select('-inventory.cost -seo');

    res.json({ products });
  } catch (error) {
    console.error('Get new arrivals error:', error);
    res.status(500).json({ message: 'Server error fetching new arrivals' });
  }
};

// Get best sellers
const getBestSellers = async (req, res) => {
  try {
    const { limit = 12 } = req.query;

    const products = await Product.find({ 
      status: 'active' 
    })
    .populate('category', 'name slug')
    .sort({ salesCount: -1, 'rating.average': -1 })
    .limit(parseInt(limit))
    .select('-inventory.cost -seo');

    res.json({ products });
  } catch (error) {
    console.error('Get best sellers error:', error);
    res.status(500).json({ message: 'Server error fetching best sellers' });
  }
};

// Get products on sale
const getSaleProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const query = { 
      status: 'active',
      comparePrice: { $exists: true, $ne: null }
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-inventory.cost -seo');

    const total = await Product.countDocuments(query);

    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get sale products error:', error);
    res.status(500).json({ message: 'Server error fetching sale products' });
  }
};

// Admin only: Create product
const createProduct = async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();

    const populatedProduct = await Product.findById(product._id)
      .populate('category', 'name slug')
      .populate('subcategory', 'name slug');

    res.status(201).json({
      message: 'Product created successfully',
      product: populatedProduct
    });
  } catch (error) {
    console.error('Create product error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Product with this SKU or slug already exists' 
      });
    }
    res.status(500).json({ message: 'Server error creating product' });
  }
};

// Admin only: Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('category', 'name slug')
     .populate('subcategory', 'name slug');

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    console.error('Update product error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Product with this SKU or slug already exists' 
      });
    }
    res.status(500).json({ message: 'Server error updating product' });
  }
};

// Admin only: Delete product
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Server error deleting product' });
  }
};

module.exports = {
  getProducts,
  getProduct,
  getFeaturedProducts,
  getRelatedProducts,
  searchProducts,
  getProductCategories,
  getProductsByCategory,
  getBrands,
  getNewArrivals,
  getBestSellers,
  getSaleProducts,
  createProduct,
  updateProduct,
  deleteProduct
};
