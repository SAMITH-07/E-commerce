const express = require('express');
const app = express();

// Test if newsletter routes are loaded
app.use(express.json());

// Import newsletter routes
try {
  const newsletterRoutes = require('./routes/newsletter');
  console.log('✅ Newsletter routes loaded successfully');
  
  // Test the routes
  app.use('/api/newsletter', newsletterRoutes);
  
  const PORT = 5001;
  app.listen(PORT, () => {
    console.log(`🧪 Test server running on port ${PORT}`);
    console.log('📡 Try: http://localhost:5001/api/newsletter/subscribe');
  });
  
} catch (error) {
  console.error('❌ Error loading newsletter routes:', error);
}
