import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    DollarSign, Calendar, CheckCircle, Clock,
    AlertCircle, Download, Filter, Search,
    TrendingUp, ArrowRight, User, Wallet,
    Check, X, RefreshCw, CreditCard
} from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../../contexts/AuthContext';

const PayrollManager = ({ storeId }) => {
    const { user, checkAuth } = useAuth();
    const [payrolls, setPayrolls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showPayModal, setShowPayModal] = useState(false);
    const [selectedPayroll, setSelectedPayroll] = useState(null);
    const [storeInfo, setStoreInfo] = useState(null);

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        fetchPayrolls();
        fetchStoreInfo();
    }, [storeId]);

    const fetchStoreInfo = async () => {
        try {
            const res = await api.get(`/api/stores/${storeId}`);
            if (res.data.success) {
                setStoreInfo(res.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch store info', error);
        }
    };

    const fetchPayrolls = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/staff/stores/${storeId}/payroll`);
            if (response.data.success) {
                setPayrolls(response.data.payrolls);
            }
        } catch (error) {
            console.error('Fetch payrolls error:', error);
            toast.error('Failed to load payroll records');
        } finally {
            setLoading(false);
        }
    };

    const handleGeneratePayroll = async () => {
        try {
            setGenerating(true);
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth();

            // Format as YYYY-MM-DD to avoid timezone shifting issues
            const startDate = `${year}-${(month + 1).toString().padStart(2, '0')}-01`;
            const endDate = new Date(year, month + 1, 0).getDate();
            const endDateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${endDate.toString().padStart(2, '0')}`;

            const response = await api.post(`/api/staff/stores/${storeId}/payroll/generate`, {
                startDate: startDate,
                endDate: endDateStr
            });
            if (response.data.success) {
                toast.success('Payroll generated successfully for this month');
                fetchPayrolls();
            }
        } catch (error) {
            console.error('Generate payroll error:', error);
            toast.error(error.response?.data?.error || 'Failed to generate payroll');
        } finally {
            setGenerating(false);
        }
    };

    const handleUpdateStatus = async (payrollId, newStatus) => {
        try {
            const response = await api.put(`/api/staff/payroll/${payrollId}/status`, {
                status: newStatus,
                paidAt: newStatus === 'paid' ? new Date() : null
            });
            if (response.data.success) {
                toast.success(`Payroll marked as ${newStatus}`);
                fetchPayrolls();
            }
        } catch (error) {
            console.error('Update payroll status error:', error);
            toast.error('Failed to update status');
        }
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true);
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePay = async (method) => {
        if (!selectedPayroll) return;
        
        try {
            if (method === 'razorpay') {
                const res = await loadRazorpayScript();
                if (!res) {
                    toast.error('Razorpay SDK failed to load');
                    return;
                }

                // Create payment instance
                const paymentResponse = await api.post('/api/payments/razorpay/create', {
                    orderId: selectedPayroll._id,
                    amount: selectedPayroll.totalPayout,
                    currency: 'INR',
                    receipt: selectedPayroll._id,
                    storeId: storeId
                });

                if (!paymentResponse.data.success) {
                    throw new Error('Failed to create Razorpay order');
                }

                const paymentResult = paymentResponse.data;
                const options = {
                    key: paymentResult.key,
                    amount: paymentResult.order.amount,
                    currency: paymentResult.order.currency,
                    name: storeInfo?.storeName || 'Store',
                    description: 'Staff Payroll Payment',
                    order_id: paymentResult.order.id,
                    handler: async function (response) {
                        // After success, record payment
                        try {
                            const verifyRes = await api.post(`/api/staff/stores/${storeId}/payroll/${selectedPayroll._id}/pay`, {
                                method: 'razorpay',
                                reference: response.razorpay_payment_id
                            });
                            if (verifyRes.data.success) {
                                toast.success('Payroll paid successfully via Razorpay!');
                                setShowPayModal(false);
                                fetchPayrolls();
                            }
                        } catch (err) {
                            toast.error('Failed to record payment');
                        }
                    },
                    prefill: {
                        name: storeInfo?.owner?.name || '',
                        email: storeInfo?.owner?.email || ''
                    },
                    theme: { color: '#8B5CF6' }
                };

                const py = new window.Razorpay(options);
                py.open();

            } else {
                // store_funds or offline
                const res = await api.post(`/api/staff/stores/${storeId}/payroll/${selectedPayroll._id}/pay`, {
                    method: method
                });
                
                if (res.data.success) {
                    toast.success(`Payroll paid successfully using ${method.replace('_', ' ')}!`);
                    setShowPayModal(false);
                    fetchPayrolls();
                    if (method === 'store_funds' && checkAuth) {
                        checkAuth();
                    }
                }
            }
        } catch (error) {
            console.error('Payment error:', error);
            toast.error(error.response?.data?.error || 'Payment failed');
        }
    };

    const filteredPayrolls = payrolls.filter(p => {
        const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
        const matchesSearch = p.staffId?.name?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    if (loading && payrolls.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <RefreshCw className="w-8 h-8 text-purple-500 animate-spin mb-4" />
                <p className="text-gray-400">Loading payroll history...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header / Stats Overlay */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-purple-500/10 rounded-xl">
                            <Wallet className="w-6 h-6 text-purple-400" />
                        </div>
                        <span className="text-xs text-green-400 font-bold bg-green-400/10 px-2 py-1 rounded-full">+12% vs last month</span>
                    </div>
                    <div className="text-2xl font-bold text-white">
                        ₹{payrolls.reduce((acc, p) => acc + (p.status === 'paid' ? (p.totalPayout || 0) : 0), 0).toLocaleString()}
                    </div>
                    <p className="text-gray-400 text-sm">Total Paid This Year</p>
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-xl">
                            <Clock className="w-6 h-6 text-blue-400" />
                        </div>
                        <span className="text-xs text-orange-400 font-bold bg-orange-400/10 px-2 py-1 rounded-full">Due in 5 days</span>
                    </div>
                    <div className="text-2xl font-bold text-white">
                        ₹{payrolls.reduce((acc, p) => acc + (p.status === 'draft' || p.status === 'generated' ? (p.totalPayout || 0) : 0), 0).toLocaleString()}
                    </div>
                    <p className="text-gray-400 text-sm">Pending Disbursement</p>
                </div>

                <div className="bg-gray-800/20 border border-dashed border-gray-700 p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                    <p className="text-sm text-gray-400 mb-4">Generate payroll for {new Date().toLocaleString('default', { month: 'long' })}?</p>
                    <button
                        onClick={handleGeneratePayroll}
                        disabled={generating}
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-white hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    >
                        {generating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <DollarSign className="w-4 h-4" />}
                        Generate Now
                    </button>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-gray-900/50 p-4 rounded-2xl border border-gray-800">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search staff name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-xl text-sm focus:border-purple-500 outline-none"
                    />
                </div>

                <div className="flex gap-2">
                    {['all', 'pending', 'paid'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${filterStatus === status
                                ? 'bg-purple-600 text-white'
                                : 'bg-gray-800 text-gray-400 hover:text-white'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Payroll Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-800">
                            <th className="py-4 px-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Staff member</th>
                            <th className="py-4 px-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Period</th>
                            <th className="py-4 px-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                            <th className="py-4 px-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            <th className="py-4 px-4 text-sm font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/50">
                        <AnimatePresence>
                            {filteredPayrolls.map((p) => (
                                <motion.tr
                                    key={p._id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="hover:bg-gray-800/20 transition-colors"
                                >
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white">
                                                {p.staffId?.name?.charAt(0) || 'S'}
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-200">{p.staffId?.name || 'Unknown Staff'}</div>
                                                <div className="text-xs text-gray-500">{p.staffId?.role?.name || 'No Role'}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="text-sm text-gray-300">
                                            {p.periodStart ? new Date(p.periodStart).toLocaleDateString() : 'N/A'} - {p.periodEnd ? new Date(p.periodEnd).toLocaleDateString() : 'N/A'}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            Generated {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'N/A'}
                                        </div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <div className="font-bold text-white">₹{(p.totalPayout || 0).toLocaleString()}</div>
                                        <div className="text-xs text-gray-500">Base: ₹{p.details?.baseSalary || 0}</div>
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${p.status === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'
                                            }`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4">
                                        {p.status === 'draft' || p.status === 'generated' || p.status === 'pending' ? (
                                            <button
                                                onClick={() => {
                                                    setSelectedPayroll(p);
                                                    setShowPayModal(true);
                                                }}
                                                className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90 rounded-lg transition-all flex items-center gap-2 text-xs font-bold"
                                            >
                                                <DollarSign className="w-4 h-4" />
                                                Pay Now
                                            </button>
                                        ) : (
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <CheckCircle className="w-3 h-3 text-green-500" />
                                                Paid {p.paidAt ? new Date(p.paidAt).toLocaleDateString() : 'Recently'}
                                            </div>
                                        )}
                                    </td>
                                </motion.tr>
                            ))}
                        </AnimatePresence>
                    </tbody>
                </table>

                {filteredPayrolls.length === 0 && (
                    <div className="py-20 text-center">
                        <AlertCircle className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                        <h4 className="text-gray-400 font-bold">No payroll records found</h4>
                        <p className="text-sm text-gray-600 mt-1">Try changing your filters or generate a new payroll.</p>
                    </div>
                )}
            </div>

            {/* Pay Now Modal */}
            <AnimatePresence>
                {showPayModal && selectedPayroll && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }} 
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
                            onClick={() => setShowPayModal(false)}
                        />
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0 }} 
                            animate={{ scale: 1, opacity: 1 }} 
                            exit={{ scale: 0.95, opacity: 0 }} 
                            className="relative w-full max-w-md bg-gray-900 border border-gray-700 rounded-3xl p-6 shadow-2xl"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                    <Wallet className="text-purple-400 w-5 h-5"/> Complete Payment
                                </h3>
                                <button onClick={() => setShowPayModal(false)} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-all">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-6 text-center">
                                <p className="text-sm text-gray-400">Total Payout for {selectedPayroll.staffId?.name}</p>
                                <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 mt-2">
                                    ₹{selectedPayroll.totalPayout.toLocaleString()}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <p className="text-sm font-semibold text-gray-400 mb-2">Select Payment Method:</p>
                                
                                <button 
                                    onClick={() => handlePay('razorpay')}
                                    className="w-full flex items-center gap-3 p-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-purple-500 rounded-xl transition-all"
                                >
                                    <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
                                        <CreditCard className="w-5 h-5" />
                                    </div>
                                    <div className="text-left flex-1">
                                        <div className="font-bold text-white">Razorpay</div>
                                        <div className="text-xs text-gray-400">Pay securely via Cards, UPI, or Netbanking</div>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-gray-500" />
                                </button>

                                <button 
                                    onClick={() => handlePay('store_funds')}
                                    className="w-full flex items-center gap-3 p-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-purple-500 rounded-xl transition-all"
                                >
                                    <div className="p-2 bg-purple-500/20 text-purple-400 rounded-lg">
                                        <Wallet className="w-5 h-5" />
                                    </div>
                                    <div className="text-left flex-1">
                                        <div className="font-bold text-white">Store Funds</div>
                                        <div className="text-xs text-gray-400">Deduct directly from available balance (₹{user?.balance?.toLocaleString() || 0})</div>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-gray-500" />
                                </button>

                                <button 
                                    onClick={() => handlePay('offline')}
                                    className="w-full flex items-center gap-3 p-4 bg-gray-800 hover:bg-gray-700 border border-gray-700 hover:border-purple-500 rounded-xl transition-all"
                                >
                                    <div className="p-2 bg-green-500/20 text-green-400 rounded-lg">
                                        <Check className="w-5 h-5" />
                                    </div>
                                    <div className="text-left flex-1">
                                        <div className="font-bold text-white">Record as Offline payment</div>
                                        <div className="text-xs text-gray-400">Paid outside Revonex (Cash, Bank Transfer)</div>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-gray-500" />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PayrollManager;
