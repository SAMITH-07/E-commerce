import React, { useState, useEffect } from 'react';
import { 
  TagIcon, 
  CheckCircleIcon,
  XMarkIcon,
  GiftIcon,
  ChartBarIcon,
  CalendarIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

interface Coupon {
  _id: string;
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping';
  value: number;
  minimumAmount?: number;
  maximumDiscount?: number;
  applicableProducts?: string[];
  applicableCategories?: string[];
  usageLimit?: number;
  usageCount: number;
  expiresAt: string;
  isActive: boolean;
  description: string;
}

interface CouponSystemProps {
  onApplyCoupon?: (coupon: Coupon) => void;
  appliedCoupon?: Coupon | null;
  onRemoveCoupon?: () => void;
  cartTotal?: number;
}

const CouponSystem: React.FC<CouponSystemProps> = ({
  onApplyCoupon,
  appliedCoupon,
  onRemoveCoupon,
  cartTotal = 0
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCouponList, setShowCouponList] = useState(false);

  useEffect(() => {
    fetchAvailableCoupons();
  }, []);

  const fetchAvailableCoupons = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/coupons/available', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableCoupons(data.coupons || []);
      }
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  const validateCoupon = async (code: string) => {
    if (!code.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          code: code.trim(),
          cartTotal
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Coupon applied successfully!');
        if (onApplyCoupon) {
          onApplyCoupon(data.coupon);
        }
        setCouponCode('');
      } else {
        toast.error(data.message || 'Invalid coupon code');
      }
    } catch (error) {
      console.error('Error validating coupon:', error);
      toast.error('Failed to validate coupon');
    } finally {
      setLoading(false);
    }
  };

  const applyCoupon = (coupon: Coupon) => {
    if (onApplyCoupon) {
      onApplyCoupon(coupon);
      setCouponCode(coupon.code);
      setShowCouponList(false);
      toast.success('Coupon applied successfully!');
    }
  };

  const removeCoupon = () => {
    if (onRemoveCoupon) {
      onRemoveCoupon();
      setCouponCode('');
      toast.success('Coupon removed');
    }
  };

  const isCouponApplicable = (coupon: Coupon): boolean => {
    if (coupon.minimumAmount && cartTotal < coupon.minimumAmount) {
      return false;
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return false;
    }
    if (!coupon.isActive) {
      return false;
    }
    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return false;
    }
    return true;
  };

  const calculateSavings = (coupon: Coupon): number => {
    if (!isCouponApplicable(coupon)) return 0;

    switch (coupon.type) {
      case 'percentage':
        const percentageDiscount = (cartTotal * coupon.value) / 100;
        return coupon.maximumDiscount 
          ? Math.min(percentageDiscount, coupon.maximumDiscount)
          : percentageDiscount;
      case 'fixed':
        return Math.min(coupon.value, cartTotal);
      case 'free_shipping':
        return 0; // Shipping savings would be calculated separately
      default:
        return 0;
    }
  };

  const getCouponIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <ChartBarIcon className="h-5 w-5" />;
      case 'fixed':
        return <TagIcon className="h-5 w-5" />;
      case 'free_shipping':
        return <GiftIcon className="h-5 w-5" />;
      default:
        return <TagIcon className="h-5 w-5" />;
    }
  };

  const formatCouponValue = (coupon: Coupon): string => {
    switch (coupon.type) {
      case 'percentage':
        return `${coupon.value}% OFF`;
      case 'fixed':
        return `$${coupon.value} OFF`;
      case 'free_shipping':
        return 'FREE SHIPPING';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Applied Coupon */}
      {appliedCoupon && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-green-600">
                {getCouponIcon(appliedCoupon.type)}
              </div>
              <div>
                <p className="font-medium text-green-900">
                  {appliedCoupon.code.toUpperCase()}
                </p>
                <p className="text-sm text-green-700">
                  {formatCouponValue(appliedCoupon)} applied
                </p>
              </div>
            </div>
            <button
              onClick={removeCoupon}
              className="text-green-600 hover:text-green-700"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Coupon Input */}
      <div className="bg-white border rounded-lg p-4">
        <div className="flex space-x-3">
          <div className="flex-1">
            <div className="relative">
              <TagIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter coupon code"
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                disabled={!!appliedCoupon}
              />
            </div>
          </div>
          <button
            onClick={() => validateCoupon(couponCode)}
            disabled={loading || !!appliedCoupon || !couponCode.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Applying...' : 'Apply'}
          </button>
        </div>
      </div>

      {/* Available Coupons */}
      <div>
        <button
          onClick={() => setShowCouponList(!showCouponList)}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
        >
          <GiftIcon className="h-5 w-5" />
          <span>Available Coupons ({availableCoupons.length})</span>
        </button>

        {showCouponList && (
          <div className="mt-4 space-y-3">
            {availableCoupons.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <TagIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p>No available coupons at the moment.</p>
                <p className="text-sm">Check back later for new offers!</p>
              </div>
            ) : (
              availableCoupons.map((coupon) => {
                const applicable = isCouponApplicable(coupon);
                const savings = calculateSavings(coupon);
                
                return (
                  <div
                    key={coupon._id}
                    className={`border rounded-lg p-4 ${
                      applicable ? 'border-gray-200 bg-white' : 'border-gray-200 bg-gray-50 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        <div className={`p-2 rounded-full ${
                          applicable ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-400'
                        }`}>
                          {getCouponIcon(coupon.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-gray-900">
                              {coupon.code.toUpperCase()}
                            </h4>
                            <span className={`px-2 py-1 text-xs rounded-full ${
                              applicable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {applicable ? 'Applicable' : 'Not Applicable'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {formatCouponValue(coupon)}
                          </p>
                          <p className="text-sm text-gray-500 mt-1">
                            {coupon.description}
                          </p>
                          
                          {/* Coupon Details */}
                          <div className="mt-2 space-y-1 text-xs text-gray-500">
                            {coupon.minimumAmount && (
                              <p>Minimum order: ${coupon.minimumAmount}</p>
                            )}
                            {coupon.maximumDiscount && coupon.type === 'percentage' && (
                              <p>Maximum discount: ${coupon.maximumDiscount}</p>
                            )}
                            {coupon.usageLimit && (
                              <p>Uses remaining: {coupon.usageLimit - coupon.usageCount}</p>
                            )}
                            {coupon.expiresAt && (
                              <p className="flex items-center">
                                <CalendarIcon className="h-3 w-3 mr-1" />
                                Expires: {new Date(coupon.expiresAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>

                          {/* Savings Display */}
                          {applicable && savings > 0 && (
                            <div className="mt-2 flex items-center space-x-2">
                              <span className="text-green-600 font-medium">
                                Save ${savings.toFixed(2)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <button
                        onClick={() => applyCoupon(coupon)}
                        disabled={!applicable}
                        className={`ml-3 px-4 py-2 rounded-md text-sm font-medium ${
                          applicable
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        {applicable ? 'Apply' : 'Not Applicable'}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Terms */}
      <div className="text-xs text-gray-500">
        <p>Coupon terms and conditions apply. Only one coupon can be used per order.</p>
      </div>
    </div>
  );
};

export default CouponSystem;
