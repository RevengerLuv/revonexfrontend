import React, { useState, useEffect } from 'react';

import { motion } from 'framer-motion';

import { toast } from 'react-hot-toast';

import {

  History, CheckCircle, XCircle, Clock, AlertCircle,

  Download, Filter, Search, Calendar, TrendingUp,

  TrendingDown, Eye, FileText, Printer, Share,

  ChevronRight, ChevronDown, RefreshCw, DollarSign

} from 'lucide-react';

import jsPDF from 'jspdf';

import { autoTable } from 'jspdf-autotable';

import apiService from '../services/api';



const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: currency,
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



const formatDateForFileName = (date) => {

  return new Date(date).toISOString().split('T')[0];

};

const downloadCsv = (rows, fileName) => {
  const headers = Object.keys(rows[0] || {});
  const escapeCell = (value) => {
    const text = value === null || value === undefined ? '' : String(value);
    const safeText = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safeText.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map(row => headers.map(header => escapeCell(row[header])).join(','))
  ].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};



const WithdrawalHistory = ({ store }) => {

  const [loading, setLoading] = useState(true);

  const [withdrawals, setWithdrawals] = useState([]);

  const [filteredWithdrawals, setFilteredWithdrawals] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');

  const [filterStatus, setFilterStatus] = useState('all');

  const [dateRange, setDateRange] = useState('all');

  const [expandedId, setExpandedId] = useState(null);

  const [exporting, setExporting] = useState(false);



  // Fetch withdrawal history

  useEffect(() => {

    fetchWithdrawalHistory();

  }, [])

  // Replace the fetchWithdrawalHistory function with:

  // In WithdrawalHistory.jsx, update the fetchWithdrawalHistory function:

  // Add this function to your ProfileManagement.jsx (search for it or add it):



  // In WithdrawHistory.jsx, replace the fetchWithdrawalHistory function:



  const fetchWithdrawalHistory = async () => {

    setLoading(true);

    try {

      const token = localStorage.getItem('token');





      // CORRECT endpoint

      const response = await apiService.get('/api/withdrawals/user/history');



      if (response.data.success) {

        const data = response.data.data || [];



        setWithdrawals(data);

        setFilteredWithdrawals(data);

      } else {

        console.error('❌ Failed to fetch withdrawal history:', response.data.error);

        toast.error(response.data.error || 'Failed to fetch withdrawal history');

        setWithdrawals([]);

        setFilteredWithdrawals([]);

      }

    } catch (error) {

      console.error('❌ Error fetching withdrawal history:', error);

      toast.error('Failed to load withdrawal history');

      setWithdrawals([]);

      setFilteredWithdrawals([]);

    } finally {

      setLoading(false);

    }

  };

  // Then wherever you're calling fetchWithdrawalHistory in ProfileManagement.jsx,

  // make sure it's using this function

  // Filter withdrawals

  useEffect(() => {

    let filtered = withdrawals;



    // Filter by search term

    if (searchTerm) {

      filtered = filtered.filter(w =>

        w.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        w.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||

        w.phone?.includes(searchTerm)

      );

    }



    // Filter by status

    if (filterStatus !== 'all') {

      filtered = filtered.filter(w => w.status === filterStatus);

    }



    // Filter by date range

    if (dateRange !== 'all') {

      const now = new Date();

      let startDate;



      switch (dateRange) {

        case 'today':

          startDate = new Date(now.setHours(0, 0, 0, 0));

          break;

        case 'week':

          startDate = new Date(now.setDate(now.getDate() - 7));

          break;

        case 'month':

          startDate = new Date(now.setMonth(now.getMonth() - 1));

          break;

        case 'year':

          startDate = new Date(now.setFullYear(now.getFullYear() - 1));

          break;

        default:

          startDate = null;

      }



      if (startDate) {

        filtered = filtered.filter(w => new Date(w.createdAt) >= startDate);

      }

    }



    setFilteredWithdrawals(filtered);

  }, [searchTerm, filterStatus, dateRange, withdrawals]);



  const handleRefresh = () => {

    fetchWithdrawalHistory();

    toast.success('Withdrawal history refreshed');

  };



  const toggleExpand = (id) => {

    setExpandedId(expandedId === id ? null : id);

  };



  const getStatusColor = (status) => {

    switch (status) {

      case 'completed': return 'from-green-500 to-emerald-500';

      case 'rejected': return 'from-red-500 to-rose-500';

      case 'cancelled': return 'from-gray-500 to-gray-600';

      default: return 'from-yellow-500 to-amber-500';

    }

  };



  const getStatusIcon = (status) => {

    switch (status) {

      case 'completed': return <CheckCircle className="w-4 h-4" />;

      case 'rejected': return <XCircle className="w-4 h-4" />;

      case 'cancelled': return <XCircle className="w-4 h-4" />;

      default: return <AlertCircle className="w-4 h-4" />;

    }

  };



  const calculateStats = () => {
    const totalWithdrawals = withdrawals.length;
    const totalAmount = withdrawals.reduce((sum, w) => sum + (w.amount || 0), 0);
    const totalFees = withdrawals.reduce((sum, w) => sum + (w.serviceFee || 0), 0);
    const totalNet = withdrawals.reduce((sum, w) => sum + (w.netAmount || 0), 0);
    const completedCount = withdrawals.filter(w => w.status === 'completed').length;
    const successRate = totalWithdrawals > 0 ? (completedCount / totalWithdrawals) * 100 : 0;

    // Determine currency for totals
    const currencies = [...new Set(withdrawals.map(w => w.currency || 'INR'))];
    const displayCurrency = currencies.length === 1 ? currencies[0] : 'MIXED';

    return { totalWithdrawals, totalAmount, totalFees, totalNet, successRate, displayCurrency, completedCount };
  };



  // Export to PDF Function

  const exportToPDF = async () => {

    setExporting(true);

    try {

      const doc = new jsPDF();

      const pageWidth = doc.internal.pageSize.width;



      // Add header

      doc.setFontSize(20);

      doc.setTextColor(40, 40, 40);

      doc.text('Withdrawal History Report', pageWidth / 2, 20, { align: 'center' });



      doc.setFontSize(12);

      doc.text(`Store: ${store.storeName}`, 20, 35);

      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 20, 35, { align: 'right' });



      // Add summary
      const stats = calculateStats();
      doc.setFontSize(14);
      doc.text('Summary', 20, 50);

      doc.setFontSize(10);
      doc.text(`Total Withdrawals: ${stats.totalWithdrawals}`, 20, 60);
      doc.text(`Total Amount: ${stats.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(stats.totalAmount, stats.displayCurrency)}`, 20, 67);
      doc.text(`Platform Fees: ${stats.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(stats.totalFees, stats.displayCurrency)}`, 20, 74);
      doc.text(`Total Net Received: ${stats.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(stats.totalNet, stats.displayCurrency)}`, 20, 81);
      doc.text(`Success Rate: ${stats.successRate.toFixed(1)}%`, 20, 88);

      // Add table
      const tableData = filteredWithdrawals.map(w => [
        w.transactionId || 'N/A',
        formatCurrency(w.amount || 0, w.currency),
        formatCurrency(w.netAmount || 0, w.currency),
        w.status?.toUpperCase() || 'N/A',
        w.paymentMethod?.toUpperCase() || 'N/A',
        formatDate(w.createdAt)
      ]);

      autoTable(doc, {
        startY: 100,
        head: [['Transaction ID', 'Amount', 'Net Amount', 'Status', 'Method', 'Date']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [41, 128, 185] },
        margin: { top: 10 }
      });

      // Save PDF
      const fileName = `withdrawal_history_${store.storeName}_${formatDateForFileName(new Date())}.pdf`;
      doc.save(fileName);
      toast.success('PDF exported successfully');
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error('Failed to export PDF');
    } finally {
      setExporting(false);
    }
  };

  // Export to CSV Function
  const exportToCSV = () => {
    setExporting(true);
    try {
      const data = filteredWithdrawals.map(w => ({
        'Transaction ID': w.transactionId || 'N/A',
        'Amount': w.amount || 0,
        'Service Fee': w.serviceFee || 0,
        'Net Payout Amount': w.netAmount || 0, // Changed from 'Net Amount'
        'Status': w.status || 'N/A',
        'Payment Method': w.paymentMethod || 'N/A',
        'Recipient Name': w.fullName || 'N/A',
        'Phone': w.phone || 'N/A',
        'Request Date': formatDate(w.createdAt),
        'Completion Date': w.completedAt ? formatDate(w.completedAt) : 'N/A',
        'Notes': w.notes || ''
      }));

      const fileName = `withdrawal_history_${store.storeName}_${formatDateForFileName(new Date())}.csv`;
      downloadCsv(data, fileName);
      toast.success('CSV exported successfully');
    } catch (error) {
      console.error('CSV export error:', error);
      toast.error('Failed to export CSV');
    } finally {
      setExporting(false);
    }
  };

  // Generate Invoice PDF
  const generateInvoice = (withdrawal) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;

    // Header
    doc.setFontSize(24);
    doc.setTextColor(33, 150, 243);
    doc.text('REVONEX', 20, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Invoice', pageWidth - 20, 20, { align: 'right' });

    // Store Info
    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);
    doc.text('Bill To:', 20, 40);
    doc.setFontSize(10);
    doc.text(store.storeName, 20, 47);
    doc.text(store.ownerName || '', 20, 54);
    doc.text(store.contactInfo || '', 20, 61);

    // Invoice Details
    doc.setFontSize(12);
    doc.text('Invoice Details', pageWidth - 60, 40);
    doc.setFontSize(10);
    doc.text(`Invoice #: ${withdrawal.transactionId || 'N/A'}`, pageWidth - 60, 47);
    doc.text(`Date: ${formatDate(withdrawal.createdAt)}`, pageWidth - 60, 54);
    doc.text(`Status: ${withdrawal.status?.toUpperCase() || 'N/A'}`, pageWidth - 60, 61);

    // Items Table
    autoTable(doc, {
      startY: 80,
      head: [['Description', 'Amount']],
      body: [
        ['Withdrawal Amount', formatCurrency(withdrawal.amount || 0, withdrawal.currency)],
        ['Service Fee', formatCurrency(withdrawal.serviceFee || 0, withdrawal.currency)],
        ['Net Payout Amount', formatCurrency(withdrawal.netAmount || 0, withdrawal.currency)]
      ],
      theme: 'striped',
      headStyles: { fillColor: [41, 128, 185] }
    });

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('Thank you for using Revonex', pageWidth / 2, doc.internal.pageSize.height - 20, { align: 'center' });
    doc.text('This is an auto-generated invoice', pageWidth / 2, doc.internal.pageSize.height - 15, { align: 'center' });

    const fileName = `invoice_${withdrawal.transactionId || 'invoice'}.pdf`;
    doc.save(fileName);
    toast.success('Invoice generated successfully');
  };

  // Print Receipt
  const printReceipt = (withdrawal) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Withdrawal Receipt - ${withdrawal.transactionId}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .company-name { color: #2196F3; font-size: 24px; font-weight: bold; }
            .receipt-title { margin-top: 20px; font-size: 18px; }
            .details { margin: 30px 0; }
            .detail-row { display: flex; justify-content: space-between; margin: 8px 0; }
            .total { font-weight: bold; font-size: 16px; margin-top: 20px; border-top: 2px solid #333; padding-top: 10px; }
            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
            @media print {
              body { padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-name">REVONEX</div>
            <div class="receipt-title">WITHDRAWAL RECEIPT</div>
          </div>
          
          <div class="details">
            <div class="detail-row">
              <span>Transaction ID:</span>
              <span>${withdrawal.transactionId || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span>Date:</span>
              <span>${formatDate(withdrawal.createdAt)}</span>
            </div>
            <div class="detail-row">
              <span>Status:</span>
              <span>${withdrawal.status?.toUpperCase() || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span>Payment Method:</span>
              <span>${withdrawal.paymentMethod?.toUpperCase() || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span>Recipient:</span>
              <span>${withdrawal.fullName || 'N/A'}</span>
            </div>
            <div class="detail-row">
              <span>Phone:</span>
              <span>${withdrawal.phone || 'N/A'}</span>
            </div>
          </div>
          
          <div class="details">
            <div class="detail-row">
              <span>Requested Amount:</span>
              <span>${formatCurrency(withdrawal.amount || 0, withdrawal.currency)}</span>
            </div>
            <div class="detail-row">
              <span>Platform Fees:</span>
              <span>${formatCurrency(withdrawal.serviceFee || 0, withdrawal.currency)}</span>
            </div>
            <div class="total detail-row">
              <span>Net Payout:</span>
              <span>${formatCurrency(withdrawal.netAmount || 0, withdrawal.currency)}</span>
            </div>
          </div>
          
          <div class="footer">
            <p>This receipt is auto-generated by Revonex</p>
            <p>Thank you for your business!</p>
          </div>

          

          <div class="no-print" style="margin-top: 30px; text-align: center;">

            <button onclick="window.print()" style="padding: 10px 20px; background: #2196F3; color: white; border: none; border-radius: 5px; cursor: pointer;">

              Print Receipt

            </button>

            <button onclick="window.close()" style="padding: 10px 20px; background: #666; color: white; border: none; border-radius: 5px; cursor: pointer; margin-left: 10px;">

              Close

            </button>

          </div>

          

          <script>

            window.onload = function() {

              setTimeout(() => {

                window.print();

              }, 500);

            };

          </script>

        </body>

      </html>

    `);

    printWindow.document.close();

  };



  const totals = calculateStats();



  if (loading) {

    return (

      <div className="p-6">

        <div className="flex items-center justify-center min-h-[400px]">

          <div className="text-center">

            <div className="relative">

              <div className="w-20 h-20 border-4 border-purple-600/20 rounded-full"></div>

              <div className="w-20 h-20 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

            </div>

            <p className="text-gray-400 mt-4 text-lg">Loading withdrawal history...</p>

          </div>

        </div>

      </div>

    );

  }



  return (

    <div className="p-6">

      <div className="max-w-7xl mx-auto">

        {/* Header */}

        <div className="mb-8">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

            <div>

              <h1 className="text-3xl font-bold mb-2">Withdrawal History</h1>

              <p className="text-gray-400">Complete record of all your withdrawal transactions</p>

            </div>

            <div className="flex items-center gap-3">

              <motion.button

                whileHover={{ scale: 1.05 }}

                whileTap={{ scale: 0.95 }}

                onClick={handleRefresh}

                className="p-3 rounded-2xl bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700/50"

                title="Refresh"

              >

                <RefreshCw className="w-5 h-5" />

              </motion.button>

            </div>

          </div>



          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
              <div className="text-sm text-gray-400">Total Transactions</div>
              <div className="text-2xl font-bold">{totals.totalWithdrawals}</div>
            </div>
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
              <div className="text-sm text-gray-400">Total Amount</div>
              <div className="text-2xl font-bold">{totals.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(totals.totalAmount, totals.displayCurrency)}</div>
            </div>
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
              <div className="text-sm text-gray-400">Platform Fees</div>
              <div className="text-2xl font-bold text-red-400">{totals.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(totals.totalFees, totals.displayCurrency)}</div>
            </div>
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
              <div className="text-sm text-gray-400">Net Received</div>
              <div className="text-2xl font-bold text-green-400">{totals.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(totals.totalNet, totals.displayCurrency)}</div>
            </div>
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
              <div className="text-sm text-gray-400">Success Rate</div>
              <div className="text-2xl font-bold text-purple-400">{totals.successRate.toFixed(1)}%</div>
            </div>
          </div>

        </div>



        {/* Filters */}

        <div className="mb-6">

          <div className="flex flex-col md:flex-row gap-4">

            <div className="flex-1">

              <div className="relative">

                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />

                <input

                  type="text"

                  placeholder="Search by transaction ID, name, or phone..."

                  value={searchTerm}

                  onChange={(e) => setSearchTerm(e.target.value)}

                  className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

                />

              </div>

            </div>



            <div className="flex items-center gap-4">

              <select

                value={filterStatus}

                onChange={(e) => setFilterStatus(e.target.value)}

                className="px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

              >

                <option value="all">All Status</option>

                <option value="completed">Completed</option>

                <option value="rejected">Rejected</option>

                <option value="cancelled">Cancelled</option>

              </select>



              <select

                value={dateRange}

                onChange={(e) => setDateRange(e.target.value)}

                className="px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"

              >

                <option value="all">All Time</option>

                <option value="today">Today</option>

                <option value="week">Last 7 Days</option>

                <option value="month">Last 30 Days</option>

                <option value="year">Last Year</option>

              </select>

            </div>

          </div>

        </div>



        {/* Withdrawals Table */}

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl overflow-hidden">

          <div className="px-6 py-4 border-b border-gray-800/50 flex items-center justify-between">

            <h2 className="text-xl font-bold">Transaction History</h2>

            <span className="text-sm text-gray-400">

              Showing {filteredWithdrawals.length} of {withdrawals.length} transactions

            </span>

          </div>



          {filteredWithdrawals.length === 0 ? (

            <div className="p-12 text-center">

              <History className="w-16 h-16 mx-auto mb-4 opacity-50" />

              <h3 className="text-xl font-bold mb-2">No Withdrawal History</h3>

              <p className="text-gray-400">No withdrawal transactions found for the selected filters</p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="bg-gradient-to-r from-gray-900/50 to-transparent">

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Transaction ID</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Amount</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Date</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-gray-800/30">

                  {filteredWithdrawals.map((withdrawal) => (

                    <React.Fragment key={withdrawal._id}>

                      <tr className="hover:bg-gradient-to-r hover:from-gray-800/10 hover:to-transparent transition-colors duration-300">

                        <td className="px-6 py-4">

                          <div>

                            <code className="text-sm font-mono text-cyan-400">{withdrawal.transactionId || 'N/A'}</code>

                            <div className="text-xs text-gray-500 mt-1">{withdrawal.paymentMethod?.toUpperCase() || 'N/A'}</div>

                          </div>

                        </td>

                        <td className="px-6 py-4">

                          <div>

                            <div className="font-bold">{formatCurrency(withdrawal.amount || 0, withdrawal.currency)}</div>

                            <div className="text-xs text-gray-500">

                              Net: {formatCurrency(withdrawal.netAmount || 0, withdrawal.currency)}

                            </div>

                          </div>

                        </td>

                        <td className="px-6 py-4">

                          <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit bg-gradient-to-r ${getStatusColor(withdrawal.status)}/20 text-white border border-${getStatusColor(withdrawal.status).split('-')[1]}-500/30`}>

                            {getStatusIcon(withdrawal.status)}

                            {withdrawal.status?.charAt(0).toUpperCase() + withdrawal.status?.slice(1) || 'Unknown'}

                          </span>

                          {withdrawal.rejectionReason && (

                            <div className="text-xs text-red-400 mt-1 truncate max-w-[200px]">

                              {withdrawal.rejectionReason}

                            </div>

                          )}

                        </td>

                        <td className="px-6 py-4">

                          <div className="text-sm">{formatDate(withdrawal.createdAt)}</div>

                          {withdrawal.completedAt && (

                            <div className="text-xs text-gray-500">

                              Completed: {formatDate(withdrawal.completedAt)}

                            </div>

                          )}

                        </td>

                        <td className="px-6 py-4">

                          <div className="flex items-center gap-2">

                            <motion.button

                              whileHover={{ scale: 1.1 }}

                              whileTap={{ scale: 0.9 }}

                              onClick={() => toggleExpand(withdrawal._id)}

                              className="p-2 rounded-lg bg-gradient-to-r from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20 transition-all border border-blue-500/20"

                              title="View Details"

                            >

                              {expandedId === withdrawal._id ? (

                                <ChevronDown className="w-4 h-4 text-blue-400" />

                              ) : (

                                <Eye className="w-4 h-4 text-blue-400" />

                              )}

                            </motion.button>

                            <motion.button

                              whileHover={{ scale: 1.1 }}

                              whileTap={{ scale: 0.9 }}

                              onClick={() => generateInvoice(withdrawal)}

                              className="p-2 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-600/10 hover:from-green-500/20 hover:to-emerald-600/20 transition-all border border-green-500/20"

                              title="Download Invoice"

                            >

                              <Download className="w-4 h-4 text-green-400" />

                            </motion.button>

                            <motion.button

                              whileHover={{ scale: 1.1 }}

                              whileTap={{ scale: 0.9 }}

                              onClick={() => printReceipt(withdrawal)}

                              className="p-2 rounded-lg bg-gradient-to-r from-purple-500/10 to-pink-600/10 hover:from-purple-500/20 hover:to-pink-600/20 transition-all border border-purple-500/20"

                              title="Print Receipt"

                            >

                              <Printer className="w-4 h-4 text-purple-400" />

                            </motion.button>

                          </div>

                        </td>

                      </tr>



                      {/* Expanded Details */}

                      {expandedId === withdrawal._id && (

                        <tr>

                          <td colSpan="5" className="px-6 py-4 bg-gradient-to-r from-gray-900/20 to-transparent">

                            <motion.div

                              initial={{ opacity: 0, height: 0 }}

                              animate={{ opacity: 1, height: 'auto' }}

                              exit={{ opacity: 0, height: 0 }}

                              className="overflow-hidden"

                            >

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-gradient-to-r from-gray-800/20 to-transparent border border-gray-700/30">

                                <div>

                                  <h4 className="font-semibold mb-3 flex items-center gap-2">

                                    <DollarSign className="w-4 h-4" />

                                    Transaction Details

                                  </h4>

                                  <div className="space-y-2">

                                    <div className="flex justify-between">

                                      <span>Transaction ID:</span>

                                      <code>{withdrawal.transactionId || 'N/A'}</code>

                                    </div>

                                    <div className="flex justify-between">

                                      <span>Status:</span>

                                      <span className={`font-semibold ${withdrawal.status === 'completed' ? 'text-green-400' :

                                        withdrawal.status === 'rejected' ? 'text-red-400' :

                                          'text-yellow-400'

                                        }`}>

                                        {withdrawal.status?.toUpperCase() || 'UNKNOWN'}

                                      </span>

                                    </div>

                                    <div className="flex justify-between">

                                      <span>Payment Method:</span>

                                      <span>{withdrawal.paymentMethod?.toUpperCase() || 'N/A'}</span>

                                    </div>

                                    <div className="flex justify-between">

                                      <span>Request Date:</span>

                                      <span>{formatDate(withdrawal.createdAt)}</span>

                                    </div>

                                    {withdrawal.completedAt && (

                                      <div className="flex justify-between">

                                        <span>Completion Date:</span>

                                        <span>{formatDate(withdrawal.completedAt)}</span>

                                      </div>

                                    )}

                                  </div>

                                </div>



                                <div>

                                  <h4 className="font-semibold mb-3 flex items-center gap-2">

                                    <TrendingUp className="w-4 h-4" />

                                    Amount Breakdown

                                  </h4>

                                  <div className="space-y-2">

                                    <div className="flex justify-between">

                                      <span>Gross Amount:</span>

                                      <span className="font-bold">{formatCurrency(withdrawal.amount || 0, withdrawal.currency)}</span>

                                    </div>

                                    <div className="flex justify-between">

                                      <span>Service Fee (20%):</span>

                                      <span className="text-red-400">{formatCurrency(withdrawal.serviceFee || 0, withdrawal.currency)}</span>

                                    </div>

                                    <div className="h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"></div>

                                    <div className="flex justify-between text-lg">

                                      <span>Net Received:</span>

                                      <span className="font-bold text-green-400">{formatCurrency(withdrawal.netAmount || 0, withdrawal.currency)}</span>

                                    </div>

                                  </div>

                                </div>



                                {/* Additional Information */}

                                <div className="md:col-span-2">

                                  <h4 className="font-semibold mb-3">Additional Information</h4>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                    <div>

                                      <div className="text-sm text-gray-400 mb-1">Recipient Details</div>

                                      <div className="space-y-1">

                                        <div className="flex justify-between">

                                          <span>Name:</span>

                                          <span>{withdrawal.fullName || 'N/A'}</span>

                                        </div>

                                        <div className="flex justify-between">

                                          <span>Phone:</span>

                                          <span>{withdrawal.phone || 'N/A'}</span>

                                        </div>

                                        {withdrawal.paymentMethod === 'crypto' && (

                                          <div className="flex justify-between">

                                            <span>Crypto:</span>

                                            <span className="font-bold text-orange-400">{withdrawal.cryptoCoin} - {withdrawal.cryptoAddress}</span>

                                          </div>

                                        )}

                                        {withdrawal.paymentMethod === 'upi' && (

                                          <div className="flex justify-between">

                                            <span>UPI ID:</span>

                                            <code>{withdrawal.upiId || 'N/A'}</code>

                                          </div>

                                        )}

                                        {withdrawal.paymentMethod === 'bank' && (

                                          <>

                                            <div className="flex justify-between">

                                              <span>Bank Account:</span>

                                              <code>{withdrawal.bankAccount || 'N/A'}</code>

                                            </div>

                                            <div className="flex justify-between">

                                              <span>IFSC Code:</span>

                                              <code>{withdrawal.ifscCode || 'N/A'}</code>

                                            </div>

                                          </>

                                        )}

                                      </div>

                                    </div>



                                    <div>

                                      <div className="text-sm text-gray-400 mb-1">Notes & Remarks</div>

                                      <div className="p-3 rounded-lg bg-gray-800/30">

                                        {withdrawal.notes ? (

                                          <p className="text-sm">{withdrawal.notes}</p>

                                        ) : (

                                          <p className="text-sm text-gray-500 italic">No additional notes</p>

                                        )}

                                        {withdrawal.rejectionReason && (

                                          <p className="text-sm text-red-400 mt-2">

                                            <strong>Rejection Reason:</strong> {withdrawal.rejectionReason}

                                          </p>

                                        )}

                                      </div>

                                    </div>

                                  </div>

                                </div>

                              </div>

                            </motion.div>

                          </td>

                        </tr>

                      )}

                    </React.Fragment>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>



        {/* Summary and Export */}

        <div className="mt-6 flex flex-col md:flex-row gap-6">

          <div className="flex-1 bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-6">
            <h3 className="font-bold mb-4">Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Total Transactions:</span>
                <span className="font-bold">{totals.totalWithdrawals}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Amount:</span>
                <span className="font-bold">{totals.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(totals.totalAmount, totals.displayCurrency)}</span>
              </div>
              <div className="flex justify-between">
                <span>Total Platform Fees:</span>
                <span className="text-red-400">{totals.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(totals.totalFees, totals.displayCurrency)}</span>
              </div>
              <div className="h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"></div>
              <div className="flex justify-between text-lg">
                <span>Total Received:</span>
                <span className="font-bold text-green-400">{totals.displayCurrency === 'MIXED' ? 'Mixed' : formatCurrency(totals.totalNet, totals.displayCurrency)}</span>
              </div>
            </div>
          </div>



          <div className="flex flex-col gap-3">

            <motion.button

              whileHover={{ scale: 1.02 }}

              whileTap={{ scale: 0.98 }}

              onClick={exportToPDF}

              disabled={exporting || filteredWithdrawals.length === 0}

              className="px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"

            >

              {exporting ? (

                <RefreshCw className="w-4 h-4 animate-spin" />

              ) : (

                <Download className="w-4 h-4" />

              )}

              {exporting ? 'Exporting...' : 'Export to PDF'}

            </motion.button>



            <motion.button

              whileHover={{ scale: 1.02 }}

              whileTap={{ scale: 0.98 }}

              onClick={exportToCSV}

              disabled={exporting || filteredWithdrawals.length === 0}

              className="px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"

            >

              {exporting ? (

                <RefreshCw className="w-4 h-4 animate-spin" />

              ) : (

                <FileText className="w-4 h-4" />

              )}

              {exporting ? 'Exporting...' : 'Export CSV'}

            </motion.button>



            <motion.button

              whileHover={{ scale: 1.02 }}

              whileTap={{ scale: 0.98 }}

              onClick={handleRefresh}

              className="px-6 py-4 bg-gray-800/50 border border-gray-700/50 rounded-xl font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"

            >

              <RefreshCw className="w-4 h-4" />

              Refresh Data

            </motion.button>

          </div>

        </div>

      </div>
    </div>
  );
};



export default WithdrawalHistory;
