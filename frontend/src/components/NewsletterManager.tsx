import React, { useState, useEffect } from 'react';
import { EnvelopeIcon, UsersIcon, ArrowTrendingUpIcon, XMarkIcon } from '@heroicons/react/24/outline';
import axios from 'axios';

interface Subscriber {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  subscribedAt: string;
  source: string;
}

interface SubscriberStats {
  totalSubscribers: number;
  activeSubscribers: number;
  inactiveSubscribers: number;
  recentSubscriptions: number;
  churnRate: number;
}

const NewsletterManager: React.FC = () => {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [stats, setStats] = useState<SubscriberStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchNewsletterData();
  }, []);

  const fetchNewsletterData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [subscribersResponse, statsResponse] = await Promise.all([
        axios.get('http://localhost:5000/api/newsletter/subscribers', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        axios.get('http://localhost:5000/api/newsletter/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      setSubscribers(subscribersResponse.data.data.subscribers || []);
      setStats(statsResponse.data.data.stats);
    } catch (error: any) {
      console.error('Error fetching newsletter data:', error);
      setError('Failed to fetch newsletter data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-error-100 border border-error-200 text-error-800 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6 bg-white border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <UsersIcon className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Subscribers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalSubscribers}</p>
              </div>
            </div>
          </div>

          <div className="card p-6 bg-white border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                <EnvelopeIcon className="h-6 w-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activeSubscribers}</p>
              </div>
            </div>
          </div>

          <div className="card p-6 bg-white border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-accent-100 rounded-lg flex items-center justify-center">
                <ArrowTrendingUpIcon className="h-6 w-6 text-accent-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Recent (30 days)</p>
                <p className="text-2xl font-bold text-gray-900">{stats.recentSubscriptions}</p>
              </div>
            </div>
          </div>

          <div className="card p-6 bg-white border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-error-100 rounded-lg flex items-center justify-center">
                <XMarkIcon className="h-6 w-6 text-error-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Churn Rate</p>
                <p className="text-2xl font-bold text-gray-900">{stats.churnRate.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subscribers Table */}
      <div className="bg-white rounded-xl shadow-soft overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Newsletter Subscribers ({subscribers.length})</h3>
        </div>
        
        {subscribers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-gray-400 mb-4">
              <EnvelopeIcon className="w-16 h-16 mx-auto" />
            </div>
            <p className="text-gray-500">No subscribers yet</p>
            <p className="text-sm text-gray-400 mt-1">Start promoting your newsletter to get subscribers</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Source
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subscribed
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subscribers.map((subscriber) => (
                  <tr key={subscriber._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {subscriber.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {subscriber.firstName || subscriber.lastName 
                        ? `${subscriber.firstName || ''} ${subscriber.lastName || ''}`.trim()
                        : 'Not provided'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="badge badge-secondary">
                        {subscriber.source}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${
                        subscriber.isActive 
                          ? 'badge-success' 
                          : 'badge-error'
                      }`}>
                        {subscriber.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(subscriber.subscribedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewsletterManager;
