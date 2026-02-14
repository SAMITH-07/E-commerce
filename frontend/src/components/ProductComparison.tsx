import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowsRightLeftIcon, 
  XMarkIcon,
  StarIcon,
  CheckIcon,
  MinusIcon
} from '@heroicons/react/24/outline';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  image: string;
  brand: string;
  category: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  description: string;
  specifications: {
    [key: string]: string | number | boolean;
  };
  features: string[];
}

interface ComparisonData {
  products: Product[];
  categories: string[];
  specifications: string[];
}

const ProductComparison: React.FC = () => {
  const [comparisonData, setComparisonData] = useState<ComparisonData>({
    products: [],
    categories: [],
    specifications: []
  });
  const [loading, setLoading] = useState(true);
  const [showOnlyDifferences, setShowOnlyDifferences] = useState(false);

  useEffect(() => {
    fetchComparisonData();
  }, []);

  const fetchComparisonData = async () => {
    setLoading(true);
    try {
      const comparisonIds = localStorage.getItem('compareProducts');
      if (!comparisonIds) {
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://localhost:5000/api/products/compare?ids=${comparisonIds}`
      );

      if (response.ok) {
        const data = await response.json();
        setComparisonData(data);
      }
    } catch (error) {
      console.error('Error fetching comparison data:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromComparison = (productId: string) => {
    const updatedProducts = comparisonData.products.filter(p => p._id !== productId);
    const updatedIds = updatedProducts.map(p => p._id).join(',');
    
    setComparisonData(prev => ({
      ...prev,
      products: updatedProducts
    }));
    
    localStorage.setItem('compareProducts', updatedIds);
  };

  const clearComparison = () => {
    setComparisonData({
      products: [],
      categories: [],
      specifications: []
    });
    localStorage.removeItem('compareProducts');
  };

  const addToCart = async (productId: string) => {
    try {
      const response = await fetch('http://localhost:5000/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          productId,
          quantity: 1
        })
      });

      if (response.ok) {
        // Show success message
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const getComparisonValue = (product: Product, spec: string) => {
    if (spec === 'price') return `$${product.price.toFixed(2)}`;
    if (spec === 'rating') {
      return (
        <div className="flex items-center">
          <StarIcon className="h-4 w-4 text-yellow-400" />
          <span className="ml-1">{product.rating.toFixed(1)}</span>
          <span className="text-gray-500 text-sm ml-1">({product.reviews})</span>
        </div>
      );
    }
    if (spec === 'inStock') {
      return product.inStock ? (
        <span className="text-green-600 flex items-center">
          <CheckIcon className="h-4 w-4 mr-1" />
          In Stock
        </span>
      ) : (
        <span className="text-red-600 flex items-center">
          <MinusIcon className="h-4 w-4 mr-1" />
          Out of Stock
        </span>
      );
    }
    return product.specifications[spec] || '-';
  };

  const shouldShowRow = (spec: string) => {
    if (!showOnlyDifferences) return true;
    
    const values = comparisonData.products.map(p => getComparisonValue(p, spec));
    const uniqueValues = new Set(values.map(v => typeof v === 'string' ? v : JSON.stringify(v)));
    return uniqueValues.size > 1;
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="grid grid-cols-4 gap-4 p-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-4">
                <div className="h-40 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (comparisonData.products.length === 0) {
    return (
      <div className="text-center py-12">
        <ArrowsRightLeftIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-medium text-gray-900 mb-2">No products to compare</h2>
        <p className="text-gray-600 mb-6">
          Add products to comparison to see them side by side.
        </p>
        <Link
          to="/products"
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Comparison</h1>
          <p className="text-gray-600">
            Comparing {comparisonData.products.length} products
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={showOnlyDifferences}
              onChange={(e) => setShowOnlyDifferences(e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Show only differences</span>
          </label>
          
          <button
            onClick={clearComparison}
            className="text-red-600 hover:text-red-700 text-sm"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4 font-medium text-gray-900 w-1/4">
                  Product
                </th>
                {comparisonData.products.map((product) => (
                  <th key={product._id} className="p-4 text-center w-1/4">
                    <div className="relative">
                      <button
                        onClick={() => removeFromComparison(product._id)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <XMarkIcon className="h-4 w-4" />
                      </button>
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-32 h-32 object-cover rounded-lg mx-auto"
                      />
                      <Link
                        to={`/products/${product.slug}`}
                        className="block mt-2 font-medium text-gray-900 hover:text-blue-600 text-sm"
                      >
                        {product.name}
                      </Link>
                      <p className="text-gray-500 text-xs mt-1">{product.brand}</p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            
            <tbody>
              {/* Price */}
              {shouldShowRow('price') && (
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">Price</td>
                  {comparisonData.products.map((product) => (
                    <td key={product._id} className="p-4 text-center">
                      <div>
                        <span className="text-lg font-bold text-gray-900">
                          ${product.price.toFixed(2)}
                        </span>
                        {product.comparePrice && (
                          <div className="text-sm text-gray-500 line-through">
                            ${product.comparePrice.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
              )}

              {/* Rating */}
              {shouldShowRow('rating') && (
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">Rating</td>
                  {comparisonData.products.map((product) => (
                    <td key={product._id} className="p-4 text-center">
                      {getComparisonValue(product, 'rating')}
                    </td>
                  ))}
                </tr>
              )}

              {/* Stock Status */}
              {shouldShowRow('inStock') && (
                <tr className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-900">Availability</td>
                  {comparisonData.products.map((product) => (
                    <td key={product._id} className="p-4 text-center">
                      {getComparisonValue(product, 'inStock')}
                    </td>
                  ))}
                </tr>
              )}

              {/* Specifications */}
              {comparisonData.specifications.map((spec) => (
                shouldShowRow(spec) && (
                  <tr key={spec} className="border-b hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-900 capitalize">
                      {spec.replace(/_/g, ' ')}
                    </td>
                    {comparisonData.products.map((product) => (
                      <td key={product._id} className="p-4 text-center">
                        {getComparisonValue(product, spec)}
                      </td>
                    ))}
                  </tr>
                )
              ))}

              {/* Features */}
              <tr className="border-b hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-900">Key Features</td>
                {comparisonData.products.map((product) => (
                  <td key={product._id} className="p-4">
                    <ul className="text-sm text-gray-600 space-y-1">
                      {product.features.slice(0, 3).map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <CheckIcon className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
            
            <tfoot>
              <tr className="bg-gray-50">
                <td className="p-4"></td>
                {comparisonData.products.map((product) => (
                  <td key={product._id} className="p-4">
                    <div className="space-y-2">
                      <button
                        onClick={() => addToCart(product._id)}
                        disabled={!product.inStock}
                        className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Add to Cart
                      </button>
                      <Link
                        to={`/products/${product.slug}`}
                        className="block w-full text-center border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50"
                      >
                        View Details
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Add More Products */}
      <div className="text-center">
        <Link
          to="/products"
          className="inline-flex items-center space-x-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-md hover:bg-gray-200"
        >
          <ArrowsRightLeftIcon className="h-5 w-5" />
          <span>Add More Products</span>
        </Link>
      </div>
    </div>
  );
};

export default ProductComparison;
