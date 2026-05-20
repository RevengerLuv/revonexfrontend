// components/dashboard/EnhancedOrdersDashboard.jsx

import React, { useState, useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import api from '../../services/api';

import { toast } from 'react-hot-toast';

import OrderAnalytics from './OrderAnalytics';



import {
  CreditCard, AlertCircle, ChevronRight, ChevronLeft, RefreshCw, BarChart3,
  TrendingUp, TrendingDown, FileText, Copy, Printer, MessageSquare, Mail as MailIcon,
  Shield, ShieldAlert, MoreVertical, Trash2, PackageCheck, Download, Package,
  Truck, MapPin, DollarSign, ShoppingCart, Search, Filter, Calendar,
  CheckCircle, Clock, Users, LayoutDashboard, Settings, Plus, Store, Grid,
  Tag, ShoppingBasket, Globe, Sparkles, ChevronDown, LogOut, HelpCircle,
  Eye, Wallet, Activity, AlertTriangle, Star, History, Edit, Loader,
  ExternalLink, Menu, User, Bell, Layout, Coffee, Briefcase, UserCheck, Link2, XCircle
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';



const EnhancedOrdersDashboard = ({ store }) => {

  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);

  const [filteredOrders, setFilteredOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({

    total: 0,

    pending: 0,

    completed: 0,

    cancelled: 0,

    revenue: 0,

    averageOrder: 0,

    todayOrders: 0

  });



  // Filters

  const [searchQuery, setSearchQuery] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');

  const [dateRange, setDateRange] = useState('all');

  const [paymentFilter, setPaymentFilter] = useState('all');

  const [sortBy, setSortBy] = useState('newest');



  // Pagination

  const [currentPage, setCurrentPage] = useState(1);

  const [itemsPerPage] = useState(10);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [dsFulfillment, setDsFulfillment] = useState([]); // Phase 3: dropshipping fulfillment data

  const [showExportMenu, setShowExportMenu] = useState(false);

  const [showStatusModal, setShowStatusModal] = useState(false);

  const [statusUpdateOrder, setStatusUpdateOrder] = useState(null);

  const [bulkActions, setBulkActions] = useState([]);
  const [nowTick, setNowTick] = useState(Date.now());
  const [paymentChoice, setPaymentChoice] = useState(null);
  const [payingDropshipId, setPayingDropshipId] = useState(null);



  useEffect(() => {

    if (store?._id) {

      fetchOrders();

    }

  }, [store]);

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 60000);
    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
    return () => clearInterval(timer);
  }, []);



  useEffect(() => {

    filterAndSortOrders();

  }, [orders, searchQuery, statusFilter, dateRange, paymentFilter, sortBy]);

  // Phase 3: Fetch dropshipping fulfillment when order detail opens
  useEffect(() => {
    if (showOrderDetails && selectedOrder?._id) {
      api.get(`/api/plugins/dropshipping/fulfillment/${selectedOrder._id}`)
        .then(res => setDsFulfillment(res.data?.data || []))
        .catch(() => setDsFulfillment([]));
    } else {
      setDsFulfillment([]);
    }
  }, [showOrderDetails, selectedOrder]);



  const fetchOrders = async () => {

    try {

      setLoading(true);

      const response = await api.get(`/api/stores/${store._id}/orders`);



      if (response.data.success) {

        const ordersData = response.data.data || [];

        setOrders(ordersData);



        // Calculate stats

        const total = ordersData.length;

        const pending = ordersData.filter(o => o.status === 'pending').length;

        const completed = ordersData.filter(o => o.status === 'completed').length;

        const cancelled = ordersData.filter(o => o.status === 'cancelled').length;

        const revenue = ordersData

          .filter(o => o.paymentStatus === 'paid')

          .reduce((sum, order) => {

            const val = parseFloat(order.total) || 0;

            return sum + val;

          }, 0);

        const averageOrder = completed > 0 ? revenue / completed : 0;

        const today = new Date().toISOString().split('T')[0];

        const todayOrders = ordersData.filter(o =>

          new Date(o.createdAt).toISOString().split('T')[0] === today

        ).length;



        setStats({

          total,

          pending,

          completed,

          cancelled,

          revenue,

          averageOrder,

          todayOrders

        });

      }

    } catch (error) {

      console.error('Error fetching orders:', error);

      toast.error('Failed to fetch orders');

    } finally {

      setLoading(false);

    }

  };



  const filterAndSortOrders = () => {

    let filtered = [...orders];



    // Search filter

    if (searchQuery) {

      const query = searchQuery.toLowerCase();

      filtered = filtered.filter(order =>

        (order.orderId || '').toLowerCase().includes(query) ||

        (order.customer?.name || '').toLowerCase().includes(query) ||

        (order.customer?.email || '').toLowerCase().includes(query) ||

        (order.items || []).some(item => (item.name || '').toLowerCase().includes(query))

      );

    }



    // Status filter

    if (statusFilter !== 'all') {

      filtered = filtered.filter(order => order.status === statusFilter);

    }



    // Payment filter

    if (paymentFilter !== 'all') {

      filtered = filtered.filter(order => order.paymentStatus === paymentFilter);

    }



    // Date range filter

    if (dateRange !== 'all') {

      const now = new Date();

      const startDate = new Date();



      switch (dateRange) {

        case 'today':

          startDate.setHours(0, 0, 0, 0);

          break;

        case 'week':

          startDate.setDate(now.getDate() - 7);

          break;

        case 'month':

          startDate.setMonth(now.getMonth() - 1);

          break;

        case 'year':

          startDate.setFullYear(now.getFullYear() - 1);

          break;

      }



      filtered = filtered.filter(order =>

        new Date(order.createdAt) >= startDate

      );

    }



    // Sort

    switch (sortBy) {

      case 'newest':

        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        break;

      case 'oldest':

        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

        break;

      case 'high-value':

        filtered.sort((a, b) => (b.total || 0) - (a.total || 0));

        break;

      case 'low-value':

        filtered.sort((a, b) => (a.total || 0) - (b.total || 0));

        break;

    }



    setFilteredOrders(filtered);

    setCurrentPage(1); // Reset to first page when filters change

  };



  const handleStatusUpdate = async (orderId, newStatus) => {

    try {

      await api.put(`/api/orders/${orderId}/status`, { status: newStatus });



      toast.success(`Order status updated to ${newStatus}`);

      fetchOrders();



      if (selectedOrder?._id === orderId) {

        setSelectedOrder(prev => ({ ...prev, status: newStatus }));

      }

    } catch (error) {

      console.error('Error updating order:', error);

      toast.error('Failed to update order status');

    }

  };



  const handleDeleteOrder = async (id) => {

    if (!window.confirm('Are you sure you want to PERMANENTLY delete this order? This action CANNOT be undone.')) {

      return;

    }



    try {

      await api.delete(`/api/orders/${id}`);

      toast.success('Order permanently deleted');



      // Update local state

      setOrders(prev => prev.filter(o => o._id !== id));

      setFilteredOrders(prev => prev.filter(o => o._id !== id));



      if (selectedOrder?._id === id) {

        setShowOrderDetails(false);

        setSelectedOrder(null);

      }

    } catch (error) {

      console.error('Error deleting order:', error);

      toast.error('Failed to delete order');

    }

  };



  const handleExport = (format) => {

    const exportData = filteredOrders.map(order => ({

      'Order ID': order.orderId,

      'Date': new Date(order.createdAt).toLocaleDateString(),

      'Customer': order.customer?.name,

      'Email': order.customer?.email,

      'Total': order.total,

      'Status': order.status,

      'Payment Status': order.paymentStatus,

      'Items': (order.items || []).map(item => `${item.name || 'Unknown'} (x${item.quantity || 0})`).join(', ')

    }));



    let content, mimeType, extension;



    switch (format) {

      case 'csv':

        const headers = Object.keys(exportData[0] || {}).join(',');

        const rows = exportData.map(row =>

          Object.values(row).map(val =>

            `"${String(val).replace(/"/g, '""')}"`

          ).join(',')

        );

        content = [headers, ...rows].join('\n');

        mimeType = 'text/csv';

        extension = 'csv';

        break;



      case 'json':

        content = JSON.stringify(exportData, null, 2);

        mimeType = 'application/json';

        extension = 'json';

        break;



      case 'pdf':

        // For PDF, we'll generate HTML and let browser print

        const printWindow = window.open('', '_blank');

        const htmlContent = `

          <html>

            <head>

              <title>Orders Report</title>

              <style>

                body { font-family: Arial, sans-serif; padding: 20px; }

                h1 { color: #333; }

                table { width: 100%; border-collapse: collapse; margin-top: 20px; }

                th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }

                th { background-color: #f4f4f4; }

                .total { font-weight: bold; margin-top: 20px; }

              </style>

            </head>

            <body>

              <h1>Orders Report - ${store.storeName}</h1>

              <p>Generated on ${new Date().toLocaleDateString()}</p>

              <table>

                <thead>

                  <tr>

                    ${Object.keys(exportData[0] || {}).map(key =>

          `<th>${key}</th>`

        ).join('')}

                  </tr>

                </thead>

                <tbody>

                  ${exportData.map(row => `

                    <tr>

                      ${Object.values(row).map(val => `

                        <td>${val}</td>

                      `).join('')}

                    </tr>

                  `).join('')}

                </tbody>

              </table>

              <div class="total">

                Total Orders: ${filteredOrders.length}<br>

re                Total Revenue: {filteredOrders.reduce((sum, o) => sum + (o.total || 0), 0).toLocaleString('en-IN', {style: 'currency', currency: 'INR'})}

              </div>

            </body>

          </html>

        `;

        printWindow.document.write(htmlContent);

        printWindow.document.close();

        printWindow.print();

        return;

    }



    const blob = new Blob([content], { type: mimeType });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `orders_${store.storeName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.${extension}`;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);



    toast.success(`Exported as ${format.toUpperCase()}`);

    setShowExportMenu(false);

  };



  const sendOrderEmail = async (order, type) => {

    try {

      await api.post(`/api/orders/${order.orderId}/email`, { type });

      toast.success(`${type === 'confirmation' ? 'Confirmation' : 'Update'} email sent`);

    } catch (error) {

      console.error('Error sending email:', error);

      toast.error('Failed to send email');

    }

  };

  const getPendingDropshippingPayment = (order) => {
    return (order?.dropshippingFulfillment || []).find(ds => ds.status === 'pending_store_payment');
  };

  const getDeadlineInfo = (deadlineValue) => {
    if (!deadlineValue) return null;
    const remaining = new Date(deadlineValue).getTime() - nowTick;
    if (remaining <= 0) return { expired: true, urgent: true, text: 'Expired - supplier takeover pending' };
    const hours = Math.floor(remaining / 3600000);
    const mins = Math.floor((remaining % 3600000) / 60000);
    return {
      expired: false,
      urgent: remaining < 6 * 3600000,
      text: `${hours}h ${mins}m left`
    };
  };

  const refreshDropshippingPaymentState = (sourceOrderId) => {
    fetchOrders();
    if (sourceOrderId) {
      api.get(`/api/plugins/dropshipping/fulfillment/${sourceOrderId}`)
        .then(r => setDsFulfillment(r.data?.data || []))
        .catch(() => { });
    }
  };

  const payDropshippingOrder = async (ds, sourceOrderId) => {
    setPayingDropshipId(ds._id);
    try {
      const res = await api.post(`/api/plugins/dropshipping/orders/${ds._id}/pay`, { storeId: store._id, method: 'razorpay' });
      const { razorpayOrder, razorpayKeyId } = res.data.data;
      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Revonex - Supplier Payment',
        description: 'Pay supplier for dropshipping order',
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await api.post(`/api/plugins/dropshipping/orders/${ds._id}/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              storeId: store._id
            });
            toast.success('Payment confirmed. Order sent to supplier.');
            setPaymentChoice(null);
            refreshDropshippingPaymentState(sourceOrderId);
          } catch { toast.error('Payment verification failed'); }
        },
        theme: { color: '#f59e0b' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to initiate payment');
    } finally {
      setPayingDropshipId(null);
    }
  };

  const payDropshippingWithWallet = async (ds, sourceOrderId) => {
    if (!store?.installedPlugins?.includes('account-funds')) {
      toast.error('Install Account Funds plugin to pay from wallet');
      navigate('/dashboard/plugin-store');
      return;
    }

    setPayingDropshipId(ds._id);
    try {
      await api.post(`/api/plugins/dropshipping/orders/${ds._id}/pay`, { storeId: store._id, method: 'wallet' });
      toast.success('Wallet payment done. Order sent to supplier.');
      setPaymentChoice(null);
      refreshDropshippingPaymentState(sourceOrderId);
    } catch (err) {
      if (err.response?.data?.code === 'WALLET_PLUGIN_REQUIRED') {
        toast.error('Install Account Funds plugin first');
        navigate('/dashboard/plugin-store');
      } else {
        toast.error(err.response?.data?.error || 'Wallet payment failed');
      }
    } finally {
      setPayingDropshipId(null);
    }
  };



  // Pagination calculations

  const indexOfLastItem = currentPage * itemsPerPage;

  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const currentItems = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);



  const getStatusColor = (status) => {

    switch (status) {

      case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/30';

      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';

      case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/30';

      case 'processing': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';

      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';

    }

  };



  const getPaymentStatusColor = (status) => {

    switch (status) {

      case 'paid': return 'bg-green-500/20 text-green-400';

      case 'pending': return 'bg-yellow-500/20 text-yellow-400';

      case 'failed': return 'bg-red-500/20 text-red-400';

      default: return 'bg-gray-500/20 text-gray-400';

    }

  };



  if (loading) {

    return (

      <div className="flex items-center justify-center h-64">

        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold">Orders Dashboard</h1>

          <p className="text-gray-400">Manage and track all orders for {store.storeName}</p>

        </div>



        <div className="flex items-center gap-3">

          <button

            onClick={fetchOrders}

            className="px-4 py-2 bg-gray-800/30 border border-gray-700/50 rounded-xl hover:bg-gray-800/50 transition-colors flex items-center gap-2"

            title="Refresh"

          >

            <RefreshCw className="w-4 h-4" />

            Refresh

          </button>



          <div className="relative">

            <button

              onClick={() => setShowExportMenu(!showExportMenu)}

              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"

            >

              <Download className="w-4 h-4" />

              Export

            </button>



            {showExportMenu && (

              <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-xl shadow-lg z-10">

                <button

                  onClick={() => handleExport('csv')}

                  className="w-full px-4 py-3 text-left hover:bg-gray-700/50 border-b border-gray-700 flex items-center gap-2"

                >

                  <FileText className="w-4 h-4" />

                  Export as CSV

                </button>

                <button

                  onClick={() => handleExport('json')}

                  className="w-full px-4 py-3 text-left hover:bg-gray-700/50 border-b border-gray-700 flex items-center gap-2"

                >

                  <FileText className="w-4 h-4" />

                  Export as JSON

                </button>

                <button

                  onClick={() => handleExport('pdf')}

                  className="w-full px-4 py-3 text-left hover:bg-gray-700/50 flex items-center gap-2"

                >

                  <Printer className="w-4 h-4" />

                  Print/PDF

                </button>

              </div>

            )}

          </div>

        </div>

      </div>



      {/* Stats Cards */}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <div className="text-sm text-gray-400">Total Orders</div>

              <div className="text-2xl font-bold">{stats.total}</div>

            </div>

            <Package className="w-8 h-8 text-blue-400" />

          </div>

          <div className="mt-2 text-xs text-gray-500">

            {stats.todayOrders} today

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <div className="text-sm text-gray-400">Revenue (INR)</div>

              <div className="text-2xl font-bold">{(stats.revenue || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</div>

            </div>

            <DollarSign className="w-8 h-8 text-green-400" />

          </div>

          <div className="mt-2 text-xs text-gray-500">

            Crypto: {(store.analytics?.revenueUSD || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <div className="text-sm text-gray-400">Completed</div>

              <div className="text-2xl font-bold text-green-400">{stats.completed}</div>

            </div>

            <CheckCircle className="w-8 h-8 text-green-400" />

          </div>

          <div className="mt-2 text-xs text-gray-500">

            {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}% success rate

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

          <div className="flex items-center justify-between">

            <div>

              <div className="text-sm text-gray-400">Pending</div>

              <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>

            </div>

            <Clock className="w-8 h-8 text-yellow-400" />

          </div>

          <div className="mt-2 text-xs text-gray-500">

            Need attention

          </div>

        </div>

      </div>



      {/* Filters Bar */}

      <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-4">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">

          {/* Search */}

          <div className="lg:col-span-2">

            <div className="relative">

              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />

              <input

                type="text"

                placeholder="Search orders, customers, products..."

                value={searchQuery}

                onChange={(e) => setSearchQuery(e.target.value)}

                className="w-full pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

              />

            </div>

          </div>



          {/* Status Filter */}

          <div>

            <select

              value={statusFilter}

              onChange={(e) => setStatusFilter(e.target.value)}

              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

            >

              <option value="all">All Status</option>

              <option value="pending">Pending</option>

              <option value="processing">Processing</option>

              <option value="completed">Completed</option>

              <option value="cancelled">Cancelled</option>

            </select>

          </div>



          {/* Payment Filter */}

          <div>

            <select

              value={paymentFilter}

              onChange={(e) => setPaymentFilter(e.target.value)}

              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

            >

              <option value="all">All Payments</option>

              <option value="paid">Paid</option>

              <option value="pending">Pending Payment</option>

              <option value="failed">Failed</option>

            </select>

          </div>



          {/* Date Range */}

          <div>

            <select

              value={dateRange}

              onChange={(e) => setDateRange(e.target.value)}

              className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

            >

              <option value="all">All Time</option>

              <option value="today">Today</option>

              <option value="week">Last 7 Days</option>

              <option value="month">Last 30 Days</option>

              <option value="year">Last Year</option>

            </select>

          </div>

        </div>



        {/* Secondary Filters */}

        <div className="flex flex-wrap items-center justify-between gap-4 mt-4">

          <div className="flex items-center gap-4">

            <div className="flex items-center gap-2">

              <Filter className="w-4 h-4 text-gray-400" />

              <span className="text-sm font-medium">Sort by:</span>

            </div>

            <select

              value={sortBy}

              onChange={(e) => setSortBy(e.target.value)}

              className="px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

            >

              <option value="newest">Newest First</option>

              <option value="oldest">Oldest First</option>

              <option value="high-value">Highest Value</option>

              <option value="low-value">Lowest Value</option>

            </select>

          </div>



          <div className="text-sm text-gray-400">

            Showing {filteredOrders.length} of {orders.length} orders

          </div>

        </div>

      </div>



      {/* Orders Table */}

      <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full">

            <thead>

              <tr className="bg-gradient-to-r from-gray-900/50 to-transparent">

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Order Details</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Customer</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Amount</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-800/30">

              {currentItems.length > 0 ? (

                currentItems.map((order) => {
                  const pendingDsPayment = getPendingDropshippingPayment(order);
                  const deadline = getDeadlineInfo(pendingDsPayment?.paymentDeadline);
                  const needsDsPayment = !!pendingDsPayment && !deadline?.expired;
                  return (

                  <tr key={order._id} className={`transition-colors ${pendingDsPayment ? (deadline?.urgent ? 'bg-red-950/20 hover:bg-red-950/30 ring-1 ring-red-500/30' : 'bg-amber-950/20 hover:bg-amber-950/30 ring-1 ring-amber-500/30') : 'hover:bg-gray-800/10'}`}>

                    <td className="px-6 py-4">

                      <div>

                        <div className="font-mono font-bold text-sm">{order.orderId}</div>

                        <div className="text-xs text-gray-400 mt-1">

                          {new Date(order.createdAt).toLocaleDateString('en-US', {

                            weekday: 'short',

                            year: 'numeric',

                            month: 'short',

                            day: 'numeric',

                            hour: '2-digit',

                            minute: '2-digit'

                          })}

                        </div>

                        <div className="text-xs text-gray-500 mt-2">

                          {(order.items || []).length} item{(order.items || []).length !== 1 ? 's' : ''}

                        </div>
                        {/* Phase 3: DROPSHIP badge — check items for dropshippingMeta */}
                        {(order.fulfillmentSource === 'supplier' || (order.dropshippingFulfillment || []).length > 0 || (order.items || []).some(i => i.dropshippingMeta?.isDropshipped)) && (
                          <span className="mt-1 inline-block text-[10px] px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-400 font-bold uppercase tracking-wider">Dropship</span>
                        )}

                      </div>

                    </td>



                    <td className="px-6 py-4">

                      <div>

                        <div className="font-medium">{order.customer?.name || 'Unknown'}</div>

                        <div className="text-sm text-gray-400">{order.customer?.email}</div>

                        {order.customer?.phone && (

                          <div className="text-xs text-gray-500">{order.customer.phone}</div>

                        )}

                      </div>

                    </td>



                    <td className="px-6 py-4">

                      <div className="font-bold">

                        {order.currency === 'INR' ? '₹' : '$'}

                        {(order.total || 0).toFixed(2)}

                      </div>

                      <div className={`text-xs mt-1 ${getPaymentStatusColor(order.paymentStatus)} px-2 py-1 rounded-full w-fit`}>

                        {order.paymentStatus || 'pending'}

                      </div>

                    </td>



                    <td className="px-6 py-4">

                      <div className="flex flex-col gap-2">

                        <span className={`px-3 py-1 rounded-full text-xs font-medium w-fit ${getStatusColor(order.status)}`}>

                          {order.status}

                        </span>

                        {order.inventoryReserved && (

                          <div className="text-xs text-green-400 flex items-center gap-1">

                            <Package className="w-3 h-3" />

                            Inventory Reserved

                          </div>

                        )}

                        {(order.items || []).some(item => item.inventoryAssigned) && (

                          <div className="text-xs text-blue-400 flex items-center gap-1">

                            {store?.storeType === 'digital' ? <PackageCheck className="w-3 h-3" /> : <Truck className="w-3 h-3" />}

                            Delivered

                          </div>

                        )}

                        {pendingDsPayment && (
                          <div className={`text-xs flex items-center gap-1 px-2 py-1 rounded-lg w-fit border ${deadline?.expired ? 'bg-red-500/10 text-red-300 border-red-500/30' : deadline?.urgent ? 'bg-red-500/15 text-red-300 border-red-500/40' : 'bg-amber-500/10 text-amber-300 border-amber-500/30'}`}>
                            <AlertTriangle className="w-3 h-3" />
                            {deadline?.text || 'Payment due'}
                          </div>
                        )}

                      </div>

                    </td>



                    <td className="px-6 py-4">

                      <div className="flex items-center gap-2">

                        <button

                          onClick={() => {

                            setSelectedOrder(order);

                            setShowOrderDetails(true);

                          }}

                          className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 transition-colors"

                          title="View Details"

                        >

                          <Eye className="w-4 h-4" />

                        </button>



                        {needsDsPayment && (
                          <button
                            onClick={() => setPaymentChoice({ ds: pendingDsPayment, sourceOrderId: order._id })}
                            className={`px-3 py-2 rounded-lg border text-xs font-bold transition-colors flex items-center gap-1 ${deadline?.urgent ? 'bg-red-600 hover:bg-red-700 border-red-500 text-white' : 'bg-amber-500 hover:bg-amber-600 border-amber-400 text-white'}`}
                            title="Pay supplier now"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            Pay Now
                          </button>
                        )}

                        {!needsDsPayment && pendingDsPayment && deadline?.expired && (
                          <span className="text-[10px] px-2 py-1 rounded-lg bg-red-500/10 text-red-300 border border-red-500/30">
                            Supplier takeover
                          </span>
                        )}

                        {order.fulfillmentSource === 'supplier' ? (
                          <span className="text-[10px] px-2 py-1 rounded-lg bg-teal-500/10 text-teal-300 border border-teal-500/20">
                            Supplier controlled
                          </span>
                        ) : (
                        <div className="relative">

                          <button

                            onClick={() => setBulkActions(bulkActions.includes(order._id)

                              ? bulkActions.filter(id => id !== order._id)

                              : [...bulkActions, order._id]

                            )}

                            className="p-2 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 transition-colors"

                          >

                            <MoreVertical className="w-4 h-4" />

                          </button>



                          {bulkActions.includes(order._id) && (

                            <div className="absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-xl shadow-lg z-10">

                              {order.status !== 'cancelled' && (

                                <button

                                  onClick={() => handleStatusUpdate(order.orderId, 'cancelled')}

                                  className="w-full px-4 py-3 text-left hover:bg-gray-700/50 border-b border-gray-700 text-red-400"

                                >

                                  Cancel Order

                                </button>

                              )}

                              <button

                                onClick={() => sendOrderEmail(order, 'update')}

                                className="w-full px-4 py-3 text-left hover:bg-gray-700/50 border-b border-gray-700"

                              >

                                <MailIcon className="w-4 h-4 inline mr-2" />

                                Send Update

                              </button>

                              {order.fulfillmentSource === 'supplier' ? (
                                <div className="w-full px-4 py-3 text-left text-xs text-gray-500 italic border-b border-gray-700">
                                  <Truck className="w-3.5 h-3.5 inline mr-1.5 text-teal-500" />
                                  Supplier controls fulfillment — no actions available
                                </div>
                              ) : (
                                <>
                                  <button

                                    onClick={() => {

                                      setStatusUpdateOrder(order);

                                      setShowStatusModal(true);

                                      // Close actions dropdown

                                      setBulkActions(bulkActions.filter(id => id !== order._id));

                                    }}

                                    className="w-full px-4 py-3 text-left hover:bg-gray-700/50 border-b border-gray-700 text-blue-400 font-medium"

                                  >

                                    {store?.storeType === 'digital' ? <PackageCheck className="w-4 h-4 inline mr-2" /> : <Truck className="w-4 h-4 inline mr-2" />}

                                    Update Status

                                  </button>

                                  <button

                                    onClick={() => handleDeleteOrder(order._id)}

                                    className="w-full px-4 py-3 text-left hover:bg-gray-700/50 text-red-500 font-bold"

                                  >

                                    <Trash2 className="w-4 h-4 inline mr-2" />

                                    Delete Order

                                  </button>
                                </>
                              )}

                              <button

                                onClick={() => {

                                  navigator.clipboard.writeText(order.orderId);

                                  toast.success('Order ID copied');

                                }}

                                className="w-full px-4 py-3 text-left hover:bg-gray-700/50"

                              >

                                <Copy className="w-4 h-4 inline mr-2" />

                                Copy Order ID

                              </button>

                            </div>

                          )}

                        </div>
                        )}

                      </div>

                    </td>

                  </tr>
                  );
                })

              ) : (

                <tr>

                  <td colSpan="5" className="px-6 py-12 text-center">

                    <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />

                    <p className="text-gray-400">No orders found</p>

                    {searchQuery || statusFilter !== 'all' || dateRange !== 'all' ? (

                      <button

                        onClick={() => {

                          setSearchQuery('');

                          setStatusFilter('all');

                          setDateRange('all');

                          setPaymentFilter('all');

                        }}

                        className="mt-2 text-sm text-purple-400 hover:text-purple-300"

                      >

                        Clear filters

                      </button>

                    ) : null}

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>



        {/* Pagination */}

        {totalPages > 1 && (

          <div className="px-6 py-4 border-t border-gray-800/50 flex items-center justify-between">

            <div className="text-sm text-gray-400">

              Page {currentPage} of {totalPages} • {filteredOrders.length} orders

            </div>

            <div className="flex items-center gap-2">

              <button

                disabled={currentPage === 1}

                onClick={() => setCurrentPage(prev => prev - 1)}

                className="p-2 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-700/50"

              >

                <ChevronLeft className="w-4 h-4" />

              </button>



              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {

                let pageNum;

                if (totalPages <= 5) {

                  pageNum = i + 1;

                } else if (currentPage <= 3) {

                  pageNum = i + 1;

                } else if (currentPage >= totalPages - 2) {

                  pageNum = totalPages - 4 + i;

                } else {

                  pageNum = currentPage - 2 + i;

                }



                return (

                  <button

                    key={pageNum}

                    onClick={() => setCurrentPage(pageNum)}

                    className={`w-8 h-8 rounded-lg ${currentPage === pageNum

                      ? 'bg-gradient-to-r from-purple-600 to-pink-600'

                      : 'bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50'

                      }`}

                  >

                    {pageNum}

                  </button>

                );

              })}



              <button

                disabled={currentPage === totalPages}

                onClick={() => setCurrentPage(prev => prev + 1)}

                className="p-2 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-700/50"

              >

                <ChevronRight className="w-4 h-4" />

              </button>

            </div>

          </div>

        )}

      </div>



      {/* Order Details Modal */}

      <AnimatePresence>

        {showOrderDetails && selectedOrder && (

          <>

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setShowOrderDetails(false)}

              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"

            />



            <motion.div

              initial={{ scale: 0.9, opacity: 0, y: 20 }}

              animate={{ scale: 1, opacity: 1, y: 0 }}

              exit={{ scale: 0.9, opacity: 0, y: 20 }}

              className="fixed inset-4 md:inset-8 lg:top-[5%] lg:left-1/2 lg:-translate-x-1/2 lg:w-full lg:max-w-4xl lg:h-auto lg:max-h-[90vh] overflow-y-auto bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl shadow-2xl z-50"

            >

              <div className="p-6">

                {/* Header */}

                <div className="flex items-center justify-between mb-6">

                  <div className="flex items-center gap-3">

                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 flex items-center justify-center">

                      <Package className="w-6 h-6 text-purple-400" />

                    </div>

                    <div>

                      <h2 className="text-xl font-bold">Order Details</h2>

                      <p className="text-sm text-gray-400">{selectedOrder.orderId}</p>

                    </div>

                  </div>

                  <button

                    onClick={() => setShowOrderDetails(false)}

                    className="p-2 hover:bg-gray-800/50 rounded-lg"

                  >

                    ✕

                  </button>

                </div>

                {/* Dropshipping Payment CTA for pending_store_payment orders */}
                {dsFulfillment.length > 0 && dsFulfillment.some(ds => ds.status === 'pending_store_payment') && (
                  <div className="mb-6 bg-orange-500/10 border-2 border-orange-500/40 rounded-xl p-5 animate-pulse-subtle">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="w-5 h-5 text-orange-400" />
                      <span className="text-base font-bold text-orange-300">ACTION REQUIRED — Payment Pending</span>
                    </div>
                    <p className="text-sm text-gray-300 mb-3">Pay the supplier cost with UPI/INR or wallet. If it is not paid in time, supplier fulfillment continues automatically.</p>
                    {dsFulfillment.filter(ds => ds.status === 'pending_store_payment').map((ds, i) => {
                      const deadline = ds.paymentDeadline ? new Date(ds.paymentDeadline) : null;
                      const remaining = deadline ? Math.max(0, deadline - Date.now()) : 0;
                      const hoursLeft = Math.floor(remaining / (1000 * 60 * 60));
                      const minsLeft = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                      return (
                        <div key={i} className="bg-gray-800/60 rounded-lg p-4 mb-2 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-400">Amount Due:</span>
                            <span className="text-white font-bold">₹{ds.totalAmount}</span>
                          </div>
                          {deadline && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-400">⏱ Time remaining:</span>
                              <span className={`font-medium ${hoursLeft < 12 ? 'text-red-400' : 'text-yellow-400'}`}>{hoursLeft}h {minsLeft}m</span>
                            </div>
                          )}
                          <button
                            onClick={() => setPaymentChoice({ ds, sourceOrderId: selectedOrder._id })}
                            className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
                          >
                            <CreditCard className="w-5 h-5" />
                            Pay Now — ₹{ds.totalAmount} via UPI/Inr
                          </button>
                          <p className="text-[10px] text-gray-500 text-center">After 72 hours, seller payment closes and supplier fulfillment continues automatically.</p>
                        </div>
                      );
                    })}
                  </div>
                )}


                {/* Order Info Grid */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

                  {/* Customer Info */}
                  <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">
                    <h3 className="font-bold mb-3 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Customer Information
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <MailIcon className="w-4 h-4 text-gray-400" />
                        <span>{selectedOrder.customer?.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span>{selectedOrder.customer?.name}</span>
                      </div>
                      {selectedOrder.customer?.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span>{selectedOrder.customer.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Order Summary */}
                  <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">
                    <h3 className="font-bold mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Order Summary
                    </h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Date:</span>
                        <span>{new Date(selectedOrder.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(selectedOrder.status)}`}>
                          {selectedOrder.status}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Payment:</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${getPaymentStatusColor(selectedOrder.paymentStatus)}`}>
                          {selectedOrder.paymentStatus}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t border-gray-700/50">
                        <span>Total:</span>
                        <span>${selectedOrder.total?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address (New Section) */}
                  {selectedOrder.shippingAddress && (
                    <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4 md:col-span-2">
                      <h3 className="font-bold mb-3 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Shipping Address
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-gray-400 text-xs uppercase mb-1">Recipient</p>
                          <p className="font-medium">{selectedOrder.shippingAddress.fullName}</p>
                          <p className="text-gray-400 text-sm mt-1">{selectedOrder.shippingAddress.phoneNumber}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-xs uppercase mb-1">Details</p>
                          <p className="text-sm">
                            {selectedOrder.shippingAddress.addressLine1}
                            {selectedOrder.shippingAddress.addressLine2 ? `, ${selectedOrder.shippingAddress.addressLine2}` : ''}
                          </p>
                          <p className="text-sm mt-0.5">
                            {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pincode}
                          </p>
                          <p className="text-sm text-gray-400 mt-1">{selectedOrder.shippingAddress.country}</p>
                        </div>
                      </div>
                    </div>
                  )}

                </div>



                {/* Items List */}

                <div className="mb-6">

                  <h3 className="font-bold mb-3">Order Items ({selectedOrder.items.length})</h3>

                  <div className="space-y-3">

                    {selectedOrder.items.map((item, index) => (

                      <div key={index} className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">

                        <div className="flex items-center justify-between">

                          <div className="flex items-center gap-3">

                            <div className="w-10 h-10 rounded-lg bg-gray-900/50 flex items-center justify-center">

                              <Package className="w-5 h-5 text-gray-400" />

                            </div>

                            <div>

                              <div className="font-medium">{item.name}</div>

                              <div className="text-sm text-gray-400">

                                ${item.price} × {item.quantity} = ${(item.price * item.quantity).toFixed(2)}

                              </div>

                            </div>

                          </div>



                          <div className="flex items-center gap-3">

                            {item.inventoryAssigned ? (

                              <div className="flex items-center gap-1 text-green-400 text-sm">

                                <CheckCircle className="w-4 h-4" />

                                Delivered

                              </div>

                            ) : (

                              <div className="flex items-center gap-1 text-yellow-400 text-sm">

                                <Clock className="w-4 h-4" />

                                Pending

                              </div>

                            )}

                          </div>

                        </div>



                        {/* Inventory Details */}

                        {item.inventoryAssigned && item.deliveryDetails && (

                          <div className="mt-3 pt-3 border-t border-gray-700/30">

                            <h4 className="text-sm font-medium mb-2">Delivery Details:</h4>

                            <div className="bg-gray-900/50 p-3 rounded-lg">

                              <pre className="text-sm font-mono whitespace-pre-wrap">

                                {item.deliveryDetails.credentials}

                              </pre>

                              <div className="text-xs text-gray-400 mt-2">

                                Delivered: {new Date(item.deliveryDetails.deliveredAt).toLocaleString()}

                              </div>

                            </div>

                          </div>

                        )}

                        {/* Phase 3: Dropshipping Fulfillment Block */}
                        {dsFulfillment.length > 0 && dsFulfillment.some(ds => ds.items?.some(di => di.productName === item.name)) && (
                          <div className="mt-3 pt-3 border-t border-gray-700/30">
                            {dsFulfillment.filter(ds => ds.items?.some(di => di.productName === item.name)).map((ds, dsIdx) => {
                              const statusColors = { pending_store_payment: 'text-orange-400', auto_cancelled: 'text-red-400', processing: 'text-blue-400', shipped: 'text-orange-400', delivered: 'text-green-400', paid: 'text-teal-400' };
                              return (
                                <div key={dsIdx} className="bg-teal-500/5 border border-teal-500/20 rounded-lg p-3">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Truck className="w-4 h-4 text-teal-400" />
                                    <span className="text-sm font-medium text-teal-300">Fulfillment: Dropshipping</span>
                                  </div>
                                  <p className="text-xs text-gray-400 mb-2">Your order is assigned to the seller. You just chill — we'll handle delivery!</p>
                                  <div className="flex items-center gap-3 text-xs">
                                    <span className="text-gray-500">Status:</span>
                                    <span className={`font-medium capitalize ${statusColors[ds.status] || 'text-gray-400'}`}>{ds.status}</span>
                                  </div>
                                  {ds.tracking?.trackingNumber && (
                                    <div className="flex items-center gap-3 text-xs mt-1">
                                      <span className="text-gray-500">Tracking:</span>
                                      <span className="text-white font-mono">{ds.tracking.courierName} — {ds.tracking.trackingNumber}</span>
                                      <button
                                        onClick={() => { navigator.clipboard.writeText(ds.tracking.trackingNumber); toast.success('Tracking copied!'); }}
                                        className="text-teal-400 hover:text-teal-300"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                      </div>

                    ))}

                  </div>

                </div>



                {/* Actions */}

                <div className="flex flex-wrap gap-3">

                  <button

                    onClick={() => sendOrderEmail(selectedOrder, 'confirmation')}

                    className="px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-xl flex items-center gap-2"

                  >

                    <MailIcon className="w-4 h-4" />

                    Resend Confirmation

                  </button>



                  <button

                    onClick={() => {

                      navigator.clipboard.writeText(selectedOrder.orderId);

                      toast.success('Order ID copied');

                    }}

                    className="px-4 py-2 bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 rounded-xl flex items-center gap-2"

                  >

                    <Copy className="w-4 h-4" />

                    Copy Order ID

                  </button>



                  {selectedOrder.fulfillmentSource !== 'supplier' && selectedOrder.status !== 'completed' && (

                    <button

                      onClick={() => {

                        handleStatusUpdate(selectedOrder.orderId, 'completed');
                        setShowOrderDetails(false);
                      }}
                      className="px-4 py-2 bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-xl flex items-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Mark as Completed
                    </button>
                  )}
                  {selectedOrder.fulfillmentSource !== 'supplier' && selectedOrder.status !== 'cancelled' && (
                    <button
                      onClick={() => {
                        handleStatusUpdate(selectedOrder.orderId, 'cancelled');
                        setShowOrderDetails(false);
                      }}
                      className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl flex items-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}

      </AnimatePresence>

      <AnimatePresence>
        {paymentChoice && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPaymentChoice(null)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md bg-gray-950 border border-gray-800 rounded-xl p-5 z-[61] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Pay Supplier Cost</h3>
                  <p className="text-sm text-gray-400">Amount due: Rs {paymentChoice.ds.totalAmount}</p>
                </div>
                <button
                  onClick={() => setPaymentChoice(null)}
                  className="p-2 bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => payDropshippingOrder(paymentChoice.ds, paymentChoice.sourceOrderId)}
                  disabled={payingDropshipId === paymentChoice.ds._id}
                  className="w-full p-4 rounded-lg border border-orange-500/30 bg-orange-500/10 hover:bg-orange-500/15 text-left flex items-center gap-3 disabled:opacity-60"
                >
                  <CreditCard className="w-5 h-5 text-orange-400" />
                  <div>
                    <div className="font-semibold text-white">Pay with UPI / INR</div>
                    <div className="text-xs text-gray-400">Use Razorpay checkout</div>
                  </div>
                </button>

                <button
                  onClick={() => payDropshippingWithWallet(paymentChoice.ds, paymentChoice.sourceOrderId)}
                  disabled={payingDropshipId === paymentChoice.ds._id}
                  className="w-full p-4 rounded-lg border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/15 text-left flex items-center gap-3 disabled:opacity-60"
                >
                  <Wallet className="w-5 h-5 text-violet-400" />
                  <div>
                    <div className="font-semibold text-white">Pay with Wallet</div>
                    <div className="text-xs text-gray-400">
                      {store?.installedPlugins?.includes('account-funds')
                        ? 'Deduct from Account Funds balance'
                        : 'Install Account Funds plugin first'}
                    </div>
                  </div>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Status Update Modal */}
      <AnimatePresence>
        {showStatusModal && statusUpdateOrder && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowStatusModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:transform sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-full sm:max-w-md max-h-[90vh] overflow-y-auto bg-gray-900 border border-gray-800 rounded-2xl p-4 sm:p-6 z-50"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-white">Update Status</h3>
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="p-2 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
                >
                  <XCircle className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-gray-400 text-sm">
                  Select a new status for order <span className="text-white font-medium">#{statusUpdateOrder.orderId}</span>
                </p>

                <div className="grid grid-cols-1 gap-3">
                  {[
                    { val: 'pending', label: 'Pending', icon: Clock, color: 'text-orange-400', bg: 'bg-orange-500/10' },
                    { val: 'confirmed', label: 'Confirmed', icon: CheckCircle, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
                    { val: 'processing', label: 'Processing', icon: RefreshCw, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                    ...(store?.storeType !== 'digital' ? [
                      { val: 'shipped', label: 'Shipped', icon: Truck, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                      { val: 'out_for_delivery', label: 'Out for Delivery', icon: AlertCircle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                    ] : []),
                    { val: 'delivered', label: store?.storeType === 'digital' ? 'Delivered (Digital)' : 'Delivered', icon: store?.storeType === 'digital' ? PackageCheck : MapPin, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                    { val: 'completed', label: 'Completed', icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-500/10' },
                    { val: 'cancelled', label: 'Cancelled', icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
                  ].map((status) => (
                    <button
                      key={status.val}
                      onClick={() => {
                        handleStatusUpdate(statusUpdateOrder.orderId, status.val);
                        setShowStatusModal(false);
                      }}
                      className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${statusUpdateOrder.status === status.val
                          ? 'border-purple-500 bg-purple-500/10'
                          : 'border-gray-800 bg-gray-800/30 hover:bg-gray-800'
                        }`}
                    >
                      <div className={`p-2 rounded-lg ${status.bg}`}>
                        <status.icon className={`w-5 h-5 ${status.color}`} />
                      </div>
                      <div className="flex-1 text-left">
                        <span className="font-semibold text-white block">
                          {status.label}
                        </span>
                        {statusUpdateOrder.status === status.val && (
                          <span className="text-xs text-purple-400 uppercase tracking-wider font-bold">Current Status</span>
                        )}
                      </div>
                      {statusUpdateOrder.status === status.val && (
                        <CheckCircle className="w-5 h-5 text-purple-500" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <div className="mt-8">
        <OrderAnalytics store={store} />
      </div>
    </div >
  );
};
export default EnhancedOrdersDashboard;
