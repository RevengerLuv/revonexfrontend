import React, { useState, useEffect } from 'react';

import { motion } from 'framer-motion';

import { toast } from 'react-hot-toast';

import apiService from '../services/api';

import {

  Clock, AlertCircle, CheckCircle, XCircle, Eye,

  Download, Filter, Search, RefreshCw, FileText,

  DollarSign, Calendar, Shield, MoreVertical,

  ChevronRight, ChevronDown, TrendingDown, Printer

} from 'lucide-react';

import jsPDF from 'jspdf';

import { autoTable } from 'jspdf-autotable';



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



const PendingWithdrawals = ({ store }) => {

  const [loading, setLoading] = useState(true);

  const [withdrawals, setWithdrawals] = useState([]);

  const [filteredWithdrawals, setFilteredWithdrawals] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');

  const [filterStatus, setFilterStatus] = useState('all');

  const [expandedId, setExpandedId] = useState(null);

  const [exporting, setExporting] = useState(false);

  // const [pendingWithdrawals, setPendingWithdrawals] = useState([]);



  // Fetch pending withdrawals

  useEffect(() => {

    fetchPendingWithdrawals();

  }, []);

  // Replace the fetchPendingWithdrawals function with:

  const fetchPendingWithdrawals = async () => {

    setLoading(true);

    try {





      const response = await apiService.get('/api/withdrawals/user/pending');



      if (response.data.success) {

        const data = response.data.data || [];



        setWithdrawals(data); // This should be setWithdrawals, not setPendingWithdrawals

        setFilteredWithdrawals(data);

      } else {

        console.error('❌ Failed to fetch pending withdrawals:', response.data.error);

        toast.error(response.data.error || 'Failed to fetch pending withdrawals');

        setWithdrawals([]);

        setFilteredWithdrawals([]);

      }

    } catch (error) {

      console.error('❌ Error fetching withdrawals:', error);

      toast.error('Failed to load pending withdrawals');

      setWithdrawals([]);

      setFilteredWithdrawals([]);

    } finally {

      setLoading(false);

    }

  };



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



    setFilteredWithdrawals(filtered);

  }, [searchTerm, filterStatus, withdrawals]);



  const handleRefresh = () => {

    fetchPendingWithdrawals();

    toast.success('Pending withdrawals refreshed');

  };



  const toggleExpand = (id) => {

    setExpandedId(expandedId === id ? null : id);

  };



  const getStatusColor = (status) => {

    switch (status) {

      case 'pending': return 'from-yellow-500 to-amber-500';

      case 'processing': return 'from-blue-500 to-cyan-500';

      case 'approved': return 'from-green-500 to-emerald-500';

      case 'rejected': return 'from-red-500 to-rose-500';

      case 'completed': return 'from-purple-500 to-pink-500';

      default: return 'from-gray-500 to-gray-600';

    }

  };



  const getStatusIcon = (status) => {

    switch (status) {

      case 'pending': return <Clock className="w-4 h-4" />;

      case 'processing': return <RefreshCw className="w-4 h-4" />;

      case 'approved': return <CheckCircle className="w-4 h-4" />;

      case 'rejected': return <XCircle className="w-4 h-4" />;

      case 'completed': return <CheckCircle className="w-4 h-4" />;

      default: return <AlertCircle className="w-4 h-4" />;

    }

  };



  const getStatusText = (status) => {

    switch (status) {

      case 'pending': return 'Pending Review';

      case 'processing': return 'Processing';

      case 'approved': return 'Approved';

      case 'rejected': return 'Rejected';

      case 'completed': return 'Completed';

      default: return status;

    }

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

      doc.text('Pending Withdrawals Report', pageWidth / 2, 20, { align: 'center' });



      doc.setFontSize(12);

      doc.text(`Store: ${store.storeName}`, 20, 35);

      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - 20, 35, { align: 'right' });



      // Add summary

      const totals = calculateTotals();

      doc.setFontSize(14);

      doc.text('Summary', 20, 50);



      doc.setFontSize(10);

      doc.text(`Total Pending Requests: ${withdrawals.length}`, 20, 60);

      let yPos = 67;
      Object.entries(totals).forEach(([curr, data]) => {
        if (data.total > 0) {
          doc.text(`${curr} Summary:`, 20, yPos);
          doc.text(`  - Amount: ${formatCurrency(data.total, curr)}`, 20, yPos + 7);
          doc.text(`  - Fees: ${formatCurrency(data.totalFees, curr)}`, 20, yPos + 14);
          doc.text(`  - Net: ${formatCurrency(data.totalNet, curr)}`, 20, yPos + 21);
          yPos += 28;
        }
      });



      // Add table

      const tableData = filteredWithdrawals.map(w => [
        w.transactionId || 'N/A',
        formatCurrency(w.amount || 0, w.currency),
        formatCurrency(w.netAmount || 0, w.currency),
        getStatusText(w.status),
        w.paymentMethod?.toUpperCase() || 'N/A',
        formatDate(w.createdAt)
      ]);



      autoTable(doc, {

        startY: 100,

        head: [['Transaction ID', 'Amount', 'Net Amount', 'Status', 'Method', 'Request Date']],

        body: tableData,

        theme: 'striped',

        headStyles: { fillColor: [41, 128, 185] },

        margin: { top: 10 }

      });



      // Save PDF

      const fileName = `pending_withdrawals_${store.storeName}_${formatDateForFileName(new Date())}.pdf`;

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

        'Net Amount': w.netAmount || 0,

        'Status': getStatusText(w.status),

        'Payment Method': w.paymentMethod || 'N/A',

        'Recipient Name': w.fullName || 'N/A',

        'Phone': w.phone || 'N/A',

        'Request Date': formatDate(w.createdAt),

        'Notes': w.notes || ''

      }));


      const fileName = `pending_withdrawals_${store.storeName}_${formatDateForFileName(new Date())}.csv`;

      downloadCsv(data, fileName);

      toast.success('CSV exported successfully');

    } catch (error) {

      console.error('CSV export error:', error);

      toast.error('Failed to export CSV');

    } finally {

      setExporting(false);

    }

  };



  // Generate Request Invoice

  const generateRequestInvoice = (withdrawal) => {

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.width;



    // Header

    doc.setFontSize(24);

    doc.setTextColor(33, 150, 243);

    doc.text('REVONEX', 20, 20);



    doc.setFontSize(10);

    doc.setTextColor(100, 100, 100);

    doc.text('Withdrawal Request', pageWidth - 20, 20, { align: 'right' });



    // Store Info

    doc.setFontSize(12);

    doc.setTextColor(40, 40, 40);

    doc.text('Request From:', 20, 40);

    doc.setFontSize(10);

    doc.text(store.storeName, 20, 47);

    doc.text(store.ownerName || '', 20, 54);

    doc.text(store.contactInfo || '', 20, 61);



    // Request Details

    doc.setFontSize(12);

    doc.text('Request Details', pageWidth - 60, 40);

    doc.setFontSize(10);

    doc.text(`Request #: ${withdrawal.transactionId || 'N/A'}`, pageWidth - 60, 47);

    doc.text(`Date: ${formatDate(withdrawal.createdAt)}`, pageWidth - 60, 54);

    doc.text(`Status: ${getStatusText(withdrawal.status)}`, pageWidth - 60, 61);



    // Items Table

    autoTable(doc, {

      startY: 80,

      head: [['Description', 'Amount']],

      body: [

        ['Requested Amount', formatCurrency(withdrawal.amount || 0, withdrawal.currency)],
        ['Platform Fees', formatCurrency(withdrawal.serviceFee || 0, withdrawal.currency)],
        ['Net Payout Amount', formatCurrency(withdrawal.netAmount || 0, withdrawal.currency)]

      ],

      theme: 'striped',

      headStyles: { fillColor: [41, 128, 185] }

    });



    // Payment Details

    doc.setFontSize(12);

    const tableEndY = doc.lastAutoTable?.finalY || 80;

    doc.text('Payment Details', 20, tableEndY + 20);

    doc.setFontSize(10);



    const detailsY = tableEndY + 30;

    doc.text(`Method: ${withdrawal.paymentMethod?.toUpperCase() || 'N/A'}`, 20, detailsY);

    if (withdrawal.paymentMethod === 'upi') {

      doc.text(`UPI ID: ${withdrawal.upiId || 'N/A'}`, 20, detailsY + 7);

    } else if (withdrawal.paymentMethod === 'bank') {

      doc.text(`Account: ${withdrawal.bankAccount || 'N/A'}`, 20, detailsY + 7);

      doc.text(`IFSC: ${withdrawal.ifscCode || 'N/A'}`, 20, detailsY + 14);

    }



    // Footer

    doc.setFontSize(10);

    doc.setTextColor(100, 100, 100);

    doc.text('This is a withdrawal request invoice', pageWidth / 2, doc.internal.pageSize.height - 20, { align: 'center' });

    doc.text('Processing time: 1-3 business days', pageWidth / 2, doc.internal.pageSize.height - 15, { align: 'center' });



    const fileName = `withdrawal_request_${withdrawal.transactionId || 'request'}.pdf`;

    doc.save(fileName);

    toast.success('Request invoice generated');

  };



  // Print Request Receipt

  const printRequestReceipt = (withdrawal) => {

    const printWindow = window.open('', '_blank');

    printWindow.document.write(`

      <html>

        <head>

          <title>Withdrawal Request - ${withdrawal.transactionId}</title>

          <style>

            body { font-family: Arial, sans-serif; padding: 20px; }

            .header { text-align: center; margin-bottom: 30px; }

            .company-name { color: #2196F3; font-size: 24px; font-weight: bold; }

            .receipt-title { margin-top: 20px; font-size: 18px; }

            .details { margin: 30px 0; }

            .detail-row { display: flex; justify-content: space-between; margin: 8px 0; }

            .total { font-weight: bold; font-size: 16px; margin-top: 20px; border-top: 2px solid #333; padding-top: 10px; }

            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }

            .status { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; }

            .status-pending { background: #fef3c7; color: #92400e; }

            .status-processing { background: #dbeafe; color: #1e40af; }

            .status-approved { background: #d1fae5; color: #065f46; }

            @media print {

              body { padding: 0; }

              .no-print { display: none; }

            }

          </style>

        </head>

        <body>

          <div class="header">

            <div class="company-name">REVONEX</div>

            <div class="receipt-title">WITHDRAWAL REQUEST</div>

          </div>

          

          <div class="details">

            <div class="detail-row">

              <span>Request ID:</span>

              <span>${withdrawal.transactionId || 'N/A'}</span>

            </div>

            <div class="detail-row">

              <span>Date:</span>

              <span>${formatDate(withdrawal.createdAt)}</span>

            </div>

            <div class="detail-row">

              <span>Status:</span>

              <span class="status status-${withdrawal.status || 'pending'}">${getStatusText(withdrawal.status)}</span>

            </div>

            <div class="detail-row">

              <span>Payment Method:</span>

              <span>${withdrawal.paymentMethod?.toUpperCase() || 'N/A'}</span>

            </div>

            <div class="detail-row">

              <span>Recipient:</span>

              <span>${withdrawal.fullName || 'N/A'}</span>

            </div>

          </div>

          

          <div class="details">

            <div className="detail-row">
              <span>Requested Amount:</span>
              <span>${formatCurrency(withdrawal.amount || 0)}</span>
            </div>
            <div className="detail-row">
              <span>Platform Fees:</span>
              <span>${formatCurrency(withdrawal.serviceFee || 0)}</span>
            </div>
            <div className="total detail-row">
              <span>Net Payout:</span>
              <span>${formatCurrency(withdrawal.netAmount || 0)}</span>
            </div>

          </div>

          

          <div class="footer">

            <p>This request is being processed by Revonex</p>

            <p>Expected processing time: 1-3 business days</p>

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



  const calculateTotals = () => {
    // Group by currency
    const grouped = {};

    withdrawals.forEach(w => {
      const cur = w.currency || 'INR';
      if (!grouped[cur]) {
        grouped[cur] = { total: 0, totalFees: 0, totalNet: 0 };
      }
      grouped[cur].total += (w.amount || 0);
      grouped[cur].totalFees += (w.serviceFee || 0);
      grouped[cur].totalNet += (w.netAmount || 0);
    });

    return grouped;
  };



  const totals = calculateTotals();



  if (loading) {

    return (

      <div className="p-6">

        <div className="flex items-center justify-center min-h-[400px]">

          <div className="text-center">

            <div className="relative">

              <div className="w-20 h-20 border-4 border-purple-600/20 rounded-full"></div>

              <div className="w-20 h-20 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

            </div>

            <p className="text-gray-400 mt-4 text-lg">Loading withdrawals...</p>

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

              <h1 className="text-3xl font-bold mb-2">Pending Withdrawals</h1>

              <p className="text-gray-400">Monitor and track your withdrawal requests</p>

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



          {/* Stats Cards - Showing separate sections for INR and USD if both exist */}
          <div className="flex flex-col gap-6 mb-8">
            {Object.entries(totals).map(([cur, data]) => (
              <div key={cur} className="space-y-4">
                <h3 className="text-lg font-bold flex items-center gap-2 text-gray-300">
                  <DollarSign className="w-4 h-4" />
                  {cur} Pending Summary
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Total Pending ({cur})</div>
                    <div className="text-2xl font-bold">{data.total ? formatCurrency(data.total, cur) : formatCurrency(0, cur)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Total Fees</div>
                    <div className="text-2xl font-bold text-red-400">{formatCurrency(data.totalFees, cur)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Net Amount</div>
                    <div className="text-2xl font-bold text-green-400">{formatCurrency(data.totalNet, cur)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Request Count</div>
                    <div className="text-2xl font-bold text-blue-400">
                      {withdrawals.filter(w => (w.currency || 'INR') === cur).length}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {Object.keys(totals).length === 0 && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
                  <div className="text-sm text-gray-400">Total Pending</div>
                  <div className="text-2xl font-bold">{formatCurrency(0, 'INR')}</div>
                </div>
              </div>
            )}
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

                <option value="pending">Pending</option>

                <option value="processing">Processing</option>

                <option value="approved">Approved</option>

                <option value="rejected">Rejected</option>

              </select>

              <motion.button

                whileHover={{ scale: 1.05 }}

                whileTap={{ scale: 0.95 }}

                className="p-3 rounded-xl bg-gradient-to-r from-purple-600/20 to-pink-600/20 hover:from-purple-600/30 hover:to-pink-600/30 transition-all border border-purple-500/20"

              >

                <Filter className="w-5 h-5" />

              </motion.button>

            </div>

          </div>

        </div>



        {/* Withdrawals Table */}

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl overflow-hidden">

          <div className="px-6 py-4 border-b border-gray-800/50 flex items-center justify-between">

            <h2 className="text-xl font-bold">Withdrawal Requests</h2>

            <span className="text-sm text-gray-400">

              Showing {filteredWithdrawals.length} of {withdrawals.length} requests

            </span>

          </div>



          {filteredWithdrawals.length === 0 ? (

            <div className="p-12 text-center">

              <Clock className="w-16 h-16 mx-auto mb-4 opacity-50" />

              <h3 className="text-xl font-bold mb-2">No Pending Withdrawals</h3>

              <p className="text-gray-400">You don't have any pending withdrawal requests</p>

            </div>

          ) : (

            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="bg-gradient-to-r from-gray-900/50 to-transparent">

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Transaction</th>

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

                            <div className="text-xs text-gray-500 mt-1">{withdrawal.fullName || 'N/A'}</div>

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

                            {getStatusText(withdrawal.status)}

                          </span>

                        </td>

                        <td className="px-6 py-4">

                          <div className="text-sm">{formatDate(withdrawal.createdAt)}</div>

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

                              onClick={() => generateRequestInvoice(withdrawal)}

                              className="p-2 rounded-lg bg-gradient-to-r from-green-500/10 to-emerald-600/10 hover:from-green-500/20 hover:to-emerald-600/20 transition-all border border-green-500/20"

                              title="Download Invoice"

                            >

                              <Download className="w-4 h-4 text-green-400" />

                            </motion.button>

                            <motion.button

                              whileHover={{ scale: 1.1 }}

                              whileTap={{ scale: 0.9 }}

                              onClick={() => printRequestReceipt(withdrawal)}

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

                                    Amount Breakdown

                                  </h4>

                                  <div className="space-y-2">
                                    <div className="flex justify-between">
                                      <span>Requested Amount:</span>
                                      <span className="font-bold">{formatCurrency(withdrawal.amount || 0, withdrawal.currency)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span>Platform Fee (Pre-deducted):</span>
                                      <span className="text-red-400">{formatCurrency(withdrawal.serviceFee || 0, withdrawal.currency)}</span>
                                    </div>
                                    <div className="h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"></div>
                                    <div className="flex justify-between text-lg">
                                      <span>Net Payout:</span>
                                      <span className="font-bold text-green-400">{formatCurrency(withdrawal.netAmount || 0, withdrawal.currency)}</span>
                                    </div>
                                  </div>

                                </div>



                                <div>

                                  <h4 className="font-semibold mb-3 flex items-center gap-2">

                                    <Shield className="w-4 h-4" />

                                    Payment Details

                                  </h4>

                                  <div className="space-y-2">

                                    <div className="flex justify-between">

                                      <span>Method:</span>

                                      <span className="font-mono">{withdrawal.paymentMethod?.toUpperCase() || 'N/A'}</span>

                                    </div>

                                    {withdrawal.paymentMethod === 'crypto' && (

                                      <>

                                        <div className="flex justify-between">

                                          <span>Coin:</span>

                                          <span className="font-bold text-orange-400">{withdrawal.cryptoCoin}</span>

                                        </div>

                                        <div className="flex flex-col gap-1">

                                          <span className="text-xs text-gray-500">Destination Address:</span>

                                          <div className="bg-gray-100/10 p-2 rounded text-[10px] break-all font-mono border border-gray-700/50">

                                            {withdrawal.cryptoAddress}

                                          </div>

                                        </div>

                                      </>

                                    )}

                                    <div className="flex justify-between">

                                      <span>Contact:</span>

                                      <span>{withdrawal.phone || 'N/A'}</span>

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



        {/* Action Buttons */}

        <div className="mt-6 flex flex-wrap gap-3">

          <motion.button

            whileHover={{ scale: 1.02 }}

            whileTap={{ scale: 0.98 }}

            onClick={exportToPDF}

            disabled={exporting || filteredWithdrawals.length === 0}

            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"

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

            className="px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"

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

            className="px-6 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl font-semibold hover:bg-gray-800 transition-colors flex items-center gap-2"

          >

            <RefreshCw className="w-4 h-4" />

            Refresh List

          </motion.button>

        </div>

      </div>

    </div>

  );

};



export default PendingWithdrawals;
