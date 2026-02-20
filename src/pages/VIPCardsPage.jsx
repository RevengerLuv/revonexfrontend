import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CreditCard, Plus, Wallet, TrendingUp, TrendingDown,
    Eye, Lock, DollarSign,
    Calendar, AlertCircle, CheckCircle, XCircle,
    Search, Zap, Snowflake, Sparkles, RefreshCw
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import CreateVIPCardModal from '../components/vipCards/CreateVIPCardModal';
import VIPCardDisplay from '../components/vipCards/VIPCardDisplay';
import VIPCardTransactions from '../components/vipCards/VIPCardTransactions';
import apiService from '../services/api';



const VIPCardsPage = () => {
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedCard, setSelectedCard] = useState(null);
    const [showTransactions, setShowTransactions] = useState(false);
    const [stats, setStats] = useState({
        totalCards: 0,
        activeCards: 0,
        totalBalance: 0,
        totalSpent: 0
    });
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [showRechargePrompt, setShowRechargePrompt] = useState(false);

    useEffect(() => {
        fetchCards();
    }, [statusFilter]);

    const fetchCards = async () => {
        try {
            setLoading(true);
            const response = await apiService.get('/api/vip-cards', {
                params: { status: statusFilter }
            });

            if (response.data.success) {
                const fetchedCards = response.data.data;
                setCards(fetchedCards);

                // Calculate real stats from fetched data
                const statsData = {
                    totalCards: fetchedCards.length,
                    activeCards: fetchedCards.filter(c => c.status === 'active').length,
                    totalBalance: fetchedCards.reduce((sum, c) => sum + (c.balance || 0), 0),
                    totalSpent: fetchedCards.reduce((sum, c) => sum + (c.totalSpent || 0), 0)
                };
                setStats(statsData);
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching VIP cards:', error);
            toast.error('Failed to load VIP cards');
            setLoading(false);
        }
    };

    const handleCardCreated = (newCard) => {
        toast.success('VIP Card created successfully!');
        setShowCreateModal(false);
        fetchCards();
    };

    const handleFreezeCard = async (cardId) => {
        try {
            const response = await apiService.post(`/api/vip-cards/${cardId}/freeze`);
            if (response.data.success) {
                setCards(cards.map(card =>
                    card._id === cardId ? { ...card, status: 'frozen' } : card
                ));
                toast.success('Card frozen successfully');
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to freeze card');
        }
    };

    const handleUnfreezeCard = async (cardId) => {
        try {
            const response = await apiService.post(`/api/vip-cards/${cardId}/unfreeze`);
            if (response.data.success) {
                setCards(cards.map(card =>
                    card._id === cardId ? { ...card, status: 'active' } : card
                ));
                toast.success('Card unfrozen successfully');
            }
        } catch (error) {
            if (error.response?.data?.code === 'SUBSCRIPTION_EXPIRED_FOR_UNFREEZE') {
                setShowRechargePrompt(true);
            } else {
                toast.error(error.response?.data?.message || 'Failed to unfreeze card');
            }
        }
    };

    const handleDeleteCard = async (cardId) => {
        if (!window.confirm('Are you sure you want to permanently delete this VIP card? This action cannot be undone.')) return;

        try {
            const response = await apiService.delete(`/api/vip-cards/${cardId}?force=true`);
            if (response.data.success) {
                toast.success('Card deleted successfully');
                fetchCards();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete card');
        }
    };

    const [passwordPrompt, setPasswordPrompt] = useState({ show: false, type: '', cardId: '', callback: null });

    const handleRevealSecurity = (type, cardId) => {
        setPasswordPrompt({ show: true, type, cardId });
    };

    const processReveal = async (password) => {
        try {
            const endpoint = passwordPrompt.type === 'cvv'
                ? `/api/vip-cards/${passwordPrompt.cardId}/reveal-cvv`
                : `/api/vip-cards/${passwordPrompt.cardId}/reveal-number`;

            const response = await apiService.post(endpoint, { password });

            if (response.data.success) {
                if (passwordPrompt.type === 'cvv') {
                    toast.success(`CVV: ${response.data.cvv}`, { duration: 5000 });
                } else {
                    toast.success(`Card Number: ${response.data.cardNumber}`, { duration: 10000 });
                }
                setPasswordPrompt({ show: false, type: '', cardId: '' });
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Invalid password');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active':
                return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'frozen':
                return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'expired':
                return 'bg-red-500/20 text-red-400 border-red-500/30';
            case 'disabled':
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
            default:
                return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'active':
                return <CheckCircle className="w-4 h-4" />;
            case 'frozen':
                return <Snowflake className="w-4 h-4" />;
            case 'expired':
                return <AlertCircle className="w-4 h-4" />;
            case 'disabled':
                return <XCircle className="w-4 h-4" />;
            default:
                return <AlertCircle className="w-4 h-4" />;
        }
    };

    const filteredCards = cards.filter(card => {
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                card.cardNumberLast4?.includes(query) ||
                card.appearance?.brandName?.toLowerCase().includes(query) ||
                card.appearance?.cardHolderName?.toLowerCase().includes(query) ||
                card.metadata?.storeName?.toLowerCase().includes(query)
            );
        }
        return true;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
                <div className="relative">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600"></div>
                    <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-purple-400 animate-pulse" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 p-6">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                    <div>
                        <h1 className="text-4xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
                            VIP Cards
                        </h1>
                        <p className="text-gray-400 mt-2 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-purple-400" />
                            Craft and manage your digital payment artifacts
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={fetchCards}
                            className="px-5 py-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl hover:bg-gray-800 transition-all flex items-center gap-2 group"
                        >
                            <RefreshCw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                            Refresh
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowCreateModal(true)}
                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold hover:shadow-xl hover:shadow-purple-500/30 transition-all flex items-center gap-2 group"
                        >
                            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                            <span className="relative">
                                Forge New Card
                                <span className="absolute -bottom-1 left-0 w-0 group-hover:w-full h-[2px] bg-white transition-all duration-300" />
                            </span>
                            <Zap className="w-4 h-4" />
                        </motion.button>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        {
                            title: 'Total Cards',
                            value: stats.totalCards,
                            icon: CreditCard,
                            color: 'from-purple-500/20 to-purple-600/20',
                            iconColor: 'text-purple-400'
                        },
                        {
                            title: 'Active Cards',
                            value: stats.activeCards,
                            icon: CheckCircle,
                            color: 'from-green-500/20 to-emerald-600/20',
                            iconColor: 'text-green-400'
                        },
                        {
                            title: 'Total Balance',
                            value: `₹${stats.totalBalance.toLocaleString('en-IN')}`,
                            icon: Wallet,
                            color: 'from-blue-500/20 to-cyan-600/20',
                            iconColor: 'text-blue-400'
                        },
                        {
                            title: 'Total Spent',
                            value: `₹${stats.totalSpent.toLocaleString('en-IN')}`,
                            icon: TrendingUp,
                            color: 'from-orange-500/20 to-red-600/20',
                            iconColor: 'text-orange-400'
                        }
                    ].map((stat, idx) => (
                        <motion.div
                            key={stat.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className={`bg-gradient-to-br ${stat.color} border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-sm text-gray-400">{stat.title}</div>
                                    <div className="text-3xl font-bold mt-2">{stat.value}</div>
                                </div>
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color.replace('/20', '/30')} flex items-center justify-center`}>
                                    <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Filters */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-br from-gray-900/50 via-gray-900/30 to-gray-900/10 border border-gray-800/50 rounded-2xl p-5 backdrop-blur-sm"
                >
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="w-4 h-4 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by card number, brand, or holder name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-gray-900/30 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 text-white placeholder-gray-500"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="px-4 py-3 bg-gray-900/30 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 text-white"
                        >
                            <option value="all">All Cards</option>
                            <option value="active">Active</option>
                            <option value="frozen">Frozen</option>
                            <option value="expired">Expired</option>
                        </select>
                    </div>
                </motion.div>

                {/* Cards Grid */}
                {filteredCards.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-gradient-to-br from-gray-900/50 via-gray-900/30 to-gray-900/10 border border-gray-800/50 rounded-2xl p-12 text-center backdrop-blur-sm"
                    >
                        <CreditCard className="w-20 h-20 text-gray-600 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-gray-300 mb-3">No VIP Cards Found</h3>
                        <p className="text-gray-400 mb-8 max-w-md mx-auto">
                            Begin your journey by crafting your first legendary VIP card
                        </p>
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold hover:shadow-xl hover:shadow-purple-500/30 transition-all inline-flex items-center gap-3 group"
                        >
                            <Plus className="w-5 h-5" />
                            Forge Your First Card
                            <Zap className="w-4 h-4 group-hover:animate-pulse" />
                        </button>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCards.map((card, index) => (
                            <motion.div
                                key={card._id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                className="group"
                            >
                                {/* Card Display - Responsive size */}
                                <div className="relative scale-90 md:scale-100">
                                    <VIPCardDisplay
                                        card={card}
                                        size={window.innerWidth <= 768 ? 'small' : 'normal'}
                                    />
                                </div>

                                {/* Card Info Panel */}
                                <div className="mt-6 bg-gradient-to-br from-gray-900/50 via-gray-900/30 to-gray-900/10 border border-gray-800/50 rounded-2xl p-5 backdrop-blur-sm">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${getStatusColor(card.status)}`}>
                                                {getStatusIcon(card.status)}
                                                {card.status.charAt(0).toUpperCase() + card.status.slice(1)}
                                            </span>
                                            {card.metadata?.storeName && (
                                                <span className="text-xs text-gray-400">
                                                    {card.metadata.storeName}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm text-gray-400 flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            Expires {card.expiryDate}
                                        </div>
                                    </div>

                                    <div className="space-y-3 mb-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-400">Current Balance</span>
                                            <span className="text-xl font-bold text-green-400">
                                                ₹{card.balance?.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-400">Total Spent</span>
                                            <span className="text-lg font-semibold">
                                                ₹{card.totalSpent?.toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                setSelectedCard(card);
                                                setShowTransactions(true);
                                            }}
                                            className="flex-1 px-4 py-2.5 bg-purple-600/20 border border-purple-500/30 rounded-xl hover:bg-purple-600/30 transition-all text-sm font-medium flex items-center justify-center gap-2 group"
                                        >
                                            <CreditCard className="w-4 h-4" />
                                            Activity
                                        </button>

                                        <button
                                            onClick={() => handleRevealSecurity('number', card._id)}
                                            className="px-3 py-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl hover:bg-gray-800 transition-all"
                                            title="Show Card Number"
                                        >
                                            <Eye className="w-4 h-4 text-gray-400" />
                                        </button>

                                        <button
                                            onClick={() => handleRevealSecurity('cvv', card._id)}
                                            className="px-3 py-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl hover:bg-gray-800 transition-all flex items-center gap-2"
                                            title="Reveal CVV"
                                        >
                                            <Lock className="w-4 h-4 text-gray-400" />
                                            <span className="text-xs font-mono">CVV</span>
                                        </button>

                                        {card.status === 'active' && (
                                            <button
                                                onClick={() => handleFreezeCard(card._id)}
                                                className="px-3 py-2.5 bg-blue-600/20 border border-blue-500/30 rounded-xl hover:bg-blue-600/30 transition-all"
                                                title="Freeze"
                                            >
                                                <Snowflake className="w-4 h-4" />
                                            </button>
                                        )}

                                        {card.status === 'frozen' && (
                                            <button
                                                onClick={() => handleUnfreezeCard(card._id)}
                                                className="px-3 py-2.5 bg-green-600/20 border border-green-500/30 rounded-xl hover:bg-green-600/30 transition-all"
                                                title="Unfreeze"
                                            >
                                                <CheckCircle className="w-4 h-4" />
                                            </button>
                                        )}

                                        <button
                                            onClick={() => handleDeleteCard(card._id)}
                                            className="px-3 py-2.5 bg-red-600/10 border border-red-500/20 rounded-xl hover:bg-red-600/20 transition-all"
                                            title="Delete Card"
                                        >
                                            <XCircle className="w-4 h-4 text-red-400" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modals */}
            <AnimatePresence>
                {showCreateModal && (
                    <CreateVIPCardModal
                        onClose={() => setShowCreateModal(false)}
                        onCardCreated={handleCardCreated}
                    />
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showTransactions && selectedCard && (
                    <VIPCardTransactions
                        card={selectedCard}
                        onClose={() => {
                            setShowTransactions(false);
                            setSelectedCard(null);
                        }}
                    />
                )}
            </AnimatePresence>
            {/* Password Prompt Modal */}
            <AnimatePresence>
                {passwordPrompt.show && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setPasswordPrompt({ show: false, type: '', cardId: '' })}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl"
                        >
                            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                                <Lock className="w-5 h-5 text-purple-400" />
                                Security Verification
                            </h3>
                            <p className="text-gray-400 text-sm mb-6">
                                Please enter your account password to reveal {passwordPrompt.type === 'cvv' ? 'CVV' : 'card number'}.
                            </p>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                processReveal(e.target.password.value);
                            }}>
                                <input
                                    name="password"
                                    type="password"
                                    placeholder="Account Password"
                                    autoFocus
                                    required
                                    className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none mb-4"
                                />
                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPasswordPrompt({ show: false, type: '', cardId: '' })}
                                        className="flex-1 px-4 py-2.5 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-all font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all"
                                    >
                                        Verify & Reveal
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Recharge Prompt Modal */}
            <AnimatePresence>
                {showRechargePrompt && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowRechargePrompt(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-lg bg-gray-900 border border-purple-500/30 rounded-3xl p-8 shadow-2xl overflow-hidden"
                        >
                            {/* Decorative background elements */}
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl" />
                            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-pink-600/20 rounded-full blur-3xl" />

                            <div className="relative z-10 text-center space-y-6">
                                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 mb-2">
                                    <Zap className="w-10 h-10 text-purple-400 animate-pulse" />
                                </div>

                                <h2 className="text-3xl font-black text-white">Unlock Your Card</h2>
                                <p className="text-gray-400 leading-relaxed">
                                    To maintain your elite VIP access and unfreeze this artifact,
                                    a valid <span className="text-purple-400 font-bold">Pro or Enterprise</span> subscription is required.
                                </p>

                                <div className="bg-gray-800/50 rounded-2xl p-6 border border-gray-700/50 space-y-3">
                                    <div className="flex items-center gap-3 text-sm text-gray-300">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        <span>Unlimited VIP Card access</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-300">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        <span>Premium store management</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-300">
                                        <CheckCircle className="w-4 h-4 text-green-400" />
                                        <span>Instant delivery confirmation</span>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                                    <button
                                        onClick={() => setShowRechargePrompt(false)}
                                        className="flex-1 px-6 py-3.5 bg-gray-800 text-white rounded-xl hover:bg-gray-700 transition-all font-bold border border-gray-700"
                                    >
                                        Later
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowRechargePrompt(false);
                                            window.location.href = '/dashboard/subscription';
                                        }}
                                        className="flex-1 px-8 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-black hover:shadow-xl hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-3 group"
                                    >
                                        Recharge Now
                                        <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                                    </button>
                                </div>

                                <p className="text-[10px] text-gray-500 pt-2">
                                    * Cards frozen for more than 3 days due to subscription expiry are permanently deleted.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default VIPCardsPage;