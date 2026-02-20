// src/components/owner/DomainRequests.jsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import {
  Globe, DollarSign, CheckCircle, XCircle, Clock,
  Eye, Mail, Phone, ExternalLink, ShoppingCart,
  User, Store, Calendar, AlertCircle, Check,
  X, RefreshCw, Download, Filter, Search,
  CreditCard, Shield, Loader, FileText, Copy,
  ArrowUpRight, ArrowDownRight, MoreVertical,
  TrendingUp, TrendingDown, Star, Zap, Crown
} from 'lucide-react';
import { motion } from 'framer-motion';

const DomainRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0
  });
  const [filters, setFilters] = useState({
    status: 'all',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    search: ''
  });

  // Fetch domain requests
  const fetchDomainRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/owner/domain-requests');

      if (response.data && response.data.success) {
        setRequests(response.data.requests || []);
        setStats(response.data.stats || {
          total: 0,
          pending: 0,
          completed: 0,
          cancelled: 0,
          revenue: 0
        });
      } else {
        console.error('Invalid response format:', response);
        toast.error('Failed to load domain requests - invalid response');
      }
    } catch (error) {
      console.error('Error fetching domain requests:', error);
      toast.error('Failed to load domain requests');
    } finally {
      setLoading(false);
    }
  };

  // Fetch on component mount
  useEffect(() => {
    fetchDomainRequests();
  }, []);

  // Handle status update
  const updateRequestStatus = async (requestId, status, notes = '') => {
    try {
      setProcessing(true);
      
      const response = await api.put(`/api/owner/domain-requests/${requestId}/status`, {
        status,
        notes,
        processedBy: 'Owner',
        processedAt: new Date().toISOString()
      });

      if (response.data.success) {
        toast.success(`Domain request ${status}`);
        fetchDomainRequests(); // Refresh list
        setShowDetails(false);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    } finally {
      setProcessing(false);
    }
  };

  // Purchase domain on behalf of user
  const purchaseDomain = async (requestId) => {
    try {
      setProcessing(true);
      toast.loading('Purchasing domain...');
      
      const response = await api.post(`/api/owner/domain-requests/${requestId}/purchase`, {
        purchasedBy: 'Owner',
        purchasedAt: new Date().toISOString()
      });

      toast.dismiss();
      
      if (response.data.success) {
        toast.success('Domain purchased successfully!');
        fetchDomainRequests();
        
        // Send email to user
        await sendConfirmationEmail(requestId);
      }
    } catch (error) {
      toast.dismiss();
      console.error('Error purchasing domain:', error);
      toast.error('Failed to purchase domain');
    } finally {
      setProcessing(false);
    }
  };

  // Send confirmation email
  const sendConfirmationEmail = async (requestId) => {
    try {
      await api.post(`/api/owner/domain-requests/${requestId}/send-email`, {
        type: 'purchase_confirmation'
      });
    } catch (error) {
      console.error('Error sending email:', error);
    }
  };

  // View request details
  const viewRequestDetails = (request) => {
    setSelectedRequest(request);
    setShowDetails(true);
  };

  // Export requests
  const exportRequests = async (format = 'csv') => {
    try {
      toast.loading(`Exporting domain requests...`);
      
      const response = await api.post('/api/owner/domain-requests/export', {
        format,
        filters
      }, {
        responseType: 'blob'
      });
      
      const filename = `domain_requests_${new Date().toISOString().split('T')[0]}.${format}`;
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.dismiss();
      toast.success(`Exported domain requests to ${filename}`);
    } catch (error) {
      toast.dismiss();
      toast.error('Export failed');
    }
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const badges = {
      'pending': { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      'processing': { color: 'bg-blue-100 text-blue-800', icon: RefreshCw },
      'completed': { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      'cancelled': { color: 'bg-red-100 text-red-800', icon: XCircle },
      'failed': { color: 'bg-gray-100 text-gray-800', icon: AlertCircle }
    };
    
    const badge = badges[status] || badges.pending;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Get plan badge
  const getPlanBadge = (plan) => {
    const badges = {
      'pro': { color: 'bg-purple-100 text-purple-800', label: 'Pro', icon: Crown },
      'starter': { color: 'bg-blue-100 text-blue-800', label: 'Starter', icon: Star },
      'basic': { color: 'bg-gray-100 text-gray-800', label: 'Basic', icon: User }
    };
    
    const badge = badges[plan] || badges.basic;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${badge.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {badge.label}
      </span>
    );
  };

  // Filter requests
  const filteredRequests = requests.filter(request => {
    if (filters.status !== 'all' && request.status !== filters.status) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        request.domain.toLowerCase().includes(searchLower) ||
        request.user.name.toLowerCase().includes(searchLower) ||
        request.user.email.toLowerCase().includes(searchLower) ||
        request.store.storeName.toLowerCase().includes(searchLower)
      );
    }
    return true;
  }).sort((a, b) => {
    const order = filters.sortOrder === 'desc' ? -1 : 1;
    if (a[filters.sortBy] < b[filters.sortBy]) return -1 * order;
    if (a[filters.sortBy] > b[filters.sortBy]) return 1 * order;
    return 0;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-700 font-medium">Total Requests</p>
              <p className="text-2xl font-bold text-blue-800">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-200 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-blue-700" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700 font-medium">Pending</p>
              <p className="text-2xl font-bold text-yellow-800">{stats.pending}</p>
            </div>
            <div className="p-3 bg-yellow-200 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-700" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700 font-medium">Completed</p>
              <p className="text-2xl font-bold text-green-800">{stats.completed}</p>
            </div>
            <div className="p-3 bg-green-200 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-700" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-red-50 to-red-100 border border-red-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700 font-medium">Cancelled</p>
              <p className="text-2xl font-bold text-red-800">{stats.cancelled}</p>
            </div>
            <div className="p-3 bg-red-200 rounded-lg">
              <XCircle className="w-6 h-6 text-red-700" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-700 font-medium">Revenue</p>
              <p className="text-2xl font-bold text-purple-800">₹{stats.revenue.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-purple-200 rounded-lg">
              <DollarSign className="w-6 h-6 text-purple-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                <option value="createdAt">Date</option>
                <option value="domain">Domain</option>
                <option value="amount">Amount</option>
              </select>
              
              <button
                onClick={() => setFilters({...filters, sortOrder: filters.sortOrder === 'desc' ? 'asc' : 'desc'})}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                {filters.sortOrder === 'desc' ? '↓' : '↑'}
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
                placeholder="Search domains, users, stores..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 w-64"
              />
            </div>
            
            <button
              onClick={fetchDomainRequests}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => exportRequests('csv')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Domain Requests Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Domain
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User & Store
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.map((request) => (
                <tr key={request._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Globe className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {request.domain}
                        </div>
                        <div className="text-sm text-gray-500">
                          {request.tld} • {request.duration} year{request.duration > 1 ? 's' : ''}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      <div>
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-xs text-white">
                            {request.user.name?.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-sm">{request.user.name}</div>
                            <div className="text-xs text-gray-500">{request.user.email}</div>
                          </div>
                        </div>
                        <div className="mt-1">
                          {getPlanBadge(request.user.subscription?.plan || 'basic')}
                        </div>
                      </div>
                      
                      <div className="border-t pt-2">
                        <div className="flex items-center space-x-2 text-sm">
                          <Store className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">{request.store.storeName}</span>
                          <a
                            href={`/store/${request.store.storeSlug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <div className="font-bold text-lg">₹{request.amount.toLocaleString()}</div>
                      <div className="text-sm text-gray-600">
                        <CreditCard className="w-3 h-3 inline mr-1" />
                        {request.payment.method} • {request.payment.transactionId}
                      </div>
                      <div className="text-xs text-gray-500">
                        Paid: {new Date(request.payment.paidAt).toLocaleString()}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-2">
                      {getStatusBadge(request.status)}
                      {request.processedBy && (
                        <div className="text-xs text-gray-500">
                          By: {request.processedBy}
                        </div>
                      )}
                      {request.notes && (
                        <div className="text-xs text-gray-500 truncate max-w-xs" title={request.notes}>
                          Note: {request.notes}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(request.createdAt).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(request.createdAt).toLocaleTimeString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => viewRequestDetails(request)}
                        className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      
                      {request.status === 'pending' && (
                        <>
                          <button
                            onClick={() => purchaseDomain(request._id)}
                            disabled={processing}
                            className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-50 rounded disabled:opacity-50"
                            title="Purchase Domain"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => updateRequestStatus(request._id, 'processing', 'Started domain purchase process')}
                            className="p-1.5 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-50 rounded"
                            title="Mark as Processing"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => updateRequestStatus(request._id, 'cancelled', 'Request cancelled by owner')}
                            className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                            title="Cancel Request"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      
                      {request.status === 'processing' && (
                        <>
                          <button
                            onClick={() => updateRequestStatus(request._id, 'completed', 'Domain purchased and configured')}
                            className="p-1.5 text-green-600 hover:text-green-800 hover:bg-green-50 rounded"
                            title="Mark as Completed"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(request.domain);
                              toast.success('Domain copied to clipboard');
                            }}
                            className="p-1.5 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded"
                            title="Copy Domain"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      
                      <button
                        onClick={() => {/* Send email to user */}}
                        className="p-1.5 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded"
                        title="Contact User"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredRequests.length === 0 && (
            <div className="text-center py-12">
              <Globe className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No domain requests found</p>
              {filters.status !== 'all' || filters.search ? (
                <button
                  onClick={() => setFilters({ status: 'all', sortBy: 'createdAt', sortOrder: 'desc', search: '' })}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear filters
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Request Details Modal */}
      {showDetails && selectedRequest && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-xl shadow-2xl border max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Domain Request Details</h3>
                  <p className="text-sm text-gray-500">Request ID: {selectedRequest._id}</p>
                </div>
                <button
                  onClick={() => setShowDetails(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Domain Information */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-lg text-blue-900">{selectedRequest.domain}</h4>
                      <div className="flex items-center space-x-3 mt-2">
                        <span className="px-3 py-1 bg-blue-200 text-blue-800 rounded-full text-sm">
                          {selectedRequest.tld}
                        </span>
                        <span className="text-blue-700">
                          {selectedRequest.duration} year{selectedRequest.duration > 1 ? 's' : ''} registration
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">₹{selectedRequest.amount}</div>
                      <div className="text-sm text-blue-700">Total Amount</div>
                    </div>
                  </div>
                </div>
                
                {/* User Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded-xl p-4">
                    <h4 className="font-bold mb-3 flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span>User Information</span>
                    </h4>
                    <div className="space-y-2">
                      <div>
                        <div className="text-sm text-gray-500">Name</div>
                        <div className="font-medium">{selectedRequest.user.name}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Email</div>
                        <div className="font-medium">{selectedRequest.user.email}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Phone</div>
                        <div className="font-medium">{selectedRequest.user.phone || 'Not provided'}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">User Plan</div>
                        {getPlanBadge(selectedRequest.user.subscription?.plan || 'basic')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="border rounded-xl p-4">
                    <h4 className="font-bold mb-3 flex items-center space-x-2">
                      <Store className="w-4 h-4" />
                      <span>Store Information</span>
                    </h4>
                    <div className="space-y-2">
                      <div>
                        <div className="text-sm text-gray-500">Store Name</div>
                        <div className="font-medium">{selectedRequest.store.storeName}</div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Store URL</div>
                        <a
                          href={`/store/${selectedRequest.store.storeSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                        >
                          <span>/{selectedRequest.store.storeSlug}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div>
                        <div className="text-sm text-gray-500">Created</div>
                        <div className="font-medium">
                          {new Date(selectedRequest.store.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Payment Details */}
                <div className="border rounded-xl p-4">
                  <h4 className="font-bold mb-3 flex items-center space-x-2">
                    <CreditCard className="w-4 h-4" />
                    <span>Payment Details</span>
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-500">Payment Method</div>
                      <div className="font-medium">{selectedRequest.payment.method}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Transaction ID</div>
                      <div className="font-medium">{selectedRequest.payment.transactionId}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Payment Status</div>
                      <div className="font-medium text-green-600">Completed</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500">Paid At</div>
                      <div className="font-medium">
                        {new Date(selectedRequest.payment.paidAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="border-t pt-6">
                  <h4 className="font-bold mb-4">Quick Actions</h4>
                  <div className="flex flex-wrap gap-3">
                    {selectedRequest.status === 'pending' && (
                      <>
                        <button
                          onClick={() => {
                            purchaseDomain(selectedRequest._id);
                            setShowDetails(false);
                          }}
                          disabled={processing}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center space-x-2"
                        >
                          <Check className="w-4 h-4" />
                          <span>Purchase Domain</span>
                        </button>
                        
                        <button
                          onClick={() => {
                            updateRequestStatus(selectedRequest._id, 'processing', 'Started purchase process');
                            setShowDetails(false);
                          }}
                          className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex items-center space-x-2"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Mark as Processing</span>
                        </button>
                      </>
                    )}
                    
                    {selectedRequest.status === 'processing' && (
                      <button
                        onClick={() => {
                          updateRequestStatus(selectedRequest._id, 'completed', 'Domain purchased successfully');
                          setShowDetails(false);
                        }}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Mark as Completed</span>
                      </button>
                    )}
                    
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(selectedRequest.domain);
                        toast.success('Domain copied to clipboard');
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Domain</span>
                    </button>
                    
                    <button
                      onClick={() => {
                        // Open email composer
                        window.location.href = `mailto:${selectedRequest.user.email}?subject=Regarding your domain purchase for ${selectedRequest.domain}`;
                      }}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center space-x-2"
                    >
                      <Mail className="w-4 h-4" />
                      <span>Email User</span>
                    </button>
                    
                    <button
                      onClick={() => setShowDetails(false)}
                      className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default DomainRequests;