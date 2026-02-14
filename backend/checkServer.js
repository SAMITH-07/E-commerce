// Check what routes are actually loaded in the server
const http = require('http');

const checkServer = () => {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    console.log(`🔍 Testing: ${options.method} ${options.path}`);
    console.log(`📊 Status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const jsonData = JSON.parse(data);
        console.log('📄 Response:', jsonData);
        console.log('✅ Server is responding');
        
        // Now test a known working route
        testProductsRoute();
      } catch (e) {
        console.log('📄 Response:', data);
      }
    });
  });

  req.on('error', (err) => {
    console.error('❌ Request error:', err.message);
  });

  req.end();
};

const testProductsRoute = () => {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/products',
    method: 'GET'
  };

  const req = http.request(options, (res) => {
    console.log(`\n🔍 Testing: ${options.method} ${options.path}`);
    console.log(`📊 Status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const jsonData = JSON.parse(data);
        console.log('📄 Products route working:', !!jsonData.data);
        console.log('📦 Products count:', jsonData.data?.products?.length || 0);
        
        // Test newsletter route again
        testNewsletterRoute();
      } catch (e) {
        console.log('📄 Response:', data);
      }
    });
  });

  req.on('error', (err) => {
    console.error('❌ Products route error:', err.message);
    testNewsletterRoute();
  });

  req.end();
};

const testNewsletterRoute = () => {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/newsletter/subscribe',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const postData = JSON.stringify({
    email: 'test@example.com',
    source: 'test'
  });

  options.headers['Content-Length'] = Buffer.byteLength(postData);

  const req = http.request(options, (res) => {
    console.log(`\n🔍 Testing: ${options.method} ${options.path}`);
    console.log(`📊 Status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const jsonData = JSON.parse(data);
        console.log('📄 Newsletter route response:', jsonData);
        
        if (res.statusCode === 404) {
          console.log('❌ Newsletter route not found - server needs restart');
          console.log('🔄 Please restart the backend server to load newsletter routes');
        } else {
          console.log('✅ Newsletter route is working!');
        }
      } catch (e) {
        console.log('📄 Response:', data);
      }
    });
  });

  req.on('error', (err) => {
    console.error('❌ Newsletter route error:', err.message);
  });

  req.write(postData);
  req.end();
};

console.log('🧪 Checking server status and routes...');
checkServer();
