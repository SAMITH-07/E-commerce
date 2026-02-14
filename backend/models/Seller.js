const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema({
  businessName: {
    type: String,
    required: true,
    trim: true
  },
  businessType: {
    type: String,
    enum: ['individual', 'company', 'partnership'],
    required: true
  },
  contactPerson: {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true }
  },
  businessAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true }
  },
  legalInfo: {
    gstin: String,
    pan: String,
    tan: String,
    cin: String
  },
  bankDetails: {
    accountNumber: String,
    ifsc: String,
    bankName: String,
    accountHolderName: String
  },
  verification: {
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ['pending', 'in_progress', 'verified', 'rejected'],
      default: 'pending'
    },
    documents: [{
      type: String,
      url: String,
      uploadedAt: { type: Date, default: Date.now }
    }]
  },
  performance: {
    totalSales: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    fulfillmentRate: { type: Number, default: 0 }
  },
  settings: {
    autoAcceptOrders: { type: Boolean, default: true },
    shippingEnabled: { type: Boolean, default: true },
    returnPolicy: {
      enabled: { type: Boolean, default: true },
      days: { type: Number, default: 7 }
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Seller', sellerSchema);
