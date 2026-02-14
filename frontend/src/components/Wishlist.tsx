import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  HeartIcon, 
  ShoppingCartIcon,
  XMarkIcon,
  ShareIcon,
  BellIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

interface WishlistItem {
  _id: string;
  product: {
    _id: string;
    name: string;
    slug: string;
    price: number;
    comparePrice?: number;
    image: string;
    inStock: boolean;
  };
  addedAt: string;
}

const Wishlist: React.FC = () => {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/wishlist', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setWishlist(data.wishlist || []);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromWishlist = async (productId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/wishlist/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setWishlist(prev => prev.filter(item => item.product._id !== productId));
        toast.success('Item removed from wishlist');
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      toast.error('Failed to remove item');
    }
  };

  const addToCart = async (productId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/cart/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          productId,
          quantity: 1
        })
      });

      if (response.ok) {
        toast.success('Added to cart');
        // Optionally remove from wishlist
        // removeFromWishlist(productId);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    }
  };

  const toggleItemSelection = (productId: string) => {
    setSelectedItems(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const selectAll = () => {
    if (selectedItems.length === wishlist.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(wishlist.map(item => item.product._id));
    }
  };

  const shareWishlist = async () => {
    if (selectedItems.length === 0) {
      toast.error('Please select items to share');
      return;
    }

    try {
      const shareUrl = `${window.location.origin}/wishlist/shared/${selectedItems.join(',')}`;
      
      if (navigator.share) {
        await navigator.share({
          title: 'My Wishlist',
          text: 'Check out my wishlist!',
          url: shareUrl
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success('Wishlist link copied to clipboard');
      }
      
      setShowShareModal(false);
    } catch (error) {
      console.error('Error sharing wishlist:', error);
    }
  };

  const setPriceAlert = async (productId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/wishlist/${productId}/price-alert`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        toast.success('Price alert set');
      }
    } catch (error) {
      console.error('Error setting price alert:', error);
      toast.error('Failed to set price alert');
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-lg shadow p-4">
              <div className="h-40 bg-gray-200 rounded mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
          <p className="text-gray-600">
            {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} in your wishlist
          </p>
        </div>
        
        {wishlist.length > 0 && (
          <div className="flex items-center space-x-3">
            <button
              onClick={selectAll}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              {selectedItems.length === wishlist.length ? 'Deselect All' : 'Select All'}
            </button>
            <button
              onClick={() => setShowShareModal(true)}
              disabled={selectedItems.length === 0}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShareIcon className="h-4 w-4" />
              <span>Share</span>
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {wishlist.length === 0 ? (
        <div className="text-center py-12">
          <HeartSolidIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-900 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-600 mb-6">
            Save items you love for later by clicking the heart icon on any product.
          </p>
          <Link
            to="/products"
            className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow ${
                selectedItems.includes(item.product._id) ? 'ring-2 ring-blue-500' : ''
              }`}
            >
              <div className="p-4">
                {/* Checkbox for selection */}
                <div className="flex justify-between items-start mb-3">
                  <input
                    type="checkbox"
                    checked={selectedItems.includes(item.product._id)}
                    onChange={() => toggleItemSelection(item.product._id)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <button
                    onClick={() => removeFromWishlist(item.product._id)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>

                {/* Product Image */}
                <div className="relative">
                  <Link to={`/products/${item.product.slug}`}>
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-48 object-cover rounded-md"
                    />
                  </Link>
                  {!item.product.inStock && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-md">
                      <span className="text-white font-medium">Out of Stock</span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="mt-4">
                  <Link
                    to={`/products/${item.product.slug}`}
                    className="text-lg font-medium text-gray-900 hover:text-blue-600 line-clamp-2"
                  >
                    {item.product.name}
                  </Link>
                  
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="text-xl font-bold text-gray-900">
                      ${item.product.price.toFixed(2)}
                    </span>
                    {item.product.comparePrice && (
                      <span className="text-sm text-gray-500 line-through">
                        ${item.product.comparePrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-4 space-y-2">
                    <button
                      onClick={() => addToCart(item.product._id)}
                      disabled={!item.product.inStock}
                      className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCartIcon className="h-4 w-4" />
                      <span>Add to Cart</span>
                    </button>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setPriceAlert(item.product._id)}
                        className="flex-1 flex items-center justify-center space-x-1 border border-gray-300 px-3 py-2 rounded-md hover:bg-gray-50"
                      >
                        <BellIcon className="h-4 w-4" />
                        <span className="text-sm">Price Alert</span>
                      </button>
                      
                      <button
                        onClick={() => removeFromWishlist(item.product._id)}
                        className="flex items-center justify-center space-x-1 border border-gray-300 px-3 py-2 rounded-md hover:bg-gray-50"
                      >
                        <XMarkIcon className="h-4 w-4" />
                        <span className="text-sm">Remove</span>
                      </button>
                    </div>
                  </div>

                  {/* Added Date */}
                  <p className="mt-2 text-xs text-gray-500">
                    Added {new Date(item.addedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setShowShareModal(false)} />
            <div className="relative bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Share Wishlist</h3>
              <p className="text-gray-600 mb-6">
                Share your wishlist with friends and family!
              </p>
              
              <div className="space-y-3">
                <button
                  onClick={shareWishlist}
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Share Selected Items ({selectedItems.length})
                </button>
                
                <button
                  onClick={() => setShowShareModal(false)}
                  className="w-full border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
