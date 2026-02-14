import React from 'react';
import { Link } from 'react-router-dom';
import { HomeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h1 className="text-9xl font-bold text-gray-900">404</h1>
          <h2 className="mt-4 text-3xl font-bold text-gray-900">Page not found</h2>
          <p className="mt-2 text-lg text-gray-600">
            Sorry, we couldn't find the page you're looking for.
          </p>
        </div>
        
        <div className="mt-8 space-y-4">
          <Link
            to="/"
            className="w-full flex items-center justify-center bg-primary-600 text-white px-4 py-3 rounded-md font-medium hover:bg-primary-700 transition-colors"
          >
            <HomeIcon className="h-5 w-5 mr-2" />
            Go back home
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="w-full flex items-center justify-center bg-gray-200 text-gray-900 px-4 py-3 rounded-md font-medium hover:bg-gray-300 transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Go back
          </button>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Or you can{' '}
            <Link to="/products" className="text-primary-600 hover:text-primary-700 font-medium">
              browse our products
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
