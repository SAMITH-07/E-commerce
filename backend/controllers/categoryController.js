const Category = require('../models/Category');

// Get all categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate('parent', 'name slug')
      .sort({ sortOrder: 1, name: 1 });

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error fetching categories' });
  }
};

// Get single category by slug or ID
const getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne({
      $or: [
        { _id: id },
        { slug: id }
      ],
      isActive: true
    })
    .populate('parent', 'name slug')
    .populate('subcategories', 'name slug image');

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ category });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Server error fetching category' });
  }
};

// Get category tree (hierarchical structure)
const getCategoryTree = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .populate('subcategories', 'name slug image')
      .sort({ sortOrder: 1, name: 1 });

    // Build tree structure
    const buildTree = (categories, parent = null) => {
      return categories
        .filter(cat => {
          if (parent === null) {
            return cat.parent === null || !cat.parent;
          }
          return cat.parent && cat.parent.toString() === parent.toString();
        })
        .map(cat => ({
          _id: cat._id,
          name: cat.name,
          slug: cat.slug,
          image: cat.image,
          subcategories: buildTree(categories, cat._id)
        }));
    };

    const tree = buildTree(categories);

    res.json({ categories: tree });
  } catch (error) {
    console.error('Get category tree error:', error);
    res.status(500).json({ message: 'Server error fetching category tree' });
  }
};

// Admin only: Create category
const createCategory = async (req, res) => {
  try {
    const category = new Category(req.body);
    await category.save();

    const populatedCategory = await Category.findById(category._id)
      .populate('parent', 'name slug');

    res.status(201).json({
      message: 'Category created successfully',
      category: populatedCategory
    });
  } catch (error) {
    console.error('Create category error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Category with this name or slug already exists' 
      });
    }
    res.status(500).json({ message: 'Server error creating category' });
  }
};

// Admin only: Update category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    ).populate('parent', 'name slug');

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({
      message: 'Category updated successfully',
      category
    });
  } catch (error) {
    console.error('Update category error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Category with this name or slug already exists' 
      });
    }
    res.status(500).json({ message: 'Server error updating category' });
  }
};

// Admin only: Delete category
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category has subcategories
    const subcategories = await Category.find({ parent: id });
    if (subcategories.length > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category with subcategories. Delete subcategories first.' 
      });
    }

    // Check if category has products
    const Product = require('../models/Product');
    const productsCount = await Product.countDocuments({ category: id });
    if (productsCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category with products. Move or delete products first.' 
      });
    }

    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Server error deleting category' });
  }
};

module.exports = {
  getCategories,
  getCategory,
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory
};
