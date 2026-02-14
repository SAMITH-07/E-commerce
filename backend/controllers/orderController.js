const Order = require('../models/Order');
const Product = require('../models/Product');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create order
const createOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      notes
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    // Validate products and calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product || product.status !== 'active') {
        return res.status(400).json({ 
          message: `Product ${item.product} not available` 
        });
      }

      // Check inventory
      if (product.inventory.trackQuantity && 
          product.inventory.quantity < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for ${product.name}` 
        });
      }

      const itemPrice = product.price;
      const itemTotal = itemPrice * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        variant: item.variant || null,
        quantity: item.quantity,
        price: itemPrice,
        total: itemTotal
      });
    }

    // Calculate tax and shipping (simplified for demo)
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 100 ? 0 : 10; // Free shipping over $100
    const discount = 0; // No discount for now
    const total = subtotal + tax + shipping - discount;

    // Create order
    const order = new Order({
      user: req.user._id,
      items: orderItems,
      subtotal,
      tax,
      shipping,
      discount,
      total,
      currency: 'USD',
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      notes
    });

    await order.save();

    // Update product inventory
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { 
          'inventory.quantity': -item.quantity,
          'salesCount': item.quantity
        }
      });
    }

    // Populate product details for response
    await order.populate([
      { path: 'items.product', select: 'name sku images' },
      { path: 'user', select: 'firstName lastName email' }
    ]);

    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error creating order' });
  }
};

// Get user orders
const getUserOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = { user: req.user._id };
    if (status) {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const orders = await Order.find(query)
      .populate('items.product', 'name sku images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get user orders error:', error);
    res.status(500).json({ message: 'Server error fetching orders' });
  }
};

// Get single order
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findOne({
      _id: id,
      user: req.user._id
    })
    .populate('items.product', 'name sku images')
    .populate('statusHistory.updatedBy', 'firstName lastName');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Server error fetching order' });
  }
};

// Process payment with Stripe
const processPayment = async (req, res) => {
  try {
    const { orderId, paymentMethodId } = req.body;

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      paymentStatus: 'pending'
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found or payment already processed' });
    }

    // Create Stripe payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.total * 100), // Convert to cents
      currency: 'usd',
      payment_method: paymentMethodId,
      confirm: true,
      metadata: {
        orderId: order._id.toString(),
        userId: req.user._id.toString()
      }
    });

    if (paymentIntent.status === 'succeeded') {
      // Update order payment status
      order.paymentStatus = 'paid';
      order.paymentId = paymentIntent.id;
      order.status = 'confirmed';
      
      // Add status history
      order.statusHistory.push({
        status: 'confirmed',
        timestamp: new Date(),
        note: 'Payment processed successfully',
        updatedBy: req.user._id
      });

      await order.save();

      res.json({
        message: 'Payment processed successfully',
        order,
        paymentIntent
      });
    } else {
      res.status(400).json({
        message: 'Payment processing failed',
        status: paymentIntent.status
      });
    }
  } catch (error) {
    console.error('Process payment error:', error);
    
    if (error.type === 'StripeCardError') {
      return res.status(400).json({ 
        message: 'Payment failed: ' + error.message 
      });
    }
    
    res.status(500).json({ message: 'Server error processing payment' });
  }
};

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await Order.findOne({
      _id: id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if order can be cancelled
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ 
        message: 'Order cannot be cancelled at this stage' 
      });
    }

    // Update order status
    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      timestamp: new Date(),
      note: reason || 'Order cancelled by customer',
      updatedBy: req.user._id
    });

    // Restore inventory
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { 
          'inventory.quantity': item.quantity,
          'salesCount': -item.quantity
        }
      });
    }

    // Process refund if payment was made
    if (order.paymentStatus === 'paid' && order.paymentId) {
      try {
        const refund = await stripe.refunds.create({
          payment_intent: order.paymentId
        });
        
        order.paymentStatus = 'refunded';
        order.statusHistory.push({
          status: 'refunded',
          timestamp: new Date(),
          note: 'Payment refunded',
          updatedBy: req.user._id
        });
      } catch (refundError) {
        console.error('Refund error:', refundError);
        // Still cancel order even if refund fails
      }
    }

    await order.save();

    res.json({
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ message: 'Server error cancelling order' });
  }
};

// Admin only: Get all orders
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, paymentStatus, search } = req.query;
    
    const query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }
    
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'shippingAddress.email': { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const orders = await Order.find(query)
      .populate('user', 'firstName lastName email')
      .populate('items.product', 'name sku')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Order.countDocuments(query);
    
    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Server error fetching orders' });
  }
};

// Admin only: Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, tracking } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update status
    order.status = status;
    
    // Add tracking info if provided
    if (tracking) {
      order.tracking = tracking;
    }
    
    // Add to status history
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      note: note || `Status updated to ${status}`,
      updatedBy: req.user._id
    });

    await order.save();

    res.json({
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error updating order status' });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrder,
  processPayment,
  cancelOrder,
  getAllOrders,
  updateOrderStatus
};
