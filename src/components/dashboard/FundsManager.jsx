import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wallet,
    Plus,
    History,
    ArrowUpRight,
    ArrowDownLeft,
    AlertCircle,
    CheckCircle2,
    Loader2,
    CreditCard,
    TrendingUp,
    Clock
} from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';

const loadRazorpay = () => {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

const FundsManager = ({ store, onRefresh }) => {
    const { user, checkAuth } = useAuth();
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [transactions, setTransactions] = useState([]);
    const [stats, setStats] = useState({
        totalDeposits: 0,
        pendingFunds: 0
    });

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const response = await api.get(`/api/funds/transactions`);
            if (response.data.success) {
                setTransactions(response.data.transactions);

                // Calculate basic stats
                const completed = response.data.transactions.filter(t => t.status === 'completed' && t.type === 'deposit');
                const pending = response.data.transactions.filter(t => t.status === 'pending' && t.type === 'deposit');

                setStats({
                    totalDeposits: completed.reduce((acc, curr) => acc + curr.amount, 0),
                    pendingFunds: pending.reduce((acc, curr) => acc + curr.amount, 0)
                });
            }
        } catch (error) {
            console.error('Fetch transactions error:', error);
        }
    };

    const handleAddFunds = async (e) => {
        e.preventDefault();
        const numAmount = parseFloat(amount);

        if (!numAmount || numAmount < 1) {
            toast.error('Please enter a valid amount (minimum ₹1)');
            return;
        }

        try {
            setLoading(true);

            // 1. Load Razorpay script
            const res = await loadRazorpay();
            if (!res) {
                toast.error('Razorpay SDK failed to load. Check your internet connection.');
                setLoading(false);
                return;
            }

            // 2. Create Order
            const orderRes = await api.post('/api/funds/create-order', {
                amount: numAmount,
                storeId: store._id
            });

            if (!orderRes.data.success) {
                throw new Error(orderRes.data.error || 'Failed to create order');
            }

            const { order } = orderRes.data;

            // 3. Open Razorpay Checkout
            const options = {
                key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_ROG7kfTcj6YdM3', // Use env or fallback
                amount: order.amount,
                currency: order.currency,
                name: 'Revonex Funds',
                description: `Add funds to ${store.storeName}`,
                order_id: order.id,
                handler: async (response) => {
                    try {
                        setLoading(true);
                        const verifyRes = await api.post('/api/funds/verify-payment', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            storeId: store._id
                        });

                        if (verifyRes.data.success) {
                            toast.success(`₹${numAmount} added to your wallet!`);
                            setAmount('');
                            fetchTransactions();
                            checkAuth(); // FORCE UPDATE USER BALANCE IN UI
                            if (onRefresh) onRefresh(); // Use callback to refresh balance
                        } else {
                            toast.error(verifyRes.data.error || 'Payment verification failed');
                        }
                    } catch (err) {
                        toast.error('Verification failed. If money was deducted, please contact support.');
                    } finally {
                        setLoading(false);
                    }
                },
                prefill: {
                    name: store.ownerName || '',
                    email: store.contactEmail || '',
                },
                theme: {
                    color: '#3B82F6',
                },
                modal: {
                    ondismiss: () => setLoading(false)
                }
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();

        } catch (error) {
            console.error('Add funds error:', error);
            toast.error(error.message || 'Something went wrong');
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header / Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-blue-600/20 to-blue-900/40 border border-blue-500/30 p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-500/20 rounded-xl">
                            <Wallet className="w-6 h-6 text-blue-400" />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-white">₹{(user?.balance || 0).toLocaleString()}</div>
                    <p className="text-blue-300/70 text-sm">Account Balance</p>
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-green-500/10 rounded-xl">
                            <TrendingUp className="w-6 h-6 text-green-400" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-white">₹{stats.totalDeposits.toLocaleString()}</div>
                    <p className="text-gray-400 text-sm">Total Funds Added</p>
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 p-6 rounded-2xl">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-yellow-500/10 rounded-xl">
                            <Clock className="w-6 h-6 text-yellow-400" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-white">₹{stats.pendingFunds.toLocaleString()}</div>
                    <p className="text-gray-400 text-sm">Pending Settlements</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Add Funds Form */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-gray-900/50 border border-gray-800 p-6 rounded-2xl backdrop-blur-sm">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <Plus className="w-5 h-5 text-blue-400" />
                            Add Funds
                        </h3>

                        <form onSubmit={handleAddFunds} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Amount to Add (₹)
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">₹</span>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        placeholder="Enter amount"
                                        className="w-full bg-gray-800 border border-gray-700 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-blue-500 transition-all font-bold text-lg"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                                {[500, 1000, 5000].map(val => (
                                    <button
                                        key={val}
                                        type="button"
                                        onClick={() => setAmount(val.toString())}
                                        className="bg-gray-800 hover:bg-gray-700 text-gray-300 py-2 rounded-lg text-xs font-bold transition-all border border-gray-700"
                                    >
                                        +₹{val}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !amount}
                                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <CreditCard className="w-5 h-5" />
                                )}
                                Pay Now with UPI/Inr/NetBanking
                            </button>

                            <p className="text-[10px] text-gray-500 text-center uppercase tracking-widest font-bold">
                                Secure Payment Gateway • Instant Settlement
                            </p>
                        </form>
                    </div>

                    <div className="bg-blue-600/10 border border-blue-500/20 p-4 rounded-xl">
                        <div className="flex gap-3">
                            <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0" />
                            <p className="text-sm text-blue-300/80 leading-relaxed">Funds added to your wallet can be used to pay staff salaries, buy domains, renew subscriptions, or cover other platform services. But note they are non-refundable.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Transaction History */}
                <div className="lg:col-span-2">
                    <div className="bg-gray-900/50 border border-gray-800 rounded-2xl backdrop-blur-sm overflow-hidden">
                        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <History className="w-5 h-5 text-blue-400" />
                                Transaction History
                            </h3>
                            <button
                                onClick={fetchTransactions}
                                className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 transition-all"
                                title="Refresh"
                            >
                                <ArrowUpRight className="w-4 h-4 rotate-45" />
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-800/50 text-gray-400 text-xs font-bold uppercase tracking-wider">
                                    <tr>
                                        <th className="py-4 px-6">Transaction</th>
                                        <th className="py-4 px-6">Status</th>
                                        <th className="py-4 px-6">Date</th>
                                        <th className="py-4 px-6 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-800">
                                    <AnimatePresence mode='popLayout'>
                                        {transactions.map((t) => (
                                            <motion.tr
                                                layout
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                key={t._id}
                                                className="hover:bg-gray-800/30 transition-all group"
                                            >
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-lg ${t.type === 'deposit' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                                                            }`}>
                                                            {t.type === 'deposit' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-bold text-white capitalize">{t.type}</div>
                                                            <div className="text-[10px] text-gray-500 font-mono tracking-tighter group-hover:text-gray-400 transition-all">
                                                                {t.paymentId || t.orderId || t._id}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${t.status === 'completed' ? 'bg-green-500/10 text-green-500' :
                                                        t.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                                                            'bg-red-500/10 text-red-500'
                                                        }`}>
                                                        {t.status}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="text-sm text-gray-400">{new Date(t.createdAt).toLocaleDateString()}</div>
                                                    <div className="text-[10px] text-gray-600 font-bold">{new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                </td>
                                                <td className="py-4 px-6 text-right">
                                                    <div className={`text-sm font-bold ${t.type === 'deposit' ? 'text-green-400' : 'text-red-400'
                                                        }`}>
                                                        {t.type === 'deposit' ? '+' : '-'}₹{t.amount.toLocaleString()}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>

                            {transactions.length === 0 && (
                                <div className="py-20 text-center">
                                    <div className="mb-4 flex justify-center">
                                        <Wallet className="w-12 h-12 text-gray-800" />
                                    </div>
                                    <h4 className="text-gray-500 font-bold">No transactions found</h4>
                                    <p className="text-sm text-gray-600 mt-1">Your wallet history will appear here.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FundsManager;
