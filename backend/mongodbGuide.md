# MongoDB Data Location Guide

## 🗄️ Database Connection Information

**Database Name:** `ecommerce`
**Connection String:** `mongodb://localhost:27017/ecommerce`

## 📊 Collections Available

### 1. `products` Collection
- **Documents:** 20 products
- **Sample Document Structure:**
```json
{
  "_id": "6990ad6760eb0cba4a761cff",
  "name": "Smart Watch Ultra",
  "slug": "smart-watch-ultra",
  "price": 299.99,
  "category": "6990ad6760eb0cba4a761cff",
  "status": "active",
  "featured": true,
  "rating": { "average": 4.2, "count": 89 }
}
```

### 2. `categories` Collection
- **Documents:** 12 categories (8 main + 4 subcategories)
- **Sample Document Structure:**
```json
{
  "_id": "6990ad6760eb0cba4a761cff",
  "name": "Electronics",
  "slug": "electronics",
  "icon": "📱",
  "isActive": true,
  "sortOrder": 1
}
```

### 3. `newsletter` Collection
- **Documents:** 0 (empty until users subscribe)
- **Sample Document Structure:**
```json
{
  "_id": "...",
  "email": "user@example.com",
  "isActive": true,
  "subscribedAt": "2026-02-14T...",
  "source": "homepage"
}
```

### 4. `users` Collection
- **Documents:** User accounts (created when users register)

### 5. `orders` Collection
- **Documents:** Customer orders (created when users purchase)

## 🔍 How to View Data

### Using MongoDB Compass:
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Select the `ecommerce` database
4. Browse collections: `products`, `categories`, `newsletter`, `users`, `orders`

### Using MongoDB Shell:
```bash
# Connect to MongoDB
mongosh mongodb://localhost:27017/ecommerce

# View all collections
show collections

# View products
db.products.find().pretty()

# View categories
db.categories.find().pretty()

# Count documents
db.products.countDocuments()
db.categories.countDocuments()
```

### Using VS Code MongoDB Extension:
1. Install MongoDB extension
2. Connect to: `mongodb://localhost:27017`
3. Browse `ecommerce` database

## 📈 Current Data Status

✅ **Products:** 20 active products across all categories
✅ **Categories:** 12 categories with proper hierarchy
✅ **Newsletter:** Ready to receive subscriptions
✅ **Database:** Fully populated and ready

## 🧪 Quick Verification

Run this command to verify data:
```bash
node verifyData.js
```

## 🎯 Next Steps

1. **Browse Products:** Check `products` collection for all 20 items
2. **View Categories:** Check `categories` collection for hierarchy
3. **Test Newsletter:** Subscribe via homepage to see data in `newsletter` collection
4. **Monitor Growth:** Watch collections grow as users interact with your app

## 🔧 Troubleshooting

If you don't see data:
1. Ensure MongoDB is running: `mongod`
2. Check connection string in `.env` file
3. Run seeding scripts again:
   ```bash
   node seedCategories.js
   node seedProducts.js
   ```

Your Buyverse data is now properly stored in MongoDB! 🎉
