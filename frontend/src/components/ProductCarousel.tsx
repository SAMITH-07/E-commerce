import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ChevronLeftIcon, 
  ChevronRightIcon,
  StarIcon,
  HeartIcon,
  ShoppingCartIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  image: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  badge?: string;
}

interface ProductCarouselProps {
  title: string;
  products: Product[];
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showAddToCart?: boolean;
  showWishlist?: boolean;
  showQuickView?: boolean;
  itemsPerView?: number;
}

const ProductCarousel: React.FC<ProductCarouselProps> = ({
  title,
  products,
  autoPlay = false,
  autoPlayInterval = 5000,
  showAddToCart = true,
  showWishlist = true,
  showQuickView = true,
  itemsPerView = 4
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [wishlistItems, setWishlistItems] = useState<Set<string>>(new Set());
  const carouselRef = useRef<HTMLDivElement>(null);

  const totalSlides = Math.ceil(products.length / itemsPerView);

  useEffect(() => {
    if (isPlaying && autoPlay) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % totalSlides);
      }, autoPlayInterval);

      return () => clearInterval(interval);
    }
  }, [isPlaying, autoPlay, autoPlayInterval, totalSlides]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const toggleWishlist = (productId: string) => {
    setWishlistItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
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
        // Show success notification
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  const renderStars = (rating: number, reviewCount: number) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            className={`h-4 w-4 ${
              star <= rating ? 'text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">({reviewCount})</span>
      </div>
    );
  };

  const getVisibleProducts = () => {
    const start = currentIndex * itemsPerView;
    const end = start + itemsPerView;
    return products.slice(start, end);
  };

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
        
        <div className="flex items-center space-x-2">
          {/* Auto-play toggle */}
          {autoPlay && (
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 text-gray-500 hover:text-gray-700"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
          )}
          
          {/* Navigation */}
          <button
            onClick={goToPrevious}
            className="p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-shadow"
            disabled={totalSlides <= 1}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            onClick={goToNext}
            className="p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-shadow"
            disabled={totalSlides <= 1}
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Carousel Container */}
      <div className="relative overflow-hidden">
        <div
          ref={carouselRef}
          className="flex transition-transform duration-300 ease-in-out"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`
          }}
        >
          {Array.from({ length: totalSlides }).map((_, slideIndex) => (
            <div
              key={slideIndex}
              className="w-full flex-shrink-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-1"
            >
              {getVisibleProducts().map((product, productIndex) => {
                const globalIndex = slideIndex * itemsPerView + productIndex;
                if (globalIndex >= products.length) return null;
                
                const actualProduct = products[globalIndex];
                const isInWishlist = wishlistItems.has(actualProduct._id);
                
                return (
                  <div
                    key={actualProduct._id}
                    className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow group"
                  >
                    {/* Product Image */}
                    <div className="relative">
                      <Link to={`/products/${actualProduct.slug}`}>
                        <img
                          src={actualProduct.image}
                          alt={actualProduct.name}
                          className="w-full h-48 object-cover rounded-t-lg"
                        />
                      </Link>
                      
                      {/* Badge */}
                      {actualProduct.badge && (
                        <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                          {actualProduct.badge}
                        </span>
                      )}
                      
                      {/* Out of Stock Overlay */}
                      {!actualProduct.inStock && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-t-lg">
                          <span className="text-white font-medium">Out of Stock</span>
                        </div>
                      )}
                      
                      {/* Action Buttons */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity space-y-2">
                        {showWishlist && (
                          <button
                            onClick={() => toggleWishlist(actualProduct._id)}
                            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg"
                          >
                            {isInWishlist ? (
                              <HeartSolidIcon className="h-4 w-4 text-red-500" />
                            ) : (
                              <HeartIcon className="h-4 w-4 text-gray-600" />
                            )}
                          </button>
                        )}
                        
                        {showQuickView && (
                          <button
                            className="p-2 bg-white rounded-full shadow-md hover:shadow-lg"
                            title="Quick view"
                          >
                            <EyeIcon className="h-4 w-4 text-gray-600" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <Link
                        to={`/products/${actualProduct.slug}`}
                        className="block"
                      >
                        <h3 className="font-medium text-gray-900 hover:text-blue-600 line-clamp-2 mb-2">
                          {actualProduct.name}
                        </h3>
                      </Link>
                      
                      {/* Rating */}
                      <div className="mb-2">
                        {renderStars(actualProduct.rating, actualProduct.reviews)}
                      </div>
                      
                      {/* Price */}
                      <div className="flex items-center space-x-2 mb-3">
                        <span className="text-lg font-bold text-gray-900">
                          ${actualProduct.price.toFixed(2)}
                        </span>
                        {actualProduct.comparePrice && (
                          <span className="text-sm text-gray-500 line-through">
                            ${actualProduct.comparePrice.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {/* Add to Cart Button */}
                      {showAddToCart && (
                        <button
                          onClick={() => addToCart(actualProduct._id)}
                          disabled={!actualProduct.inStock}
                          className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                        >
                          <ShoppingCartIcon className="h-4 w-4" />
                          <span>Add to Cart</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Dots Indicator */}
      {totalSlides > 1 && (
        <div className="flex justify-center space-x-2 mt-4">
          {Array.from({ length: totalSlides }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentIndex
                  ? 'bg-blue-600'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductCarousel;
