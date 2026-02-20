import React, { useState, useEffect, useRef } from 'react';
import { Users, Store, ShoppingCart, DollarSign, TrendingUp, TrendingDown, Zap, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const RealTimeStats = ({ stats, webSocket, wsConnected }) => {
  const [previousStats, setPreviousStats] = useState({});
  const [isLive, setIsLive] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const wsRef = useRef(null);

  // Initialize WebSocket connection for real-time stats
  useEffect(() => {
    if (!webSocket || !wsConnected) return;

    wsRef.current = webSocket;
    setIsLive(true);

    // Subscribe to stats updates only when WebSocket is connected
    try {
      webSocket.send(JSON.stringify({
        type: 'subscribe',
        channels: ['stats', 'new_order', 'new_user', 'new_store', 'payment_received']
      }));
    } catch (error) {
      console.error('Failed to subscribe to stats:', error);
      setIsLive(false);
      return;
    }

    webSocket.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        handleRealtimeUpdate(data);
      } catch (error) {
        console.error('RealTimeStats WebSocket error:', error);
      }
    });

    return () => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({
            type: 'unsubscribe',
            channels: ['stats']
          }));
        } catch (error) {
          console.error('Failed to unsubscribe from stats:', error);
        }
      }
    };
  }, [webSocket, wsConnected]);

  // Store previous stats when stats prop changes
  useEffect(() => {
    if (stats && Object.keys(previousStats).length === 0) {
      setPreviousStats({
        totalUsers: stats?.overview?.totalUsers || 0,
        totalStores: stats?.overview?.totalStores || 0,
        totalOrders: stats?.overview?.totalOrders || 0,
        totalRevenue: stats?.overview?.totalRevenue || 0,
        activeUsersToday: stats?.overview?.activeUsersToday || 0
      });
    }
  }, [stats, previousStats]);

  const handleRealtimeUpdate = (data) => {
    const { type, payload } = data;

    if (type === 'stats_update' || ['new_order', 'new_user', 'new_store', 'payment_received'].includes(type)) {
      setLastUpdate(new Date());

      // Update stats based on event type
      if (type === 'new_order' || type === 'stats_update') {
        updateStatsOnEvent(type, payload);
      }
    }
  };

  const updateStatsOnEvent = (type, payload) => {
    setPreviousStats(prev => {
      const newPrevStats = { ...prev };

      switch (type) {
        case 'new_order':
          newPrevStats.totalOrders = (newPrevStats.totalOrders || 0) + 1;
          if (payload?.amount) {
            newPrevStats.totalRevenue = (newPrevStats.totalRevenue || 0) + payload.amount;
          }
          break;
        case 'new_user':
          newPrevStats.totalUsers = (newPrevStats.totalUsers || 0) + 1;
          newPrevStats.activeUsersToday = (newPrevStats.activeUsersToday || 0) + 1;
          break;
        case 'new_store':
          newPrevStats.totalStores = (newPrevStats.totalStores || 0) + 1;
          break;
        case 'payment_received':
          if (payload?.amount) {
            newPrevStats.totalRevenue = (newPrevStats.totalRevenue || 0) + payload.amount;
          }
          break;
      }

      return newPrevStats;
    });
  };

  const calculateChange = (current, previous) => {
    if (!previous || previous === 0) return { value: '+0%', isPositive: true };

    const change = ((current - previous) / previous) * 100;
    const rounded = Math.abs(change) < 1 ? change.toFixed(1) : Math.round(change);
    const sign = change >= 0 ? '+' : '';

    return {
      value: `${sign}${rounded}%`,
      isPositive: change >= 0
    };
  };

  const statCards = [
    {
      label: 'Total Users',
      value: previousStats.totalUsers || stats?.overview?.totalUsers || 0,
      icon: Users,
      color: 'blue',
      key: 'totalUsers'
    },
    {
      label: 'Total Stores',
      value: previousStats.totalStores || stats?.overview?.totalStores || 0,
      icon: Store,
      color: 'green',
      key: 'totalStores'
    },
    {
      label: 'Total Orders',
      value: previousStats.totalOrders || stats?.overview?.totalOrders || 0,
      icon: ShoppingCart,
      color: 'purple',
      key: 'totalOrders'
    },
    {
      label: 'Total Revenue',
      value: `₹${(previousStats.totalRevenue || stats?.overview?.totalRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'emerald',
      key: 'totalRevenue',
      isCurrency: true
    },
    {
      label: 'Active Today',
      value: `${previousStats.activeUsersToday || stats?.overview?.activeUsersToday || 0} users`,
      icon: Users,
      color: 'indigo',
      key: 'activeUsersToday'
    }
  ];

  return (
    <div className="mb-6">
      {/* Live Status Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
            <Zap className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-700">LIVE</span>
            {isLive && (
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            )}
          </div>
          <span className="text-sm text-gray-500">
            Real-time platform statistics
          </span>
        </div>

        {lastUpdate && (
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <Activity className="w-3 h-3" />
            <span>Last update: {lastUpdate.toLocaleTimeString()}</span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          const currentValue = stat.isCurrency
            ? (previousStats[stat.key] || stats?.overview?.[stat.key] || 0)
            : (previousStats[stat.key] || stats?.overview?.[stat.key] || 0);

          const previousValue = stats?.overview?.[stat.key] || 0;
          const change = calculateChange(currentValue, previousValue);

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-all duration-300 hover:scale-105"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-lg bg-${stat.color}-100 relative`}>
                  <Icon className={`w-5 h-5 text-${stat.color}-600`} />
                  {lastUpdate && Date.now() - lastUpdate.getTime() < 5000 && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                  )}
                </div>
                <motion.span
                  key={change.value}
                  initial={{ scale: 1.2, color: change.isPositive ? '#16a34a' : '#dc2626' }}
                  animate={{ scale: 1, color: change.isPositive ? '#16a34a' : '#dc2626' }}
                  className={`text-sm font-medium flex items-center`}
                >
                  {change.isPositive ? (
                    <TrendingUp className="w-4 h-4 mr-1" />
                  ) : (
                    <TrendingDown className="w-4 h-4 mr-1" />
                  )}
                  {change.value}
                </motion.span>
              </div>
              <div className="mt-4">
                <motion.p
                  key={stat.value}
                  initial={{ scale: 1.1 }}
                  animate={{ scale: 1 }}
                  className="text-2xl font-bold"
                >
                  {stat.value}
                </motion.p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default RealTimeStats;
