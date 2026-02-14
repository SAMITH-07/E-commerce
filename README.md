# E-Commerce Platform

A full-stack e-commerce application built with the MERN stack, featuring a modern UI inspired by platforms like Amazon and Flipkart.

## 🚀 Features

- **User Authentication**: Secure login/logout with JWT tokens
- **Product Management**: Browse, search, and filter products
- **Shopping Cart**: Add/remove items, quantity management
- **Order Processing**: Complete checkout flow with order tracking
- **Payment Integration**: Stripe payment processing
- **User Profiles**: Manage addresses and view order history
- **Admin Dashboard**: Product and order management
- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Search & Filtering**: Advanced product search and category filtering
- **Real-time Updates**: Cart updates and notifications

## 🛠 Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Stripe** for payment processing
- **Redis** for caching
- **Docker** for containerization

### Frontend
- **React.js** with TypeScript
- **TailwindCSS** for styling
- **React Query** for data fetching
- **React Router** for navigation
- **Heroicons** for icons
- **Axios** for API calls

## 📦 Project Structure

```
E-commerce/
├── backend/                 # Node.js/Express API
│   ├── controllers/        # Route controllers
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   └── Dockerfile
├── frontend/               # React.js application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context
│   │   ├── api/           # API utilities
│   │   └── types/         # TypeScript types
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml     # Multi-container setup
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- MongoDB
- Redis
- Docker & Docker Compose (optional)
- Stripe account (for payments)

### Option 1: Docker Compose (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd E-commerce
   ```

2. **Set up environment variables**
   ```bash
   # Backend
   cp backend/.env.example backend/.env
   # Edit backend/.env with your credentials
   
   # Frontend
   cp frontend/.env.example frontend/.env
   # Edit frontend/.env with your API URLs
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017
   - Redis: localhost:6379

### Option 2: Manual Setup

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start MongoDB and Redis** (or use cloud services)

5. **Start the server**
   ```bash
   npm run dev
   ```

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your API URL
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

## 🔧 Environment Variables

### Backend (.env)
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/ecommerce

# JWT
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here

# Redis
REDIS_URL=redis://localhost:6379

# CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Stripe Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Product Endpoints
- `GET /api/products` - Get all products (with filtering)
- `GET /api/products/:id` - Get single product
- `GET /api/products/featured` - Get featured products
- `GET /api/products/search` - Search products
- `GET /api/products/categories` - Get product categories

### Order Endpoints
- `POST /api/orders` - Create new order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders/:id/payment` - Process payment
- `PUT /api/orders/:id/cancel` - Cancel order

### Category Endpoints
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category
- `GET /api/categories/tree` - Get category tree

## 🧪 Development

### Running Tests
```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Code Quality
```bash
# Backend linting
cd backend
npm run lint

# Frontend linting
cd frontend
npm run lint
```

## 🚀 Deployment

### Production Deployment with Docker

1. **Build and deploy**
   ```bash
   docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
   ```

2. **Set up SSL/TLS** (recommended for production)

3. **Configure environment variables** for production

### Manual Deployment

1. **Backend Deployment**
   - Set up MongoDB and Redis
   - Configure production environment variables
   - Build and start the application
   - Set up reverse proxy (nginx)

2. **Frontend Deployment**
   - Build the React application
   - Serve with nginx or host on Vercel/Netlify

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you have any questions or need help, please:

1. Check the [documentation](docs/)
2. Search existing [issues](../../issues)
3. Create a new [issue](../../issues/new)

## 🙏 Acknowledgments

- [React](https://reactjs.org/) - The frontend framework
- [Express.js](https://expressjs.com/) - The backend framework
- [MongoDB](https://www.mongodb.com/) - The database
- [TailwindCSS](https://tailwindcss.com/) - The CSS framework
- [Stripe](https://stripe.com/) - Payment processing
