import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import {
  DollarSign, CreditCard, Banknote, User, Store, Calendar,
  CheckCircle, XCircle, Clock, AlertCircle, Eye,
  Download, Filter, Search, RefreshCw, MoreVertical,
  ChevronDown, ChevronRight, Shield, TrendingUp,
  TrendingDown, FileText, Printer, ExternalLink,
  Mail, Phone, MapPin, Copy, ArrowUpRight
} from 'lucide-react';

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0);
};

const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const WithdrawalRequests = () => {
  const [loading, setLoading] = useState(true);
  const [withdrawals, setWithdrawals] = useState([]);
  const [stats, setStats] = useState({});
  const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchWithdrawals();
    fetchStats();
  }, [filterStatus]);

  const fetchWithdrawals = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/withdrawals/owner', {
        params: { status: filterStatus !== 'all' ? filterStatus : undefined }
      });

      if (response.data.success) {
        setWithdrawals(response.data.data);
      }
    } catch (error) {
      console.error('Fetch withdrawals error:', error);
      toast.error('Failed to fetch withdrawal requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/api/withdrawals/stats');

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Approve this withdrawal request?')) return;

    setActionLoading(id);
    try {
      const response = await api.put(`/api/withdrawals/approve/${id}`);

      if (response.data.success) {
        toast.success('Withdrawal approved successfully');
        fetchWithdrawals();
        fetchStats();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to approve');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason || reason.trim() === '') {
      toast.error('Rejection reason is required');
      return;
    }

    setActionLoading(id);
    try {
      const response = await api.put(`/api/withdrawals/reject/${id}`, {
        rejectionReason: reason
      });

      if (response.data.success) {
        toast.success('Withdrawal rejected');
        fetchWithdrawals();
        fetchStats();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to reject');
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkAsPaid = async (id) => {
    const transactionId = prompt('Enter your payment transaction ID/reference:');
    if (!transactionId) return;

    setActionLoading(id);
    try {
      const response = await api.put(`/api/withdrawals/complete/${id}`, {
        ownerTransactionId: transactionId
      });

      if (response.data.success) {
        toast.success('Withdrawal marked as paid');
        fetchWithdrawals();
        fetchStats();
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to mark as paid');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-3 h-3" />;
      case 'approved': return <CheckCircle className="w-3 h-3" />;
      case 'completed': return <CheckCircle className="w-3 h-3" />;
      case 'rejected': return <XCircle className="w-3 h-3" />;
      default: return <AlertCircle className="w-3 h-3" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Pending Review';
      case 'approved': return 'Approved - Ready to Pay';
      case 'completed': return 'Completed - Paid';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  };

  const filteredWithdrawals = withdrawals.filter(w => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        w.transactionId?.toLowerCase().includes(searchLower) ||
        w.storeName?.toLowerCase().includes(searchLower) ||
        w.recipientDetails?.fullName?.toLowerCase().includes(searchLower) ||
        w.recipientDetails?.phone?.includes(searchTerm)
      );
    }
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-purple-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600">Loading withdrawal requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Withdrawal Requests</h1>
          <p className="text-gray-600">Manage user withdrawal requests and payments</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              fetchWithdrawals();
              fetchStats();
              toast.success('Refreshed');
            }}
            className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {stats.byStatus?.find(s => s._id === 'pending')?.count || 0}
              </p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {formatCurrency(stats.byStatus?.find(s => s._id === 'pending')?.amount || 0)}
          </p>
        </div>

        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Approved</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.byStatus?.find(s => s._id === 'approved')?.count || 0}
              </p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {formatCurrency(stats.byStatus?.find(s => s._id === 'approved')?.amount || 0)}
          </p>
        </div>

        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Completed</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.byStatus?.find(s => s._id === 'completed')?.count || 0}
              </p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {formatCurrency(stats.byStatus?.find(s => s._id === 'completed')?.amount || 0)}
          </p>
        </div>

        <div className="bg-white rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Today's Requests</p>
              <p className="text-2xl font-bold text-purple-600">
                {stats.today?.count || 0}
              </p>
            </div>
            <div className="p-2 bg-purple-100 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            {(stats.today?.amount || 0).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by transaction ID, store name, or recipient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="completed">Completed</option>
              <option value="rejected">Rejected</option>
            </select>
            <button className="p-2 border rounded-lg hover:bg-gray-50">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Withdrawals Table */}
      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Store/User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredWithdrawals.map((withdrawal) => (
                <React.Fragment key={withdrawal._id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{withdrawal.storeName}</div>
                        <div className="text-sm text-gray-500">
                          {withdrawal.recipientDetails?.fullName}
                          {withdrawal.userId?.subscriptionPlan === 'pro' && (
                            <span className="ml-2 px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                              PRO
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {withdrawal.paymentMethod?.toUpperCase()}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-bold">{formatCurrency(withdrawal.amount)}</div>
                        <div className="text-sm text-gray-500">
                          Net: {formatCurrency(withdrawal.netAmount)}
                          {withdrawal.serviceFeeRate === 0 && (
                            <span className="ml-1 text-green-600">(No fees - PRO)</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(withdrawal.status)}`}>
                        {getStatusIcon(withdrawal.status)}
                        <span className="ml-1">{getStatusText(withdrawal.status)}</span>
                      </span>
                      {withdrawal.rejectionReason && (
                        <div className="text-xs text-red-600 mt-1 max-w-xs truncate">
                          {withdrawal.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">{formatDate(withdrawal.createdAt)}</div>
                      {withdrawal.approvedAt && (
                        <div className="text-xs text-gray-500">
                          Approved: {formatDate(withdrawal.approvedAt)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        {withdrawal.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(withdrawal._id)}
                              disabled={actionLoading === withdrawal._id}
                              className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50 flex items-center space-x-1"
                            >
                              {actionLoading === withdrawal._id ? (
                                <RefreshCw className="w-3 h-3 animate-spin" />
                              ) : (
                                <CheckCircle className="w-3 h-3" />
                              )}
                              <span>Approve</span>
                            </button>
                            <button
                              onClick={() => handleReject(withdrawal._id)}
                              disabled={actionLoading === withdrawal._id}
                              className="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 disabled:opacity-50 flex items-center space-x-1"
                            >
                              <XCircle className="w-3 h-3" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {withdrawal.status === 'approved' && (
                          <button
                            onClick={() => handleMarkAsPaid(withdrawal._id)}
                            disabled={actionLoading === withdrawal._id}
                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 disabled:opacity-50 flex items-center space-x-1"
                          >
                            {actionLoading === withdrawal._id ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <DollarSign className="w-3 h-3" />
                            )}
                            <span>Mark as Paid</span>
                          </button>
                        )}

                        <button
                          onClick={() => setExpandedId(expandedId === withdrawal._id ? null : withdrawal._id)}
                          className="p-1.5 rounded-lg hover:bg-gray-200"
                        >
                          {expandedId === withdrawal._id ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded Details */}
                  {expandedId === withdrawal._id && (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 bg-gray-50">
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-white rounded-lg border">
                            {/* Left Column - Transaction Details */}
                            <div>
                              <h4 className="font-semibold mb-3 flex items-center gap-2">
                                <DollarSign className="w-4 h-4" />
                                Transaction Details
                              </h4>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Transaction ID:</span>
                                  <code className="font-mono text-sm">{withdrawal.transactionId}</code>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Status:</span>
                                  <span className={`font-medium ${withdrawal.status === 'completed' ? 'text-green-600' :
                                    withdrawal.status === 'rejected' ? 'text-red-600' :
                                      'text-yellow-600'
                                    }`}>
                                    {getStatusText(withdrawal.status)}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Payment Method:</span>
                                  <span className="font-medium">{withdrawal.paymentMethod?.toUpperCase()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Request Date:</span>
                                  <span>{formatDate(withdrawal.createdAt)}</span>
                                </div>
                                {withdrawal.approvedAt && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Approved Date:</span>
                                    <span>{formatDate(withdrawal.approvedAt)}</span>
                                  </div>
                                )}
                                {withdrawal.completedAt && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Paid Date:</span>
                                    <span>{formatDate(withdrawal.completedAt)}</span>
                                  </div>
                                )}
                                {withdrawal.ownerTransactionId && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Payment Ref:</span>
                                    <code className="font-mono text-sm">{withdrawal.ownerTransactionId}</code>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Right Column - Amount Breakdown */}
                            <div>
                              <h4 className="font-semibold mb-3 flex items-center gap-2">
                                <TrendingUp className="w-4 h-4" />
                                Amount Breakdown
                              </h4>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span>Requested Amount:</span>
                                  <span className="font-bold">{formatCurrency(withdrawal.amount)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Service Fee ({withdrawal.serviceFeeRate}%):</span>
                                  <span className="text-red-600">{formatCurrency(withdrawal.serviceFee)}</span>
                                </div>
                                <div className="h-px bg-gray-200 my-2"></div>
                                <div className="flex justify-between text-lg font-bold">
                                  <span>Net Amount:</span>
                                  <span className="text-green-600">{formatCurrency(withdrawal.netAmount)}</span>
                                </div>
                                <div className="text-xs text-gray-500 mt-2">
                                  {withdrawal.serviceFeeRate === 0 ?
                                    'PRO user - No service fees' :
                                    '20% service fee applied'}
                                </div>
                              </div>
                            </div>

                            {/* Payment Details */}
                            <div className="md:col-span-2">
                              <h4 className="font-semibold mb-3 flex items-center gap-2">
                                <CreditCard className="w-4 h-4" />
                                Payment Details
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                                <div>
                                  <h5 className="font-medium mb-2">Recipient Information</h5>
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <User className="w-4 h-4 text-gray-400" />
                                      <span>{withdrawal.recipientDetails?.fullName}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Phone className="w-4 h-4 text-gray-400" />
                                      <span>{withdrawal.recipientDetails?.phone}</span>
                                    </div>
                                    {withdrawal.recipientDetails?.address && (
                                      <div className="flex items-start gap-2">
                                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                                        <span className="text-sm">{withdrawal.recipientDetails.address}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div>
                                  <h5 className="font-medium mb-2">{withdrawal.paymentMethod === 'upi' ? 'UPI Details' : 'Bank Details'}</h5>
                                  <div className="space-y-1">
                                    {withdrawal.paymentMethod === 'upi' ? (
                                      <div className="flex items-center gap-2">
                                        <CreditCard className="w-4 h-4 text-gray-400" />
                                        <code className="font-mono">{withdrawal.upiId}</code>
                                      </div>
                                    ) : (
                                      <>
                                        <div className="flex items-center gap-2">
                                          <Banknote className="w-4 h-4 text-gray-400" />
                                          <code className="font-mono">Acc: {withdrawal.bankAccount}</code>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <FileText className="w-4 h-4 text-gray-400" />
                                          <code className="font-mono">IFSC: {withdrawal.ifscCode}</code>
                                        </div>
                                      </>
                                    )}
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(
                                          withdrawal.paymentMethod === 'upi' ? withdrawal.upiId : `${withdrawal.bankAccount} (IFSC: ${withdrawal.ifscCode})`
                                        );
                                        toast.success('Copied to clipboard');
                                      }}
                                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 mt-2"
                                    >
                                      <Copy className="w-3 h-3" />
                                      Copy details
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Notes */}
                            {withdrawal.notes && (
                              <div className="md:col-span-2">
                                <h4 className="font-semibold mb-2">Notes</h4>
                                <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg">
                                  <p className="text-sm">{withdrawal.notes}</p>
                                </div>
                              </div>
                            )}

                            {/* Rejection Reason */}
                            {withdrawal.rejectionReason && (
                              <div className="md:col-span-2">
                                <h4 className="font-semibold mb-2 text-red-600">Rejection Reason</h4>
                                <div className="p-3 bg-red-50 border border-red-100 rounded-lg">
                                  <p className="text-sm">{withdrawal.rejectionReason}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}

              {filteredWithdrawals.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="text-gray-400">
                      <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium">No withdrawal requests found</p>
                      <p className="text-sm mt-1">
                        {searchTerm ? 'Try a different search term' : 'No requests match the current filters'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default WithdrawalRequests;