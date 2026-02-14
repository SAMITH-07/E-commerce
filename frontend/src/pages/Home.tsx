import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBagIcon, 
  SparklesIcon, 
  TruckIcon, 
  ShieldCheckIcon,
  ArrowTrendingUpIcon,
  StarIcon,
  ArrowRightIcon,
  CreditCardIcon
} from '@heroicons/react/24/outline';
import axios from 'axios';

const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          axios.get('http://localhost:5000/api/products?featured=true&limit=8'),
          axios.get('http://localhost:5000/api/categories')
        ]);
        
        setFeaturedProducts(productsResponse.data?.data?.products || []);
        setCategories(categoriesResponse.data?.categories || []);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const featuredItems = featuredProducts || [];
  const categoryItems = categories || [];

  const handleNewsletterSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newsletterEmail.trim()) {
      setNewsletterMessage('Please enter your email address');
      setNewsletterStatus('error');
      return;
    }

    setNewsletterStatus('loading');
    setNewsletterMessage('');

    try {
      const response = await axios.post('http://localhost:5000/api/newsletter/subscribe', {
        email: newsletterEmail.trim(),
        source: 'homepage'
      });

      setNewsletterStatus('success');
      setNewsletterMessage('Successfully subscribed! Check your email for confirmation.');
      setNewsletterEmail('');
      
      // Reset success message after 5 seconds
      setTimeout(() => {
        setNewsletterStatus('idle');
        setNewsletterMessage('');
      }, 5000);

    } catch (error: any) {
      setNewsletterStatus('error');
      setNewsletterMessage(error.response?.data?.message || 'Failed to subscribe. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-float">
          <SparklesIcon className="h-12 w-12 text-primary-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-primary-800"></div>
        <div className="relative container section">
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-8 animate-float">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center shadow-glow mx-auto">
                <SparklesIcon className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white">
              Welcome to <span className="bg-clip-text bg-gradient-to-r from-accent-400 to-accent-300">Buyverse</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white/90 max-w-3xl mx-auto">
              Discover amazing products at unbeatable prices
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/products"
                className="btn btn-xl bg-accent-500 text-white hover:bg-accent-600 shadow-large hover:shadow-glow transform hover:-translate-y-1"
              >
                <ShoppingBagIcon className="h-6 w-6 mr-2" />
                Shop Now
              </Link>
              <Link
                to="/deals"
                className="btn btn-xl btn-outline border-white text-white hover:bg-white hover:text-primary-600"
              >
                <ArrowTrendingUpIcon className="h-6 w-6 mr-2" />
                View Deals
              </Link>
            </div>
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-accent-400 rounded-full opacity-20 blur-3xl animate-float"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-accent-500 rounded-full opacity-20 blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-white rounded-full opacity-10 blur-2xl animate-float" style={{ animationDelay: '2s' }}></div>
      </section>

      {/* Features Section */}
      <section className="section bg-gradient-to-br from-gray-50 to-white">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Why Choose Buyverse?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We offer the best shopping experience with amazing features
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card card-hover text-center p-8 bg-white border border-gray-100 shadow-soft hover:shadow-medium">
              <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-soft">
                <TruckIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Fast Delivery</h3>
              <p className="text-gray-600">Quick and reliable shipping to your doorstep</p>
            </div>
            
            <div className="card card-hover text-center p-8 bg-white border border-gray-100 shadow-soft hover:shadow-medium">
              <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-soft">
                <ShieldCheckIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Secure Payment</h3>
              <p className="text-gray-600">Safe and secure payment methods</p>
            </div>
            
            <div className="card card-hover text-center p-8 bg-white border border-gray-100 shadow-soft hover:shadow-medium">
              <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-soft">
                <StarIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-900">Quality Products</h3>
              <p className="text-gray-600">Curated selection of premium items</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section bg-gradient-to-br from-white via-gray-50 to-gray-100">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Shop by Category</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Browse our wide range of products
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categoryItems.slice(0, 8).map((category, index) => (
              <Link
                key={category._id}
                to={`/products?category=${category.slug}`}
                className="card card-hover group overflow-hidden bg-white border border-gray-100 shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all duration-300"
              >
                <div className="aspect-square bg-gradient-to-br from-primary-50 to-accent-50 flex items-center justify-center mb-4 group-hover:from-primary-100 group-hover:to-accent-100 transition-colors">
                  <div className="text-5xl group-hover:scale-110 transition-transform duration-300">{category.icon || '🛍️'}</div>
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors text-center">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1 text-center">
                  {category.productCount || 0} products
                </p>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/categories" className="btn btn-primary btn-lg shadow-soft hover:shadow-medium">
              View All Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="section bg-gradient-to-br from-white to-gray-50">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Featured Products</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Handpicked items just for you
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredItems.map((product) => (
              <div key={product._id} className="card card-hover group bg-white border border-gray-100 shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all duration-300">
                <Link to={`/products/${product.slug}`}>
                  <div className="aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden mb-4 group-hover:from-primary-50 group-hover:to-accent-50 transition-colors">
                    <img
                      src={product.images[0].url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2 mb-2 text-center">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between">
                    <div className="text-xl font-bold text-primary-600">
                      ${product.price?.toFixed(2) || '0.00'}
                    </div>
                    {product.rating && (
                      <div className="flex items-center text-sm text-gray-500">
                        <StarIcon className="h-4 w-4 text-yellow-400 mr-1" />
                        {product.rating.toFixed(1)}
                      </div>
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/products" className="btn btn-accent btn-lg shadow-soft hover:shadow-medium">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="section bg-gradient-to-r from-primary-600 to-primary-800">
        <div className="container text-center">
          <h2 className="text-4xl font-bold mb-4 text-white">Stay in the Loop</h2>
          <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
            Subscribe to our newsletter for exclusive deals and new product updates
          </p>
          
          {newsletterMessage && (
            <div className={`mb-6 p-4 rounded-lg max-w-md mx-auto ${
              newsletterStatus === 'success' 
                ? 'bg-success-100 text-success-800 border border-success-200' 
                : 'bg-error-100 text-error-800 border border-error-200'
            }`}>
              {newsletterMessage}
            </div>
          )}
          
          <form onSubmit={handleNewsletterSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white bg-white/90"
              disabled={newsletterStatus === 'loading'}
            />
            <button 
              type="submit"
              disabled={newsletterStatus === 'loading'}
              className="bg-accent-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-accent-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {newsletterStatus === 'loading' ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default Home;
