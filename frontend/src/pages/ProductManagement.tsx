import React from 'react';
import ProductManager from '../components/ProductManager';
import ProductList from '../components/ProductList';

const ProductManagement: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Product Management</h1>
          <p className="text-gray-600">Add, edit, and manage your product inventory</p>
        </div>

        <div className="space-y-6">
          {/* Add Product Button */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Products</h2>
              <p className="text-sm text-gray-500 mt-1">Manage your product catalog</p>
            </div>
            <ProductManager />
          </div>

          {/* Product List */}
          <ProductList />
        </div>
      </div>
    </div>
  );
};

export default ProductManagement;
