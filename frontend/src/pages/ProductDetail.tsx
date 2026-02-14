import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { MinusIcon, PlusIcon, ShoppingBagIcon, HeartIcon } from '@heroicons/react/24/outline';
import { productsAPI } from '../api';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const { addToCart } = useCart();

  const { data: productData, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => productsAPI.getProduct(slug!),
    enabled: !!slug,
  });

  const product = productData?.data?.product;

  const handleAddToCart = () => {
    if (!product) return;
    
    if (product.inventory.quantity === 0) {
      toast.error('This product is out of stock');
      return;
    }

    if (quantity > product.inventory.quantity) {
      toast.error(`Only ${product.inventory.quantity} items available`);
      return;
    }

    addToCart(product, quantity);

    toast.success(`${product.name} added to cart`);
  };

  const handleQuantityChange = (change: number) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && product && newQuantity <= product.inventory.quantity) {
      setQuantity(newQuantity);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-200 h-96 rounded-lg"></div>
            <div className="space-y-4">
              <div className="bg-gray-200 h-8 rounded"></div>
              <div className="bg-gray-200 h-4 rounded w-3/4"></div>
              <div className="bg-gray-200 h-6 rounded w-1/2"></div>
              <div className="bg-gray-200 h-12 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h1>
          <p className="text-gray-600 mb-8">The product you're looking for doesn't exist.</p>
          <Link
            to="/products"
            className="inline-flex items-center bg-primary-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-primary-700 transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm">
        <ol className="flex items-center space-x-2">
          <li><Link to="/" className="text-gray-500 hover:text-gray-700">Home</Link></li>
          <li className="text-gray-400">/</li>
          <li><Link to="/products" className="text-gray-500 hover:text-gray-700">Products</Link></li>
          <li className="text-gray-400">/</li>
          <li className="text-gray-900 font-medium">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="bg-gray-100 rounded-lg overflow-hidden">
            {product.images[0] ? (
              <img
                src={product.images[0].url}
                alt={product.name}
                className="w-full h-96 object-cover"
              />
            ) : (
              <div className="w-full h-96 flex items-center justify-center text-6xl text-gray-400">
                📦
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((image: any, index: number) => (
                <div key={index} className="bg-gray-100 rounded overflow-hidden cursor-pointer hover:opacity-75 transition-opacity">
                  <img
                    src={image.url}
                    alt={`${product.name} ${index + 2}`}
                    className="w-full h-20 object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
            <p className="text-lg text-gray-600">{product.shortDescription}</p>
          </div>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center space-x-2">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={`h-5 w-5 ${i < Math.floor(product.rating) ? 'text-current' : 'text-gray-300'}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.538 1.118l2.8-2.034c.784-.57 1.838-.197 1.538 1.81l-1.07 3.292a1 1 0 00.364 1.118l2.8 2.034c.784.57.784 1.801 0 2.371l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.538 1.118l-2.8-2.034c-.784-.57-1.838-.197-1.538 1.81l1.07 3.292a1 1 0 01-.364 1.118l-2.8 2.034c-.784.57-.784 1.801 0 2.371z" />
                  </svg>
                ))}
              </div>
              <span className="text-sm text-gray-600">({product.reviews || 0} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center space-x-4">
            <span className="text-3xl font-bold text-primary-600">
              {formatPrice(product.price)}
            </span>
            {product.comparePrice && product.comparePrice > product.price && (
              <>
                <span className="text-lg text-gray-500 line-through">
                  {formatPrice(product.comparePrice)}
                </span>
                <span className="bg-red-100 text-red-800 text-sm px-2 py-1 rounded">
                  Save {formatPrice(product.comparePrice - product.price)}
                </span>
              </>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center space-x-2">
            <span className={`text-sm font-medium ${
              product.inventory.quantity > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {product.inventory.quantity > 0 ? `${product.inventory.quantity} in stock` : 'Out of Stock'}
            </span>
            {product.inventory.quantity > 0 && product.inventory.quantity <= 5 && (
              <span className="text-sm text-orange-600">Only a few left!</span>
            )}
          </div>

          {/* Variants */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">Options</h3>
              <div className="space-y-3">
                {product.variants.map((variant: any, index: number) => (
                  <div key={index}>
                    <label className="text-sm text-gray-700 mb-2 block">{variant.name}</label>
                    <div className="flex flex-wrap gap-2">
                      {variant.options.map((option: any, optIndex: number) => (
                        <button
                          key={optIndex}
                          type="button"
                          onClick={() => setSelectedVariant(`${variant.name}:${option.value}`)}
                          className={`px-3 py-1 text-sm border rounded-md transition-colors ${
                            selectedVariant === `${variant.name}:${option.value}`
                              ? 'border-primary-600 bg-primary-50 text-primary-600'
                              : 'border-gray-300 text-gray-700 hover:border-gray-400'
                          }`}
                        >
                          {option.value}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quantity and Add to Cart */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-900 mb-2 block">Quantity</label>
              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => handleQuantityChange(-1)}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors border border-gray-300 rounded-md"
                  disabled={quantity <= 1}
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  min="1"
                  max={product.inventory.quantity}
                  className="w-20 text-center input-field"
                />
                <button
                  type="button"
                  onClick={() => handleQuantityChange(1)}
                  className="p-2 text-gray-500 hover:text-gray-700 transition-colors border border-gray-300 rounded-md"
                  disabled={quantity >= product.inventory.quantity}
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={handleAddToCart}
                disabled={product.inventory.quantity === 0}
                className="flex-1 bg-primary-600 text-white py-3 rounded-md font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <ShoppingBagIcon className="h-5 w-5 mr-2" />
                {product.inventory.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button className="p-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors">
                <HeartIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Product Features */}
          <div className="border-t pt-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Product Details</h3>
            <dl className="grid grid-cols-1 gap-3">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <dt className="text-sm text-gray-600">SKU</dt>
                <dd className="text-sm font-medium text-gray-900">{product.sku}</dd>
              </div>
              {product.brand && (
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <dt className="text-sm text-gray-600">Brand</dt>
                  <dd className="text-sm font-medium text-gray-900">{product.brand}</dd>
                </div>
              )}
              <div className="flex justify-between py-2 border-b border-gray-100">
                <dt className="text-sm text-gray-600">Category</dt>
                <dd className="text-sm font-medium text-gray-900">{product.category.name}</dd>
              </div>
              {product.shipping.weight && (
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <dt className="text-sm text-gray-600">Weight</dt>
                  <dd className="text-sm font-medium text-gray-900">{product.shipping.weight} kg</dd>
                </div>
              )}
              {product.shipping.dimensions && (
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <dt className="text-sm text-gray-600">Dimensions</dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {product.shipping.dimensions.length} × {product.shipping.dimensions.width} × {product.shipping.dimensions.height} cm
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Description and Reviews */}
      <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
            <div className="prose max-w-none text-gray-600">
              <p>{product.description}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Shipping Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping & Returns</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start space-x-2">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>Free shipping on orders over $100</span>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>30-day return policy</span>
              </div>
              <div className="flex items-start space-x-2">
                <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span>Secure checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
