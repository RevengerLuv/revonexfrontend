import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Download, ArrowUpRight, ArrowDownRight, RefreshCw, Calendar } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const VIPCardTransactions = ({ card, onClose }) => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [typeFilter, setTypeFilter] = useState('all');

    useEffect(() => {
        fetchTransactions();
    }, [card._id, page, typeFilter]);

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/vip-cards/${card._id}/transactions`, {
                params: {
                    page,
                    limit: 10,
                    type: typeFilter === 'all' ? undefined : typeFilter
                }
            });

            if (response.data.success) {
                setTransactions(response.data.data);
                setTotalPages(response.data.pagination?.pages || 1);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error('Failed to load transactions');
        } finally {
            setLoading(false);
        }
    };

    const getTransactionIcon = (type) => {
        switch (type) {
            case 'purchase':
                return <ArrowUpRight className="w-5 h-5 text-red-400" />;
            case 'refund':
            case 'topup':
                return <ArrowDownRight className="w-5 h-5 text-green-400" />;
            default:
                return <RefreshCw className="w-5 h-5 text-gray-400" />;
        }
    };

    const getTransactionColor = (type) => {
        switch (type) {
            case 'purchase':
                return 'text-red-400';
            case 'refund':
            case 'topup':
                return 'text-green-400';
            default:
                return 'text-gray-400';
        }
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
            />

            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl shadow-2xl z-50 p-6"
            >
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold">Transaction History</h2>
                        <p className="text-gray-400 text-sm mt-1">
                            Card ending in {card.cardNumberLast4}
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-3 mb-6">
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500"
                    >
                        <option value="all">All Types</option>
                        <option value="purchase">Purchases</option>
                        <option value="refund">Refunds</option>
                        <option value="topup">Top-ups</option>
                    </select>

                    <button
                        onClick={fetchTransactions}
                        className="px-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-xl hover:bg-gray-800 transition-colors flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                    </button>
                </div>

                {/* Transactions List */}
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                        <Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <p>No transactions yet</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {transactions.map((tx) => (
                            <div
                                key={tx._id}
                                className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4 hover:bg-gray-800/50 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                                            {getTransactionIcon(tx.type)}
                                        </div>
                                        <div>
                                            <div className="font-semibold">{tx.displayText || tx.description}</div>
                                            <div className="text-sm text-gray-400">
                                                {new Date(tx.createdAt).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-right">
                                        <div className={`text-lg font-bold ${getTransactionColor(tx.type)}`}>
                                            {tx.type === 'purchase' ? '-' : '+'}{tx.currency === 'INR' ? '₹' : '$'}
                                            {tx.amount?.toLocaleString()}
                                        </div>
                                        <div className="text-xs text-gray-400">
                                            Balance: {tx.currency === 'INR' ? '₹' : '$'}{tx.balanceAfter?.toLocaleString()}
                                        </div>
                                    </div>
                                </div>

                                {tx.storeName && (
                                    <div className="mt-2 text-sm text-gray-400">
                                        Store: {tx.storeName}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-6">
                        <button
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-lg disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="text-sm text-gray-400">
                            Page {page} of {totalPages}
                        </span>
                        <button
                            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="px-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-lg disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </motion.div>
        </>
    );
};

export default VIPCardTransactions;
