# E-Commerce Platform API Documentation v1.0

## Overview

Welcome to our E-Commerce Platform API documentation! This document enables developers to work with various API frameworks including Product Management, Order Fulfilment, Payment Processing, and User Management.

## Base URL
```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

All API requests require authentication using JWT tokens.

### Generate Access Token
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "seller@example.com",
  "password": "password123"
}
```

### Use Access Token
```http
Authorization: Bearer <your-jwt-token>
```

## API Categories

### 📦 Product Management APIs

#### Get All Products
```http
GET /api/products
```

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `category` (string): Filter by category
- `brand` (string): Filter by brand
- `minPrice` (number): Minimum price filter
- `maxPrice` (number): Maximum price filter
- `search` (string): Search query
- `sort` (string): Sort field (price, name, rating, createdAt)
- `order` (string): Sort order (asc, desc)

**Response:**
```json
{
  "products": [
    {
      "_id": "64a1b2c3d4e5f6789012345",
      "name": "Wireless Bluetooth Headphones",
      "sku": "WBH-001",
      "price": 89.99,
      "brand": "TechSound",
      "category": {
        "_id": "64a1b2c3d4e5f6789012346",
        "name": "Electronics",
        "slug": "electronics"
      },
      "inventory": {
        "quantity": 50,
        "trackQuantity": true
      },
      "rating": {
        "average": 4.5,
        "count": 128
      },
      "images": [
        {
          "url": "https://example.com/image.jpg",
          "alt": "Product Image",
          "isMain": true
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  },
  "filters": {
    "brands": ["TechSound", "EcoWear", "TechTime"]
  }
}
```

#### Get Single Product
```http
GET /api/products/:id
```

#### Create Product (Admin/Seller)
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Product",
  "sku": "NP-001",
  "price": 99.99,
  "category": "64a1b2c3d4e5f6789012346",
  "brand": "BrandName",
  "description": "Product description",
  "inventory": {
    "quantity": 100,
    "trackQuantity": true
  },
  "images": [
    {
      "url": "https://example.com/image.jpg",
      "alt": "Product Image",
      "isMain": true
    }
  ]
}
```

#### Update Product
```http
PUT /api/products/:id
Authorization: Bearer <token>
```

#### Delete Product
```http
DELETE /api/products/:id
Authorization: Bearer <token>
```

### 🛒 Order Management APIs

#### Get Orders
```http
GET /api/orders
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number): Page number
- `limit` (number): Items per page
- `status` (string): Order status (pending, processing, shipped, delivered, cancelled)
- `startDate` (string): Start date filter
- `endDate` (string): End date filter

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "product": "64a1b2c3d4e5f6789012345",
      "quantity": 2,
      "price": 89.99
    }
  ],
  "shippingAddress": {
    "firstName": "John",
    "lastName": "Doe",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "paymentMethod": "stripe"
}
```

#### Update Order Status
```http
PUT /api/orders/:orderId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "shipped",
  "trackingNumber": "1Z999AA10123456784"
}
```

### 💳 Payment APIs

#### Create Payment Intent
```http
POST /api/payments/create-intent
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 179.98,
  "currency": "usd"
}
```

#### Confirm Payment
```http
POST /api/payments/confirm
Authorization: Bearer <token>
Content-Type: application/json

{
  "paymentIntentId": "pi_1234567890",
  "paymentMethodId": "pm_1234567890"
}
```

### 👤 User Management APIs

#### User Registration
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```

#### User Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get User Profile
```http
GET /api/users/profile
Authorization: Bearer <token>
```

#### Update User Profile
```http
PUT /api/users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "phone": "+1234567890",
  "addresses": [
    {
      "type": "shipping",
      "firstName": "John",
      "lastName": "Doe",
      "address": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "USA"
    }
  ]
}
```

### 📊 Analytics APIs

#### Get Sales Analytics
```http
GET /api/analytics/sales
Authorization: Bearer <token>
```

#### Get Product Analytics
```http
GET /api/analytics/products
Authorization: Bearer <token>
```

#### Get Customer Analytics
```http
GET /api/analytics/customers
Authorization: Bearer <token>
```

## Response Codes

### Success Codes
- `200 OK`: Request successful
- `201 Created`: Resource created successfully
- `204 No Content`: Request successful, no content returned

### Error Codes
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error

### Error Response Format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  }
}
```

## Rate Limiting

API requests are limited to:
- **100 requests per 15 minutes** per IP address
- **1000 requests per hour** per authenticated user

## Best Practices

1. **Use HTTPS** for all API requests in production
2. **Validate input data** before sending requests
3. **Handle errors gracefully** with proper error messages
4. **Use pagination** for large datasets
5. **Cache responses** where appropriate
6. **Use exponential backoff** for retry logic
7. **Log API responses** for debugging
8. **Keep tokens secure** and refresh when needed

## SDK Integration

We provide SDKs for:
- **JavaScript/Node.js**
- **Python**
- **PHP**
- **Java**
- **Ruby**

### JavaScript SDK Example
```javascript
const ECommerceAPI = require('ecommerce-api-sdk');

const client = new ECommerceAPI({
  baseURL: 'http://localhost:5000/api',
  apiKey: 'your-api-key'
});

// Get products
const products = await client.products.list({
  page: 1,
  limit: 20,
  category: 'electronics'
});

// Create order
const order = await client.orders.create({
  items: [
    {
      product: '64a1b2c3d4e5f6789012345',
      quantity: 2
    }
  ],
  shippingAddress: {
    // address details
  }
});
```

## Support

For API support:
- **Email**: api-support@your-domain.com
- **Documentation**: https://docs.your-domain.com
- **Status Page**: https://status.your-domain.com
- **GitHub Issues**: https://github.com/your-org/ecommerce-api/issues

## Changelog

### v1.0.0 (Current)
- Initial API release
- Product management endpoints
- Order processing
- Payment integration
- User authentication

### Upcoming Features
- Webhook support
- Advanced analytics
- Multi-currency support
- Inventory management
- Seller dashboard APIs
