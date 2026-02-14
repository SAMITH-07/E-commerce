// Simple API test script for product creation
// You can run this in the browser console to test the API

const testProductCreation = async () => {
  const testProduct = {
    name: "Test Product",
    description: "This is a test product created via API",
    price: 29.99,
    comparePrice: 39.99,
    sku: "TEST-001",
    category: "Electronics",
    subcategory: "Accessories",
    brand: "TestBrand",
    images: [
      "https://via.placeholder.com/300x300?text=Test+Product+1",
      "https://via.placeholder.com/300x300?text=Test+Product+2"
    ],
    tags: ["test", "sample", "demo"],
    inventory: 100,
    status: "active",
    featured: false
  };

  try {
    // Get token from localStorage (make sure you're logged in as admin)
    const token = localStorage.getItem('token');
    
    if (!token) {
      console.error('No authentication token found. Please login as admin first.');
      return;
    }

    console.log('Creating test product...', testProduct);
    
    const response = await fetch('http://localhost:5000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(testProduct)
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Product created successfully!', result);
    } else {
      console.error('❌ Failed to create product:', result);
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

// Test function to fetch products
const testFetchProducts = async () => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://localhost:5000/api/products', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Products fetched successfully!');
      console.log('Total products:', result.data?.products?.length || 0);
      console.log('First product:', result.data?.products?.[0]);
    } else {
      console.error('❌ Failed to fetch products:', result);
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

// Export for use in browser console
window.testProductCreation = testProductCreation;
window.testFetchProducts = testFetchProducts;

console.log('🚀 API test functions loaded!');
console.log('Usage:');
console.log('  testProductCreation() - Create a test product');
console.log('  testFetchProducts() - Fetch all products');
console.log('Make sure you are logged in as admin before running these tests.');
