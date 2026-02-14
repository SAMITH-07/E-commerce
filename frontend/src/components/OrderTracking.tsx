import React, { useState, useEffect } from 'react';
import { 
  TruckIcon, 
  CheckCircleIcon,
  ClockIcon,
  CubeIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

interface TrackingEvent {
  id: string;
  status: string;
  title: string;
  description: string;
  timestamp: string;
  location?: string;
  completed: boolean;
}

interface OrderDetails {
  _id: string;
  orderNumber: string;
  status: string;
  estimatedDelivery: string;
  trackingNumber: string;
  carrier: string;
  currentLocation: string;
  items: Array<{
    name: string;
    quantity: number;
    image: string;
    price: number;
  }>;
  shippingAddress: {
    name: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  trackingEvents: TrackingEvent[];
}

const OrderTracking: React.FC = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim()) {
      setError('Please enter an order number');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/track/${orderNumber}?email=${encodeURIComponent(email)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setOrderDetails(data);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Order not found');
      }
    } catch (error) {
      console.error('Error tracking order:', error);
      setError('Failed to track order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'order placed':
      case 'pending':
        return <ClockIcon className="h-6 w-6 text-gray-400" />;
      case 'processing':
        return <CubeIcon className="h-6 w-6 text-blue-500" />;
      case 'shipped':
        return <TruckIcon className="h-6 w-6 text-blue-600" />;
      case 'out for delivery':
        return <TruckIcon className="h-6 w-6 text-orange-500" />;
      case 'delivered':
        return <CheckCircleIcon className="h-6 w-6 text-green-500" />;
      default:
        return <CubeIcon className="h-6 w-6 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'text-green-600 bg-green-50';
      case 'out for delivery':
        return 'text-orange-600 bg-orange-50';
      case 'shipped':
        return 'text-blue-600 bg-blue-50';
      case 'processing':
        return 'text-blue-500 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Tracking</h1>
        <p className="text-gray-600">
          Track your order status and delivery information
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <form onSubmit={handleTrackOrder} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="orderNumber" className="block text-sm font-medium text-gray-700 mb-2">
                Order Number *
              </label>
              <input
                type="text"
                id="orderNumber"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your order number (e.g., ORD-12345)"
                required
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your email address"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full md:w-auto bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Tracking...' : 'Track Order'}
          </button>
        </form>
      </div>

      {/* Order Details */}
      {orderDetails && (
        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Order #{orderDetails.orderNumber}
                </h2>
                <div className="flex items-center space-x-2 mt-1">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(orderDetails.status)}`}>
                    {orderDetails.status.replace('_', ' ').toUpperCase()}
                  </span>
                  {orderDetails.trackingNumber && (
                    <span className="text-sm text-gray-600">
                      Tracking: {orderDetails.trackingNumber}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="text-right mt-4 md:mt-0">
                <p className="text-sm text-gray-600">Estimated Delivery</p>
                <p className="text-lg font-medium text-gray-900">
                  {formatDate(orderDetails.estimatedDelivery)}
                </p>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="border-t pt-4">
              <h3 className="font-medium text-gray-900 mb-3">Shipping Address</h3>
              <div className="flex items-start space-x-3">
                <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="font-medium">{orderDetails.shippingAddress.name}</p>
                  <p className="text-gray-600">
                    {orderDetails.shippingAddress.street}<br />
                    {orderDetails.shippingAddress.city}, {orderDetails.shippingAddress.state} {orderDetails.shippingAddress.zipCode}<br />
                    {orderDetails.shippingAddress.country}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tracking Timeline */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Tracking Timeline</h3>
            
            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-6 top-8 bottom-0 w-0.5 bg-gray-200"></div>
              
              <div className="space-y-6">
                {orderDetails.trackingEvents.map((event, index) => (
                  <div key={event.id} className="relative flex items-start space-x-4">
                    {/* Status Icon */}
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                      event.completed ? 'bg-blue-600' : 'bg-gray-200'
                    }`}>
                      {getStatusIcon(event.status)}
                    </div>
                    
                    {/* Event Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-base font-medium text-gray-900">
                          {event.title}
                        </h4>
                        <span className="text-sm text-gray-500">
                          {formatDate(event.timestamp)}
                        </span>
                      </div>
                      <p className="text-gray-600 mt-1">{event.description}</p>
                      {event.location && (
                        <p className="text-sm text-gray-500 mt-1 flex items-center">
                          <MapPinIcon className="h-4 w-4 mr-1" />
                          {event.location}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h3>
            <div className="space-y-4">
              {orderDetails.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-4 pb-4 border-b last:border-b-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">
                      ${item.price.toFixed(2)} each
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Support */}
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Need Help?</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <a
                href="tel:1-800-SUPPORT"
                className="flex items-center space-x-2 text-blue-700 hover:text-blue-800"
              >
                <PhoneIcon className="h-5 w-5" />
                <span>1-800-SUPPORT</span>
              </a>
              <a
                href="mailto:support@buyverse.com"
                className="flex items-center space-x-2 text-blue-700 hover:text-blue-800"
              >
                <EnvelopeIcon className="h-5 w-5" />
                <span>support@buyverse.com</span>
              </a>
              <a
                href="/help"
                className="flex items-center space-x-2 text-blue-700 hover:text-blue-800"
              >
                <DocumentTextIcon className="h-5 w-5" />
                <span>Help Center</span>
              </a>
              <a
                href="/returns"
                className="flex items-center space-x-2 text-blue-700 hover:text-blue-800"
              >
                <CubeIcon className="h-5 w-5" />
                <span>Returns & Exchanges</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {searched && !orderDetails && !error && (
        <div className="text-center py-12">
          <CubeIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-medium text-gray-900 mb-2">Order Not Found</h2>
          <p className="text-gray-600 mb-6">
            We couldn't find an order with that number. Please check the order number and try again.
          </p>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
