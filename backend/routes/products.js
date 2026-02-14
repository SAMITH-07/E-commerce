const express = require('express');
const productController = require('../controllers/productController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', optionalAuth, productController.getProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/search', productController.searchProducts);
router.get('/categories', productController.getProductCategories);
router.get('/brands', productController.getBrands);
router.get('/new-arrivals', productController.getNewArrivals);
router.get('/best-sellers', productController.getBestSellers);
router.get('/sale', productController.getSaleProducts);
router.get('/category/:categorySlug', productController.getRelatedProducts);
router.get('/related/:id', productController.getRelatedProducts);
router.get('/:id', optionalAuth, productController.getProduct);

// Admin only routes
router.use(protect);
router.use(authorize('admin'));

router.post('/', productController.createProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

module.exports = router;
