import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft, Trophy, TrendingUp, DollarSign, ShoppingCart, Users,
  Briefcase, Wallet, RefreshCw, Loader, Crown, Target, Minus, Award
} from 'lucide-react';
import api from '../../services/api';

/**
 * ComparisonDashboard Component
 * 
 * Side-by-side comparison of business metrics between the logged-in
 * user and a selected friend. Features a leader banner at the top,
 * metric cards with comparison bars, and winner highlighting.
 */
const ComparisonDashboard = ({ friendUserId, friendName, onBack }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchComparison = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const response = await api.get(`/api/friends/compare/${friendUserId}`);
      if (response.data.success) {
        setData(response.data.comparison);
      }
    } catch (err) {
      const msg = err.message || err.response?.data?.error || 'Failed to fetch comparison data';
      setError(msg);
      
      // If friendship was removed, go back
      if (err.status === 403 || err.response?.status === 403) {
        toast.error('You are no longer friends with this user');
        setTimeout(() => onBack && onBack(), 1500);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [friendUserId, onBack]);

  useEffect(() => {
    if (friendUserId) {
      fetchComparison();
    }
  }, [friendUserId, fetchComparison]);

  // Currency formatter for INR
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num || 0);
  };

  // Calculate percentage for comparison bar
  const getBarPercentage = (myVal, friendVal) => {
    const total = (myVal || 0) + (friendVal || 0);
    if (total === 0) return { my: 50, friend: 50 };
    return {
      my: Math.round(((myVal || 0) / total) * 100),
      friend: Math.round(((friendVal || 0) / total) * 100)
    };
  };

  // Define the metrics to display
  const getMetricCards = () => {
    if (!data) return [];
    const my = data.you.metrics;
    const fr = data.friend.metrics;

    return [
      {
        label: 'Total Revenue',
        myVal: my.totalRevenue,
        friendVal: fr.totalRevenue,
        format: 'currency',
        icon: DollarSign,
        color: 'from-emerald-500 to-green-600'
      },
      {
        label: 'Net Profit',
        myVal: my.netProfit,
        friendVal: fr.netProfit,
        format: 'currency',
        icon: TrendingUp,
        color: 'from-blue-500 to-cyan-600'
      },
      {
        label: 'Orders Completed',
        myVal: my.completedOrders,
        friendVal: fr.completedOrders,
        format: 'number',
        icon: ShoppingCart,
        color: 'from-purple-500 to-violet-600'
      },
      {
        label: 'Staff Members',
        myVal: my.staffCount,
        friendVal: fr.staffCount,
        format: 'number',
        icon: Users,
        color: 'from-orange-500 to-amber-600'
      },
      {
        label: 'Total Investment',
        myVal: my.totalInvestment,
        friendVal: fr.totalInvestment,
        format: 'currency',
        icon: Briefcase,
        color: 'from-pink-500 to-rose-600'
      },
      {
        label: 'Total Expenses',
        myVal: my.totalExpenses,
        friendVal: fr.totalExpenses,
        format: 'currency',
        icon: Wallet,
        color: 'from-red-500 to-orange-600'
      },
      {
        label: 'Active Stores',
        myVal: my.storeCount,
        friendVal: fr.storeCount,
        format: 'number',
        icon: Target,
        color: 'from-indigo-500 to-blue-600'
      }
    ];
  };

  // Loading state
  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-4 border-gray-800 border-t-purple-500 animate-spin mx-auto" />
            <BarChart className="w-8 h-8 text-purple-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-gray-400 mt-4 text-lg">Loading comparison data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <button
          onClick={() => onBack && onBack()}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Back to Friends
        </button>
        <div className="text-center py-16 bg-gray-900/30 border border-red-800/30 rounded-2xl">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
            <Minus className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="text-xl font-bold text-red-400 mb-2">Unable to Load Comparison</h3>
          <p className="text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => fetchComparison()}
            className="px-6 py-2 bg-gray-800 rounded-lg text-gray-300 hover:text-white transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const leaderStatus = data.leader.status;
  const metrics = getMetricCards();

  // Leader banner config
  const bannerConfig = {
    you: {
      title: '🏆 You are ahead!',
      subtitle: data.leader.youLeadIn.length > 0
        ? `You lead in ${data.leader.youLeadIn.join(', ')}`
        : 'You have the higher overall score',
      gradient: 'from-emerald-600 via-green-600 to-teal-600',
      glow: 'shadow-emerald-500/30',
      borderColor: 'border-emerald-500/40'
    },
    friend: {
      title: `🎯 ${data.friend.name} is ahead!`,
      subtitle: data.leader.friendLeadsIn.length > 0
        ? `${data.friend.name} leads in ${data.leader.friendLeadsIn.join(', ')}`
        : `${data.friend.name} has the higher overall score`,
      gradient: 'from-orange-600 via-amber-600 to-yellow-600',
      glow: 'shadow-orange-500/30',
      borderColor: 'border-orange-500/40'
    },
    tie: {
      title: "🤝 It's a tie!",
      subtitle: 'You and your friend are equally matched — keep pushing!',
      gradient: 'from-purple-600 via-pink-600 to-purple-600',
      glow: 'shadow-purple-500/30',
      borderColor: 'border-purple-500/40'
    }
  };

  const banner = bannerConfig[leaderStatus];

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Header with Back Button */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <button
          onClick={() => onBack && onBack()}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Back to Friends</span>
        </button>
        <button
          onClick={() => fetchComparison(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 border border-gray-700/30 rounded-xl text-gray-400 hover:text-white hover:border-gray-600/50 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </motion.div>

      {/* ======================== LEADER BANNER ======================== */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
        className={`relative overflow-hidden rounded-2xl border ${banner.borderColor} shadow-xl ${banner.glow}`}
      >
        {/* Animated gradient background */}
        <div className={`absolute inset-0 bg-gradient-to-r ${banner.gradient} opacity-20`} />
        <motion.div
          animate={{ x: ['-100%', '200%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent w-1/3"
        />

        <div className="relative p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/10">
                {leaderStatus === 'you' ? (
                  <Trophy className="w-8 h-8 text-yellow-300" />
                ) : leaderStatus === 'friend' ? (
                  <Award className="w-8 h-8 text-yellow-300" />
                ) : (
                  <Crown className="w-8 h-8 text-yellow-300" />
                )}
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">{banner.title}</h2>
                <p className="text-white/70 text-sm sm:text-base mt-1">{banner.subtitle}</p>
              </div>
            </div>

            {/* Score badges */}
            <div className="flex items-center gap-3">
              <div className="text-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10">
                <div className="text-xs text-white/60 uppercase tracking-wider">You</div>
                <div className="text-xl font-black text-white">{data.you.score}</div>
              </div>
              <div className="text-white/40 font-bold text-lg">vs</div>
              <div className="text-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10">
                <div className="text-xs text-white/60 uppercase tracking-wider">{data.friend.name.split(' ')[0]}</div>
                <div className="text-xl font-black text-white">{data.friend.score}</div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ======================== COMPARISON HEADER ======================== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-3 gap-4 items-center px-4"
      >
        <div className="text-right">
          <h3 className="text-lg font-bold text-purple-400">You</h3>
          <p className="text-gray-500 text-sm truncate">{data.you.name}</p>
        </div>
        <div className="text-center">
          <span className="text-gray-600 text-sm font-medium">VS</span>
        </div>
        <div className="text-left">
          <h3 className="text-lg font-bold text-cyan-400">{data.friend.name.split(' ')[0]}</h3>
          <p className="text-gray-500 text-sm truncate">{data.friend.email}</p>
        </div>
      </motion.div>

      {/* ======================== METRIC CARDS ======================== */}
      <div className="space-y-4">
        {metrics.map((metric, index) => {
          const myVal = metric.myVal || 0;
          const friendVal = metric.friendVal || 0;
          const bar = getBarPercentage(myVal, friendVal);
          const myWins = myVal > friendVal;
          const friendWins = friendVal > myVal;
          const tied = myVal === friendVal;
          const Icon = metric.icon;
          const displayMy = metric.format === 'currency' ? formatCurrency(myVal) : formatNumber(myVal);
          const displayFriend = metric.format === 'currency' ? formatCurrency(friendVal) : formatNumber(friendVal);

          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.07 }}
              className="bg-gradient-to-br from-gray-900/40 to-gray-900/20 border border-gray-800/50 rounded-2xl p-5 hover:border-gray-700/60 transition-all duration-300"
            >
              {/* Metric label */}
              <div className="flex items-center justify-center gap-2 mb-4">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${metric.color} flex items-center justify-center shadow-lg`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-300 font-semibold">{metric.label}</span>
              </div>

              {/* Values side by side */}
              <div className="grid grid-cols-3 gap-4 items-center mb-3">
                {/* Your value */}
                <div className={`text-right transition-all duration-300 ${myWins ? 'scale-105' : ''}`}>
                  <span className={`text-xl sm:text-2xl font-black ${myWins ? 'text-emerald-400' : tied ? 'text-gray-300' : 'text-gray-500'}`}>
                    {displayMy}
                  </span>
                  {myWins && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-block ml-2"
                    >
                      <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
                        WIN
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* VS */}
                <div className="text-center">
                  <span className="text-gray-600 text-xs font-bold">VS</span>
                </div>

                {/* Friend value */}
                <div className={`text-left transition-all duration-300 ${friendWins ? 'scale-105' : ''}`}>
                  <span className={`text-xl sm:text-2xl font-black ${friendWins ? 'text-cyan-400' : tied ? 'text-gray-300' : 'text-gray-500'}`}>
                    {displayFriend}
                  </span>
                  {friendWins && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-block ml-2"
                    >
                      <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/30 font-bold">
                        WIN
                      </span>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Comparison bar */}
              <div className="flex items-center gap-1 h-3 rounded-full overflow-hidden bg-gray-800/50">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${bar.my}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + index * 0.07, ease: 'easeOut' }}
                  className={`h-full rounded-l-full ${myWins ? 'bg-gradient-to-r from-emerald-500 to-green-400' : tied ? 'bg-gray-500' : 'bg-gray-600'}`}
                />
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${bar.friend}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + index * 0.07, ease: 'easeOut' }}
                  className={`h-full rounded-r-full ${friendWins ? 'bg-gradient-to-r from-cyan-400 to-blue-500' : tied ? 'bg-gray-500' : 'bg-gray-600'}`}
                />
              </div>

              {/* Bar labels */}
              <div className="flex justify-between mt-1">
                <span className="text-xs text-gray-500">{bar.my}%</span>
                <span className="text-xs text-gray-500">{bar.friend}%</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

// Internal fallback for BarChart (used only in loading spinner)
const BarChart = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" />
  </svg>
);

export default ComparisonDashboard;
