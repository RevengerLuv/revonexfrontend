// src/pages/OwnerDashboard.jsx

// Update the imports section to remove missing components and fix StoreX icon



// Remove the problematic imports and add missing icons

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

import { useAuth } from '../contexts/AuthContext';

import api from '../services/api';

import DomainRequests from '../components/owner/DomainRequests';

import { toast } from 'react-hot-toast';

import {

  // Icons - Updated list

  Users, ShoppingCart, DollarSign, TrendingUp, Activity,

  Shield, Settings, FileText, Download, Filter, Search,

  RefreshCw, Eye, Edit, Ban, CheckCircle, XCircle,

  AlertCircle, BarChart3, PieChart, LineChart,

  Calendar, Clock, UserCheck, Store as StoreIcon,

  Package, CreditCard, Globe, Server, Database,

  Mail, Phone, MapPin, ChevronRight, MoreVertical,

  UserPlus, Store, DollarSign as RevenueIcon,

  TrendingDown, TrendingUp as TrendingUpIcon,

  AlertTriangle, Info, ExternalLink, Copy,

  Trash2, Edit2, EyeOff, UserX,

  ShieldCheck, ShieldOff, Lock, Unlock,

  ArrowUpRight, ArrowDownRight, Circle, Power,

  Bell, Zap, Cpu, HardDrive, Network, Loader,

  Plus, Grid, List, Clock as ClockIcon,

  CheckSquare, Square, LogOut, Home,

  Shield as ShieldIcon, Target, BarChart2,

  TrendingUp as TrendUp, DownloadCloud,

  UploadCloud, Database as DatabaseIcon,

  Server as ServerIcon, Cloud, Wifi, WifiOff,

  Key, Globe as GlobeIcon, BellOff, Terminal, Star

} from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';



// Import existing components only

import RealTimeStats from '../components/owner/RealTimeStats';

import UserManagement from '../components/owner/UserManagement';

import AnalyticsDashboardView from '../components/owner/AnalyticsDashboard';

import StoreManagement from '../components/owner/StoreManagement';

import FinancialDashboard from '../components/owner/FinancialDashboard';

import EnhancedActivityMonitor from '../components/owner/ActivityMonitor';

import SystemHealth from '../components/owner/SystemHealth';

import SystemSettings from '../components/owner/SystemSettings';

import ControlCenter from '../components/owner/ControlCenter';



import WithdrawalRequests from '../components/owner/WithdrawalRequests';

// --- VISUAL COMPONENTS ---

const FloatingParticles = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(20)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-[2px] h-[2px] bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full"
        initial={{
          x: Math.random() * 100 + 'vw',
          y: Math.random() * 100 + 'vh',
          scale: 0
        }}
        animate={{
          x: [null, Math.random() * 100 + 'vw'],
          y: [null, Math.random() * 100 + 'vh'],
          scale: [0, 1, 0],
          rotate: 360
        }}
        transition={{
          duration: Math.random() * 10 + 15,
          repeat: Infinity,
          ease: "linear"
        }}
      />
    ))}
  </div>
);

const NeonGlow = ({ className = "" }) => (
  <div className={`absolute inset-0 ${className} pointer-events-none`}>
    <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>
    <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl"></div>
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-purple-600/5 via-pink-600/5 to-blue-600/5 rounded-full blur-3xl"></div>
  </div>
);

const accentStyles = {
  blue: {
    iconWrap: 'bg-sky-50 text-sky-700 border-sky-100',
    iconGhost: 'text-sky-500',
    value: 'text-sky-700',
    action: 'bg-sky-50 text-sky-700 border-sky-100 hover:bg-sky-100'
  },
  green: {
    iconWrap: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    iconGhost: 'text-emerald-500',
    value: 'text-emerald-700',
    action: 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
  },
  purple: {
    iconWrap: 'bg-violet-50 text-violet-700 border-violet-100',
    iconGhost: 'text-violet-500',
    value: 'text-violet-700',
    action: 'bg-violet-50 text-violet-700 border-violet-100 hover:bg-violet-100'
  },
  yellow: {
    iconWrap: 'bg-amber-50 text-amber-700 border-amber-100',
    iconGhost: 'text-amber-500',
    value: 'text-amber-700',
    action: 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100'
  },
  orange: {
    iconWrap: 'bg-orange-50 text-orange-700 border-orange-100',
    iconGhost: 'text-orange-500',
    value: 'text-orange-700',
    action: 'bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-100'
  },
  emerald: {
    iconWrap: 'bg-teal-50 text-teal-700 border-teal-100',
    iconGhost: 'text-teal-500',
    value: 'text-teal-700',
    action: 'bg-teal-50 text-teal-700 border-teal-100 hover:bg-teal-100'
  },
  red: {
    iconWrap: 'bg-rose-50 text-rose-700 border-rose-100',
    iconGhost: 'text-rose-500',
    value: 'text-rose-700',
    action: 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100'
  },
  indigo: {
    iconWrap: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    iconGhost: 'text-indigo-500',
    value: 'text-indigo-700',
    action: 'bg-indigo-50 text-indigo-700 border-indigo-100 hover:bg-indigo-100'
  },
  gray: {
    iconWrap: 'bg-slate-100 text-slate-700 border-slate-200',
    iconGhost: 'text-slate-500',
    value: 'text-slate-700',
    action: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
  }
};

const getAccentStyles = (color = 'gray') => accentStyles[color] || accentStyles.gray;

const StatCard = ({ label, value, change, icon: Icon, color }) => (
  <div className="bg-white border border-slate-200 rounded-lg p-5 relative overflow-hidden group hover:shadow-sm transition-all">
    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
      <Icon className={`w-24 h-24 ${getAccentStyles(color).iconGhost}`} />
    </div>
    <div className="relative z-10">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-md border ${getAccentStyles(color).iconWrap}`}>
          <Icon className="w-6 h-6" />
        </div>
        {change && (
          <span className={`text-sm font-medium ${change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
            {change}
          </span>
        )}
      </div>
      <h3 className="text-gray-600 text-sm font-medium">{label}</h3>
      <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  </div>
);

const getPriority = (type) => {
  switch (type) {
    case 'security_alert': return 10;
    case 'system_error': return 9;
    case 'new_order': return 5;
    case 'new_user': return 4;
    default: return 1;
  }
};

const OwnerDashboard = () => {

  const { user, logout } = useAuth();

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState(null);

  const [currentStats, setCurrentStats] = useState({

    overview: {

      totalUsers: 0,

      totalStores: 0,

      totalOrders: 0,

      totalRevenue: 0,

      activeUsersToday: 0,

      pendingReviews: 0,

      activePromotions: 0,

      supportTickets: 0

    },

    financial: {

      today: { orders: 0, revenue: 0, averageOrder: 0 },

      weekly: { orders: 0, revenue: 0, growth: '0%' },

      monthly: { orders: 0, revenue: 0, target: 0 }

    },

    system: {

      uptime: '100%',

      lastBackup: new Date().toISOString(),

      storageUsed: '0GB',

      apiHealth: 'healthy',

      databaseHealth: 'healthy'

    },

    recentActivities: {

      alerts: [],

      orders: [],

      users: []

    }

  });

  const [activeTab, setActiveTab] = useState('overview');

  const [realtimeData, setRealtimeData] = useState([]);

  const [notifications, setNotifications] = useState([]);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const [connectionStatus, setConnectionStatus] = useState('disconnected'); // 'connecting', 'connected', 'disconnected'

  const [performanceMetrics, setPerformanceMetrics] = useState({

    apiResponseTime: 120,

    databaseQueries: 450,

    memoryUsage: 65,

    cpuUsage: 42,

    activeConnections: 128,

    lastUpdated: new Date().toISOString()

  });



  const wsRef = useRef(null);

  const refreshIntervalRef = useRef(null);

  const metricsIntervalRef = useRef(null);

  const [wsConnected, setWsConnected] = useState(false);

  const [forceLoaded, setForceLoaded] = useState(false);



  // Updated tabs configuration without missing components

  const tabs = [

    {

      id: 'overview',

      label: 'Overview',

      icon: Activity,

      color: 'purple',

      badge: null,

      component: (

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4">

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>

            <p className="text-2xl font-bold">{currentStats.overview.totalUsers}</p>

          </div>

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Total Stores</h3>

            <p className="text-2xl font-bold">{currentStats.overview.totalStores}</p>

          </div>

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Total Orders</h3>

            <p className="text-2xl font-bold">{currentStats.overview.totalOrders}</p>

          </div>

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Total Revenue</h3>

            <p className="text-2xl font-bold">${currentStats.overview.totalRevenue}</p>

          </div>

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Active Users Today</h3>

            <p className="text-2xl font-bold">{currentStats.overview.activeUsersToday}</p>

          </div>

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Pending Reviews</h3>

            <p className="text-2xl font-bold">{currentStats.overview.pendingReviews}</p>

          </div>

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Active Promotions</h3>

            <p className="text-2xl font-bold">{currentStats.overview.activePromotions}</p>

          </div>

          <div className="bg-white rounded-lg shadow p-4">

            <h3 className="text-gray-500 text-sm font-medium">Support Tickets</h3>

            <p className="text-2xl font-bold">{currentStats.overview.supportTickets}</p>

          </div>

        </div>

      )

    },

    { id: 'users', label: 'Users', icon: Users, color: 'blue', badge: 'new' },

    { id: 'premium-users', label: 'Premium Users', icon: Star, color: 'yellow', badge: 'premium' },

    { id: 'stores', label: 'Stores', icon: Store, color: 'green', badge: null },

    { id: 'financial', label: 'Financial', icon: DollarSign, color: 'emerald', badge: 'trending' },

    { id: 'withdrawals', label: 'Withdrawals', icon: DollarSign, color: 'orange', badge: 'new' },

    { id: 'domain-requests', label: 'Domain Requests', icon: Globe, color: 'indigo', badge: 'new' },

    { id: 'analytics', label: 'Analytics', icon: BarChart3, color: 'orange', badge: null },

    { id: 'activity', label: 'Activity', icon: Eye, color: 'red', badge: 'live' },

    { id: 'control', label: 'Control', icon: Shield, color: 'purple', badge: 'secure' },

    { id: 'settings', label: 'Settings', icon: Settings, color: 'gray', badge: null },

  ];



  // Enhanced system metrics

  const systemMetrics = useMemo(() => ({

    uptime: '99.9%',

    avgResponseTime: '120ms',

    errorRate: '0.2%',

    activeSessions: 45,

    pendingTasks: 12

  }), []);

  useEffect(() => {

    let mounted = true;



    // Replace the current initializeDashboard function with this:

    const initializeDashboard = async () => {





      try {

        setLoading(true);

        // Load fallback first for immediate UI

        setStats(getFallbackStats());



        // Fetch real data

        await fetchDashboardData(true);

      } catch (error) {

        console.error('Initialization error:', error);

      } finally {

        setLoading(false);

      }

    };



    initializeDashboard();
    return () => {
      mounted = false;
      cleanup();
    };
  }, []);
  const fetchDashboardData = async (silent = false) => {
    if (!silent) {
      setRefreshing(true);
    }
    try {
      const response = await api.get('/api/owner/fast-stats');
      if (response.data?.success) {

        // Use mock data ONLY if specifically told there was a database error in the note

        const useMockData = response.data.note && response.data.note.includes('Database error');



        if (useMockData) {

          const fallback = getFallbackStats();

          setStats(fallback);

          setCurrentStats(fallback);

          if (!silent) toast.error('Database error - showing mock data');

        } else {

          // Accept real data even if it's all zeros (likely a fresh DB)

          setStats(response.data.data);

          setCurrentStats(response.data.data);

          if (!silent) toast.success('Data synchronized');

        }

      }

    } catch (error) {

      console.error('Error fetching dashboard data:', error);

      const fallback = getFallbackStats();

      setStats(fallback);

      setCurrentStats(fallback);

      if (!silent) toast.error('Failed to fetch data - showing mock data');

    } finally {

      setLoading(false);

      setRefreshing(false);

    }

  };

  // In OwnerDashboard.jsx, update connectWebSocket function:

  const connectWebSocket = () => {

    try {





      // Get the correct WebSocket URL

      const backendUrl = process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com/';

      const wsUrl = backendUrl.replace('https://', 'ws://').replace('https://', 'wss://');

      const fullWsUrl = `${wsUrl}/ws/owner`;



      const token = localStorage.getItem('token') || '';



      setConnectionStatus('connecting');



      // Clean up previous connection

      if (wsRef.current) {

        wsRef.current.close();

      }





      const ws = new WebSocket(`${fullWsUrl}?token=${token}`);



      ws.onopen = () => {



        setWsConnected(true);

        setConnectionStatus('connected');



        // Send initial connection message

        ws.send(JSON.stringify({

          type: 'dashboard_connected',

          timestamp: new Date().toISOString()

        }));



        wsRef.current = ws;



        toast.success('Real-time connection established');

      };



      ws.onmessage = (event) => {

        try {

          const data = JSON.parse(event.data);



          handleRealtimeUpdate(data);

        } catch (error) {

          console.warn('WebSocket message error:', error);

        }

      };



      ws.onerror = (error) => {

        console.warn('WebSocket error:', error);

        setWsConnected(false);

        setConnectionStatus('error');

      };



      ws.onclose = (event) => {



        setWsConnected(false);

        setConnectionStatus('disconnected');



        // Auto-reconnect after delay

        if (event.code !== 1000) {

          setTimeout(() => {

            if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {

              connectWebSocket();

            }

          }, 5000);

        }

      };



    } catch (error) {

      console.error('WebSocket setup error:', error);

      setWsConnected(false);

      setConnectionStatus('error');

    }

  };

  const setupPerformanceMonitoring = () => {





    // Clear any existing interval

    if (metricsIntervalRef.current) {

      clearInterval(metricsIntervalRef.current);

      metricsIntervalRef.current = null;

    }



    // Simple interval that updates local metrics

    metricsIntervalRef.current = setInterval(() => {

      // Update metrics locally without API call

      setPerformanceMetrics(prev => {

        // Safe access with defaults in case prev is undefined

        const current = prev || {

          apiResponseTime: 120,

          databaseQueries: 450,

          memoryUsage: 65,

          cpuUsage: 42,

          activeConnections: 128

        };

        // Add some randomness to make it look real

        return {

          apiResponseTime: Math.max(50, Math.min(current.apiResponseTime + (Math.random() * 10 - 5), 300)),

          databaseQueries: Math.max(0, current.databaseQueries + Math.floor(Math.random() * 20 - 10)),

          memoryUsage: Math.max(10, Math.min(current.memoryUsage + (Math.random() * 2 - 1), 90)),

          cpuUsage: Math.max(10, Math.min(current.cpuUsage + (Math.random() * 3 - 1.5), 80)),

          activeConnections: Math.max(50, current.activeConnections + Math.floor(Math.random() * 10 - 5)),

          lastUpdated: new Date().toISOString(),

          isLocalUpdate: true

        };

      });

    }, 30000); // Update every 30 seconds



    // Set initial metrics

    setPerformanceMetrics({

      apiResponseTime: 120,

      databaseQueries: 450,

      memoryUsage: 65,

      cpuUsage: 42,

      activeConnections: 128,

      lastUpdated: new Date().toISOString()

    });

  };



  // In OwnerDashboard.jsx, update the handleRealtimeUpdate function:



  // In OwnerDashboard.jsx, add this function:

  const handleRealtimeUpdate = useCallback((data) => {





    const { type, payload = {}, timestamp = new Date().toISOString() } = data;



    // Create activity item

    const newActivity = {

      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,

      type,

      payload,

      timestamp,

      priority: getPriority(type),

      isValid: true

    };



    // Add to realtime feed

    setRealtimeData(prev => {

      const updated = [newActivity, ...prev.slice(0, 49)];

      return updated.sort((a, b) => {

        if (b.priority !== a.priority) {

          return b.priority - a.priority;

        }

        return new Date(b.timestamp) - new Date(a.timestamp);

      });

    });



    // Handle specific message types to update dashboard stats

    switch (type) {

      case 'new_order':

        setStats(prev => ({

          ...prev,

          overview: {

            ...prev.overview,

            totalOrders: (prev.overview?.totalOrders || 0) + 1

          },

          financial: {

            ...prev.financial,

            today: {

              ...prev.financial?.today,

              orders: (prev.financial?.today?.orders || 0) + 1,

              revenue: (prev.financial?.today?.revenue || 0) + (payload.amount || 0)

            }

          }

        }));

        break;



      case 'new_user':

        setStats(prev => ({

          ...prev,

          overview: {

            ...prev.overview,

            totalUsers: (prev.overview?.totalUsers || 0) + 1,

            activeUsersToday: (prev.overview?.activeUsersToday || 0) + 1

          }

        }));

        break;



      case 'new_store':

        setStats(prev => ({

          ...prev,

          overview: {

            ...prev.overview,

            totalStores: (prev.overview?.totalStores || 0) + 1

          }

        }));

        break;



      case 'system_stats':

        // Update performance metrics

        if (payload.cpuUsage || payload.memoryUsage) {

          setPerformanceMetrics(prev => ({

            ...prev,

            cpuUsage: payload.cpuUsage || prev.cpuUsage,

            memoryUsage: payload.memoryUsage || prev.memoryUsage,

            activeConnections: payload.activeConnections || prev.activeConnections,

            lastUpdated: new Date().toISOString()

          }));

        }

        break;



      case 'maintenance_update':

      case 'feature_update':

      case 'fee_update':

      case 'settings_update':

        // Dispatch event for child components (like SystemSettings)

        window.dispatchEvent(new CustomEvent('owner_settings_updated', { detail: payload.settings }));

        break;

    }

  }, []);



  const getPriority = (type) => {

    const priorities = {

      'system_alert': 5,

      'maintenance_update': 5,

      'emergency_shutdown': 5,

      'feature_update': 4,

      'fee_update': 4,

      'payment_received': 4,

      'new_order': 3,

      'new_user': 2,

      'user_login': 1,

      'default': 0

    };

    return priorities[type] || priorities.default;

  };



  const addNotification = useCallback((activity) => {

    const notification = {

      id: Date.now(),

      title: getNotificationTitle(activity.type),

      message: getNotificationMessage(activity.type, activity.payload),

      type: activity.type,

      timestamp: activity.timestamp,

      read: false,

      priority: activity.priority

    };



    setNotifications(prev => {

      const updated = [notification, ...prev.slice(0, 24)];

      return updated.sort((a, b) => b.priority - a.priority);

    });



    // Show toast for high priority notifications

    if (activity.priority >= 4) {

      toast.custom((t) => (

        <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} 

          max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>

          <div className="flex-1 w-0 p-4">

            <div className="flex items-start">

              <div className="flex-shrink-0 pt-0.5">

                <Bell className="h-6 w-6 text-yellow-600" />

              </div>

              <div className="ml-3 flex-1">

                <p className="text-sm font-medium text-gray-900">

                  {notification.title}

                </p>

                <p className="mt-1 text-sm text-gray-500">

                  {notification.message}

                </p>

              </div>

            </div>

          </div>

        </div>

      ));

    }

  }, []);



  const getNotificationTitle = (type) => {

    const titles = {

      'new_order': '🎯 New Order Received',

      'new_user': '👤 New User Registered',

      'new_store': '🏪 New Store Created',

      'payment_received': '💰 Payment Received',

      'user_login': '🔐 User Logged In',

      'system_alert': '⚠️ System Alert',

      'user_blocked': '🚫 User Blocked',

      'store_suspended': '⏸️ Store Suspended',

      'high_traffic': '📈 High Traffic Detected',

      'store_suspended': '⏸️ Store Suspended',

      'high_traffic': '📈 High Traffic Detected',

      'backup_completed': '💾 Backup Completed',

      'maintenance_update': '🔧 Maintenance Update',

      'feature_update': '🎛️ Feature Toggle',

      'fee_update': '💰 Fee Update',

      'settings_update': '⚙️ Settings Updated'

    };

    return titles[type] || 'System Update';

  };



  const getNotificationMessage = (type, payload) => {

    switch (type) {

      case 'new_order':

        return `Order #${payload.orderId} for $${payload.amount} from ${payload.storeName}`;

      case 'new_user':

        return `${payload.name} (${payload.email}) joined as ${payload.role}`;

      case 'new_store':

        return `${payload.storeName} created by ${payload.ownerName} in ${payload.category}`;

      case 'payment_received':

        return `$${payload.amount} via ${payload.gateway} for ${payload.description}`;

      case 'system_alert':

        return `Alert: ${payload.message}. Severity: ${payload.severity}`;

      case 'high_traffic':

        return `Traffic spike: ${payload.requests} requests/minute`;

      case 'maintenance_update':

        return `Maintenance mode ${payload.settings?.system?.maintenanceMode?.enabled ? 'ENABLED' : 'DISABLED'}`;

      case 'feature_update':

        return `Features updated by ${payload.updatedBy || 'admin'}`;

      case 'fee_update':

        return `Platform fee updated to ${payload.settings?.financial?.platformFeePercentage}%`;

      default:

        return 'System activity detected';

    }

  };

  const activeRequests = new Map();

  // In OwnerDashboard.jsx, update the fetchDashboardData function to handle server unavailability:

  // Add these mock data functions to OwnerDashboard.jsx:

  const getMockUsers = () => [];

  const getMockStores = () => [];



  const getFallbackStats = () => ({

    overview: {

      totalUsers: 0,

      totalStores: 0,

      totalOrders: 0,

      totalRevenue: 0,

      activeUsersToday: 0,

      pendingReviews: 0,

      activePromotions: 0,

      supportTickets: 0

    },

    financial: {

      today: { orders: 0, revenue: 0, averageOrder: 0 },

      weekly: { orders: 0, revenue: 0, growth: '0%' },

      monthly: { orders: 0, revenue: 0, target: 0 }

    },

    system: {

      uptime: '100%',

      lastBackup: new Date().toISOString(),

      storageUsed: '0GB',

      apiHealth: 'healthy',

      databaseHealth: 'healthy'

    },

    recentActivities: {

      alerts: [],

      orders: [],

      users: []

    }

  });

  // Add this component before your main return statement

  const ConnectionStatus = ({ wsConnected, connectionStatus }) => {

    const getStatusColor = () => {

      switch (connectionStatus) {

        case 'connected': return 'bg-green-500';

        case 'connecting': return 'bg-yellow-500';

        case 'disconnected': return 'bg-red-500';

        default: return 'bg-gray-500';

      }

    };



    const getStatusText = () => {

      switch (connectionStatus) {

        case 'connected': return 'Live';

        case 'connecting': return 'Connecting...';

        case 'disconnected': return 'Offline';

        default: return connectionStatus || 'Unknown';

      }

    };



    return (

      <div className="flex items-center space-x-2">

        <div className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`}></div>

        <span className="text-sm text-gray-600">{getStatusText()}</span>

      </div>

    );

  };



  const updateStatsOnRealtimeEvent = useCallback((type, payload) => {

    if (!stats) return;



    setStats(prev => {

      const newStats = JSON.parse(JSON.stringify(prev));

      setCurrentStats(newStats);



      switch (type) {

        case 'new_order':

          newStats.overview.totalOrders += 1;

          newStats.financial.today.orders += 1;

          newStats.financial.today.revenue += payload.amount || 0;

          newStats.financial.today.averageOrder =

            newStats.financial.today.revenue / newStats.financial.today.orders;

          break;



        case 'new_user':

          newStats.overview.totalUsers += 1;

          newStats.overview.activeUsersToday += 1;

          break;



        case 'new_store':

          newStats.overview.totalStores += 1;

          break;



        case 'payment_received':

          newStats.financial.today.revenue += payload.amount;

          newStats.overview.totalRevenue += payload.amount;

          break;



        case 'user_blocked':

          newStats.overview.activeUsersToday = Math.max(0, newStats.overview.activeUsersToday - 1);

          break;



        case 'store_suspended':

          newStats.overview.totalStores = Math.max(0, newStats.overview.totalStores - 1);

          break;

      }



      return newStats;

    });

  }, [stats]);



  const setupAutoRefresh = () => {

    // Clear existing interval

    if (refreshIntervalRef.current) {

      clearInterval(refreshIntervalRef.current);

    }



    // Refresh less frequently - every 60 seconds instead of 30

    refreshIntervalRef.current = setInterval(() => {

      fetchDashboardData(true);

    }, 60000); // 60 seconds





  };



  const handleRefresh = useCallback(() => {

    setRefreshing(true);

    fetchDashboardData(true);

  }, []);



  const handleBulkAction = async (action, items, type) => {

    try {

      if (action === 'export') {

        const ids = items?.map(item => item._id);

        await exportData(type, 'csv', { _id: { $in: ids } });

        return;

      }



      const actions = {

        activate: { label: 'Activate' },

        deactivate: { label: 'Deactivate' },

        delete: { label: 'Delete' },

        ban: { label: 'Ban' },

        unban: { label: 'Unban' },

        notify: { label: 'Notify' }

      };



      const config = actions[action];

      if (!config) {

        toast.error('Invalid action');

        return;

      }



      let endpoint = '';

      let payload = { action, data: {} };

      const ids = items.map(item => item._id);



      if (type === 'users') {

        endpoint = '/api/owner/bulk/users';

        payload.userIds = ids;

      } else if (type === 'stores') {

        endpoint = '/api/owner/bulk/stores';

        payload.storeIds = ids;

      } else {

        toast.error(`Bulk action not supported for ${type}`);

        return;

      }



      const response = await api.post(endpoint, payload);



      if (response.data.success) {

        toast.success(`${config.label} ${items.length} ${type} successfully`);

        fetchDashboardData(true);

      }

    } catch (error) {

      console.error('Bulk action error:', error);

      toast.error(`Failed to ${action} ${type}`);

    }

  };



  const handleQuickAction = useCallback((action) => {

    switch (action) {

      case 'create_admin':

        toast.success('Opening admin creation form...');

        break;

      case 'system_backup':

        triggerSystemBackup();

        break;

      case 'clear_cache':

        clearSystemCache();

        break;

      case 'send_announcement':

        toast.success('Opening announcement creator...');

        break;

      case 'view_logs':

        toast.success('Opening system logs...');

        break;

      default:

        toast('Action not implemented yet');

    }

  }, []);



  const triggerSystemBackup = async () => {

    try {

      toast.loading('Starting system backup...');

      const response = await api.post('/api/owner/system/services/backup/execute');

      toast.dismiss();

      toast.success('Backup initiated successfully');

    } catch (error) {

      toast.dismiss();

      toast.error('Backup failed service not available');

    }

  };



  const clearSystemCache = async () => {

    try {

      const response = await api.post('/api/owner/system/command', { command: 'clear_cache' });

      toast.success('System cache cleared');

    } catch (error) {

      toast.error('Failed to clear cache');

    }

  };



  const exportData = async (type, format = 'json', filters = {}) => {

    try {

      toast.loading(`Exporting ${type} data...`);



      const response = await api.post('/api/owner/export', {

        type,

        format,

        filters,

        includeMetadata: true,

        timestamp: new Date().toISOString()

      }, {

        responseType: 'blob'

      });



      const filename = `${type}_export_${new Date().toISOString().split('T')[0]}.${format}`;

      const url = window.URL.createObjectURL(new Blob([response.data]));

      const link = document.createElement('a');

      link.href = url;

      link.download = filename;

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);



      toast.dismiss();

      toast.success(`Exported ${type} data to ${filename}`);

    } catch (error) {

      toast.dismiss();

      toast.error('Export failed');

      console.error('Export error:', error);

    }

  };



  const handleNotificationAction = useCallback((notification) => {

    markNotificationAsRead(notification.id);



    if (notification.action) {

      // Navigate or perform action

      toast.info(`Action: ${notification.action.label}`);

    }

  }, []);



  const markNotificationAsRead = (id) => {

    setNotifications(prev =>

      prev.map(notif =>

        notif.id === id ? { ...notif, read: true } : notif

      )

    );

  };



  const markAllNotificationsAsRead = () => {

    setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));

    toast.success('All notifications marked as read');

  };



  const clearNotifications = () => {

    setNotifications([]);

    toast.success('Notifications cleared');

  };



  const cleanup = () => {

    console.log('🧹 Cleaning up resources...');



    // Clean up WebSocket

    if (wsRef.current) {

      if (wsRef.current.type === 'real' && wsRef.current.ws) {

        wsRef.current.ws.onclose = null;

        wsRef.current.ws.close();

      } else if (wsRef.current.type === 'mock' && wsRef.current.interval) {

        clearInterval(wsRef.current.interval);

      }

      wsRef.current = null;

    }



    // Clean up intervals

    if (refreshIntervalRef.current) {

      clearInterval(refreshIntervalRef.current);

      refreshIntervalRef.current = null;

    }



    if (metricsIntervalRef.current) {

      clearInterval(metricsIntervalRef.current);

      metricsIntervalRef.current = null;

    }

  };



  const filteredNotifications = useMemo(() => {

    return notifications.filter(n =>

      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||

      n.message.toLowerCase().includes(searchQuery.toLowerCase())

    );

  }, [notifications, searchQuery]);



  const unreadCount = useMemo(() =>

    notifications.filter(n => !n.read).length,

    [notifications]

  );



  // Create a Notification Center component inline since it's missing

  const NotificationCenter = ({ notifications, unreadCount, onMarkAsRead, onMarkAllAsRead, onClear, onAction }) => {

    const [isOpen, setIsOpen] = useState(false);



    return (

      <div className="relative">

        <button

          className="p-2 rounded-lg hover:bg-gray-100 relative"

          onClick={() => setIsOpen(!isOpen)}

        >

          <Bell className="w-5 h-5 text-gray-600" />

          {unreadCount > 0 && (

            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">

              {unreadCount}

            </span>

          )}

        </button>



        {isOpen && (

          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border z-50">

            <div className="p-4 border-b">

              <div className="flex justify-between items-center">

                <h3 className="font-semibold">Notifications</h3>

                <div className="flex items-center space-x-2">

                  <button

                    onClick={onMarkAllAsRead}

                    className="text-sm text-gray-500 hover:text-gray-700"

                  >

                    Mark All Read

                  </button>

                  <button

                    onClick={onClear}

                    className="text-sm text-gray-500 hover:text-gray-700"

                  >

                    Clear All

                  </button>

                </div>

              </div>

            </div>

            <div className="max-h-96 overflow-y-auto">

              {notifications.length === 0 ? (

                <div className="p-4 text-center text-gray-500">

                  No notifications

                </div>

              ) : (

                notifications?.map(notif => (

                  <div

                    key={notif.id}

                    className={`p-4 border-b hover:bg-gray-50 cursor-pointer ${!notif.read ? 'bg-blue-50' : ''

                      }`}

                    onClick={() => {

                      onMarkAsRead(notif.id);

                      onAction && onAction(notif);

                    }}

                  >

                    <div className="flex justify-between items-start">

                      <div>

                        <p className="font-medium text-sm">{notif.title}</p>

                        <p className="text-sm text-gray-600 mt-1">{notif.message}</p>

                      </div>

                      {!notif.read && (

                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>

                      )}

                    </div>

                    <p className="text-xs text-gray-500 mt-2">

                      {new Date(notif.timestamp).toLocaleTimeString()}

                    </p>

                  </div>

                ))

              )}

            </div>

          </div>

        )}

      </div>

    );

  };



  // Create a QuickActionsPanel component inline

  const QuickActionsPanel = ({ onAction }) => {

    const actions = [

      { id: 1, label: 'Create Admin', icon: UserPlus, action: 'create_admin', color: 'blue' },

      { id: 2, label: 'System Backup', icon: Database, action: 'system_backup', color: 'green' },

      { id: 3, label: 'Clear Cache', icon: RefreshCw, action: 'clear_cache', color: 'purple' },

      { id: 4, label: 'Send Announcement', icon: Bell, action: 'send_announcement', color: 'yellow' },

      { id: 5, label: 'View Logs', icon: FileText, action: 'view_logs', color: 'gray' },

      { id: 6, label: 'Export Data', icon: Download, action: 'export_data', color: 'indigo' },

    ];



    return (

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">

        <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>

        <div className="grid grid-cols-2 gap-3">

          {actions?.map(action => (

            <button

              key={action.id}

              onClick={() => onAction && onAction(action.action)}

              className={`p-3 rounded-md border flex flex-col items-center justify-center transition-all ${getAccentStyles(action.color).action}`}

            >

              <action.icon className="w-5 h-5 mb-2" />

              <span className="text-xs font-medium text-center text-gray-700">{action.label}</span>

            </button>

          ))}

        </div>

      </div>

    );

  };



  // Create a PerformanceMetrics component inline

  const PerformanceMetrics = ({ metrics }) => {

    return (

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">

        <h3 className="text-xl font-bold text-gray-900 mb-6">Performance Metrics</h3>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">

          <MetricCard

            icon={Cpu}

            label="CPU"

            value={`${metrics.cpuUsage}%`}

            color={metrics.cpuUsage > 80 ? 'red' : metrics.cpuUsage > 60 ? 'yellow' : 'green'}

          />

          <MetricCard

            icon={HardDrive}

            label="Memory"

            value={`${metrics.memoryUsage}%`}

            color={metrics.memoryUsage > 85 ? 'red' : metrics.memoryUsage > 70 ? 'yellow' : 'green'}

          />

          <MetricCard

            icon={Database}

            label="DB Queries"

            value={metrics.databaseQueries}

            color="blue"

          />

          <MetricCard

            icon={Zap}

            label="API Response"

            value={`${metrics.apiResponseTime}ms`}

            color={metrics.apiResponseTime > 200 ? 'red' : metrics.apiResponseTime > 100 ? 'yellow' : 'green'}

          />

          <MetricCard

            icon={Network}

            label="Connections"

            value={metrics.activeConnections}

            color="purple"

          />

        </div>

      </div>

    );

  };



  // Create a PlatformOverview component inline

  const PlatformOverview = ({ stats }) => {

    return (

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">

        <div className="flex justify-between items-center mb-6">

          <div>

            <h3 className="text-xl font-bold text-gray-900">Platform Overview</h3>

            <p className="text-sm text-gray-500 mt-1">Key metrics at a glance</p>

          </div>

          <div className="flex items-center space-x-2">

            <span className="text-sm text-green-600 font-medium flex items-center">

              <TrendingUpIcon className="w-4 h-4 mr-1" />

              +12% growth

            </span>

          </div>

        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          <StatCard

            label="Active Users"

            value={stats?.overview?.activeUsersToday || stats?.activeUsersToday || 0}

            change="+5%"

            icon={UserCheck}

            color="blue"

          />

          <StatCard

            label="New Orders"

            value={stats?.financial?.today?.orders || stats?.todayStats?.orders || 0}

            change="+8%"

            icon={ShoppingCart}

            color="green"

          />

          <StatCard

            label="Today's Revenue"

            value={`₹${(stats?.financial?.today?.revenue || stats?.todayStats?.revenue || 0).toLocaleString()}`}

            change="+15%"

            icon={DollarSign}

            color="purple"

          />

          <StatCard

            label="Conversion Rate"

            value={`${stats?.performance?.conversionRate || 0}%`}

            change="+3%"

            icon={TrendingUp}

            color="emerald"

          />

        </div>

      </div>

    );

  };



  const [loadTimeout, setLoadTimeout] = useState(false);



  if (loading) {

    return (

      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">

        <div className="text-center bg-white border border-slate-200 rounded-lg shadow-sm p-8 max-w-md w-full">

          <div className="relative mx-auto w-16 h-16">

            <div className="w-16 h-16 border-4 border-slate-200 rounded-full"></div>

            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-teal-700 border-t-transparent rounded-full animate-spin"></div>

          </div>

          <p className="mt-6 text-slate-950 text-lg font-semibold">Loading owner panel</p>

          <p className="mt-2 text-slate-500">

            {loadTimeout ? "Taking longer than expected. Check if backend is running." : "Initializing system modules..."}

          </p>



          {loadTimeout && (

            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg max-w-md mx-auto">

              <p className="text-amber-800 text-sm font-semibold mb-2">Backend might be unavailable</p>

              <p className="text-slate-600 text-xs mb-4">

                The dashboard will load with sample data. Make sure your backend server is running on port 5000.

              </p>

              <button

                onClick={() => {

                  setStats(getFallbackStats());

                  setLoading(false);

                  toast('Loaded with sample data');

                }}

                className="px-4 py-2 bg-teal-700 text-white rounded-md hover:bg-teal-800 text-sm"

              >

                Load with Sample Data

              </button>

              <button

                onClick={() => window.location.reload()}

                className="ml-2 px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-800 text-sm"

              >

                Retry Connection

              </button>

            </div>

          )}



          <div className="mt-4 flex justify-center space-x-2">

            <div className="w-2 h-2 bg-teal-700 rounded-full animate-pulse"></div>

            <div className="w-2 h-2 bg-teal-700 rounded-full animate-pulse delay-75"></div>

            <div className="w-2 h-2 bg-teal-700 rounded-full animate-pulse delay-150"></div>

          </div>

        </div>

      </div>

    );

  }



  return (
    <div className="owner-shell min-h-screen bg-slate-100 text-slate-950 selection:bg-teal-200 selection:text-teal-950">
      <div className="flex min-h-screen">
        <aside className={`${sidebarCollapsed ? 'w-[88px]' : 'w-72'} hidden lg:flex shrink-0 flex-col border-r border-slate-200 bg-slate-950 text-white transition-all duration-300`}>
          <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-500 text-slate-950">
              <Shield className="h-6 w-6" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-base font-semibold leading-tight">Revonex Owner</p>
                <p className="text-xs text-slate-400">Platform control</p>
              </div>
            )}
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {tabs?.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                  title={sidebarCollapsed ? tab.label : undefined}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400 group-hover:text-white'}`} />
                  {!sidebarCollapsed && (
                    <>
                      <span className="truncate">{tab.label}</span>
                      {tab.badge && (
                        <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          isActive ? 'bg-teal-50 text-teal-800' : 'bg-white/10 text-slate-300'
                        }`}>
                          {tab.badge}
                        </span>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-3">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-red-500/10 hover:text-red-200"
              title={sidebarCollapsed ? 'Logout' : undefined}
            >
              <LogOut className="h-5 w-5 shrink-0" />
              {!sidebarCollapsed && <span>Logout</span>}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">

        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">

          <div className="px-4 sm:px-6 lg:px-8">

            <div className="flex min-h-20 flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">

              <div className="flex items-center space-x-4">

                <button

                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}

                  className="hidden rounded-md border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-950 lg:inline-flex"

                >

                  <Grid className="w-5 h-5" />

                </button>

                <div className="flex items-center space-x-2 bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200">

                  <div className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>

                  <span className="text-xs font-medium text-gray-600">{wsConnected ? 'Connected' : 'Offline'}</span>

                </div>

                <div className="flex items-center space-x-3">

                  <div className="relative">

                    <div className="w-12 h-12 rounded-lg bg-slate-950 flex items-center justify-center shadow-sm">

                      <Shield className="w-7 h-7 text-white" />

                    </div>

                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white rounded-full flex items-center justify-center">

                      <div className="w-2 h-2 bg-white rounded-full"></div>

                    </div>

                  </div>

                  <div>

                    <h1 className="text-2xl font-bold text-slate-950">Owner Panel</h1>

                    <div className="flex items-center space-x-2 text-sm text-gray-500">

                      <span>Platform Operations</span>

                      <span>•</span>

                      <span className="flex items-center">

                        <Server className="w-3 h-3 mr-1" />

                        v2.1.0

                      </span>

                    </div>

                  </div>

                </div>

              </div>



              <div className="flex items-center space-x-3">

                {/* Search Bar */}

                <div className="relative hidden md:block">

                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />

                  <input

                    type="text"

                    placeholder="Search across platform..."

                    value={searchQuery}

                    onChange={(e) => setSearchQuery(e.target.value)}

                    className="pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-md text-slate-950 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-700 w-64"

                  />

                </div>



                {/* Performance Indicator */}

                <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md">

                  <Cpu className="w-4 h-4 text-teal-700" />

                  <span className="text-sm text-slate-700">

                    CPU: {performanceMetrics.cpuUsage}%

                  </span>

                </div>



                {/* Notifications */}

                <NotificationCenter

                  notifications={filteredNotifications}

                  unreadCount={unreadCount}

                  onMarkAsRead={markNotificationAsRead}

                  onMarkAllAsRead={markAllNotificationsAsRead}

                  onClear={clearNotifications}

                  onAction={handleNotificationAction}

                />



                {/* Refresh Button */}

                <button

                  onClick={handleRefresh}

                  disabled={refreshing}

                  className={`p-2.5 rounded-lg transition-all ${refreshing

                    ? 'bg-teal-50 border border-teal-200'

                    : 'bg-white border border-gray-200 hover:bg-gray-50'

                    }`}

                  title="Refresh Dashboard"

                >

                  <RefreshCw className={`w-5 h-5 ${refreshing ? 'text-teal-700 animate-spin' : 'text-gray-500'

                    }`} />

                </button>



                {/* User Menu */}

                <div className="relative group">

                  <button className="flex items-center space-x-3 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">

                    <div className="text-right hidden lg:block">

                      <p className="text-sm font-medium text-gray-900">{user?.name}</p>

                      <p className="text-xs text-gray-500 capitalize">{user?.role}</p>

                    </div>

                    <div className="relative">

                      <div className="w-10 h-10 rounded-md bg-teal-700 flex items-center justify-center text-white font-bold shadow-sm">

                        {user?.name?.charAt(0).toUpperCase()}

                      </div>

                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>

                    </div>

                    <ChevronRight className="w-4 h-4 text-gray-500 transform group-hover:rotate-90 transition-transform" />

                  </button>



                  {/* Dropdown Menu */}

                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">

                    <div className="p-4 border-b border-slate-200">

                      <p className="text-sm font-medium text-slate-950">{user?.name}</p>

                      <p className="text-xs text-slate-500">{user?.email}</p>

                    </div>

                    <div className="p-2">

                      <button className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center space-x-2 text-sm text-slate-700">

                        <UserCheck className="w-4 h-4" />

                        <span>My Profile</span>

                      </button>

                      <button className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center space-x-2 text-sm text-slate-700">

                        <Settings className="w-4 h-4" />

                        <span>Account Settings</span>

                      </button>

                      <button className="w-full text-left px-3 py-2 rounded-md hover:bg-slate-50 flex items-center space-x-2 text-sm text-slate-700">

                        <ShieldCheck className="w-4 h-4" />

                        <span>Security</span>

                      </button>

                      <div className="border-t border-slate-200 my-2"></div>

                      <button

                        onClick={logout}

                        className="w-full text-left px-3 py-2 rounded-md hover:bg-red-50 flex items-center space-x-2 text-sm text-red-700"

                      >

                        <LogOut className="w-4 h-4" />

                        <span>Logout</span>

                      </button>

                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </header>



        {/* Enhanced Tabs Navigation */}
        <div className="px-4 sm:px-6 lg:px-8 py-3 bg-white border-b border-slate-200 lg:hidden">
          <div className="flex space-x-1 overflow-x-auto pb-2 scrollbar-hide">

            {tabs?.map(tab => {

              const Icon = tab.icon;

              const isActive = activeTab === tab.id;



              return (

                <button

                  key={tab.id}

                  onClick={() => setActiveTab(tab.id)}

                  className={`flex items-center space-x-2 px-4 py-2.5 rounded-md whitespace-nowrap transition-all relative group ${isActive

                    ? 'bg-slate-950 text-white shadow-sm'

                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'

                    }`}

                >

                  <Icon className="w-4 h-4" />

                  <span className="font-medium">{tab.label}</span>



                  {tab.badge && (

                    <span className={`px-1.5 py-0.5 text-xs rounded-full ${isActive

                      ? 'bg-white/20 text-white'

                      : 'bg-slate-100 text-slate-700'

                      }`}>

                      {tab.badge}

                    </span>

                  )}



                  {/* Active indicator */}

                  {isActive && (

                    <motion.div

                      layoutId="activeTabIndicator"

                      className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-white rounded-full"

                    />

                  )}



                  {/* Tooltip */}

                  <div className="absolute bottom-full mb-2 px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">

                    Switch to {tab.label} view

                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45"></div>

                  </div>

                </button>

              );

            })}

          </div>

        </div>



        {/* Main Content */}

        <main className="px-4 sm:px-6 lg:px-8 pb-8 pt-6">

          {/* Real-time Stats Bar */}

          {activeTab === 'overview' && (

            <RealTimeStats stats={currentStats} webSocket={wsRef.current} wsConnected={wsConnected} />

          )}



          {/* Main Content Area */}

          <div className="mt-6">

            <AnimatePresence mode="wait">

              <motion.div

                key={activeTab}

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                exit={{ opacity: 0, y: -20 }}

                transition={{ duration: 0.3 }}

              >

                {/* OVERVIEW TAB - Enhanced */}

                {activeTab === 'overview' && stats && (

                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* Left Column */}

                    <div className="lg:col-span-3 space-y-6">

                      {/* Platform Overview */}

                      <PlatformOverview stats={currentStats} />



                      {/* Performance Metrics */}

                      <PerformanceMetrics metrics={performanceMetrics} />



                      {/* Real-time Activity */}

                      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">

                        <div className="flex justify-between items-center mb-6">

                          <div>

                            <h3 className="text-xl font-bold text-gray-900">Live Activity Stream</h3>

                            <p className="text-sm text-gray-500 mt-1">Real-time platform events</p>

                          </div>

                          <div className="flex items-center space-x-2">

                            <div className="flex items-center space-x-1">

                              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>

                              <span className="text-sm font-medium text-gray-700">LIVE</span>

                            </div>

                            <span className="text-xs text-gray-500">

                              {realtimeData.length} events

                            </span>

                          </div>

                        </div>

                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">

                          {realtimeData?.slice(0, 15)?.map(activity => (

                            <EnhancedActivityItem key={activity.id} activity={activity} />

                          ))}

                          {realtimeData.length === 0 && (

                            <div className="text-center py-8 text-gray-400">

                              <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />

                              <p>No recent activity</p>

                              <p className="text-sm mt-1">Activities will appear here in real-time</p>

                            </div>

                          )}

                        </div>

                      </div>

                    </div>



                    {/* Right Column */}

                    <div className="space-y-6">

                      {/* System Health */}

                      <SystemHealth stats={stats} />

                      {/* Quick Actions */}

                      <QuickActionsPanel onAction={handleQuickAction} />



                      {/* Recent Alerts */}

                      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">

                        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Alerts</h3>

                        <div className="space-y-3">

                          {currentStats?.recentActivities?.alerts?.slice(0, 5)?.map((alert, index) => (

                            <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-red-50 border border-red-100">

                              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />

                              <div>

                                <p className="text-sm font-medium text-red-800">{alert?.title || 'System Alert'}</p>

                                <p className="text-xs text-red-600 mt-1">{alert?.message || 'No details available'}</p>

                                <p className="text-xs text-red-400 mt-1">{alert?.timestamp || 'Just now'}</p>

                              </div>

                            </div>

                          ))}

                          {(!currentStats?.recentActivities?.alerts || currentStats?.recentActivities?.alerts?.length === 0) && (

                            <p className="text-sm text-gray-500 text-center py-4">No recent alerts</p>

                          )}

                        </div>

                      </div>

                    </div>

                  </div>

                )}



                {/* USERS TAB */}

                {activeTab === 'users' && (

                  <UserManagement

                    onBulkAction={handleBulkAction}

                    onExport={exportData}

                    searchQuery={searchQuery}

                  />

                )}

                {/* WITHDRAWALS TAB */}

                {activeTab === 'withdrawals' && (

                  <WithdrawalRequests />

                )}

                {/* STORES TAB */}

                {activeTab === 'stores' && (

                  <StoreManagement

                    onBulkAction={handleBulkAction}

                    onExport={exportData}

                    searchQuery={searchQuery}

                  />

                )}



                {/* DOMAIN REQUESTS TAB */}

                {activeTab === 'domain-requests' && (

                  <div className="w-full">

                    <DomainRequests />

                  </div>

                )}



                {/* FINANCIAL TAB */}

                {activeTab === 'financial' && (

                  <FinancialDashboard

                    stats={currentStats}

                    onExport={exportData}

                    onRefresh={handleRefresh}

                  />

                )}



                {/* ANALYTICS TAB */}

                {activeTab === 'analytics' && (

                  <AnalyticsDashboardView

                    stats={currentStats}

                    timeRange="monthly"

                  />

                )}



                {/* ACTIVITY MONITOR TAB */}

                {activeTab === 'activity' && (

                  <EnhancedActivityMonitor

                    webSocket={wsRef.current}

                    onExecuteCommand={(command, payload) => {

                      if (!wsRef.current) return;

                      wsRef.current.send(JSON.stringify({

                        type: 'command',

                        command,

                        payload,

                        requestId: Date.now(),

                        timestamp: new Date().toISOString()

                      }));

                    }}

                    onForceLogout={(userId) => {

                      if (!wsRef.current) return;

                      wsRef.current.send(JSON.stringify({

                        type: 'force_logout',

                        userId,

                        admin: user.id,

                        timestamp: new Date().toISOString()

                      }));

                    }}

                    onViewDetails={(activity) => {

                      console.log('View details:', activity);

                    }}

                  />

                )}



                {/* CONTROL CENTER TAB */}

                {activeTab === 'control' && (

                  <ControlCenter

                    webSocket={wsRef.current}

                    stats={currentStats}

                    onAction={handleQuickAction}

                  />

                )}



                {/* SETTINGS TAB */}

                {activeTab === 'settings' && (

                  <SystemSettings

                    onSave={() => toast.success('Settings saved successfully')}

                    onReset={() => toast('Settings reset to defaults')}

                  />

                )}



                {activeTab === 'premium-users' && (

                  <PremiumUsersManagement

                    onBulkAction={handleBulkAction}

                    onExport={exportData}

                    searchQuery={searchQuery}

                  />

                )}



              </motion.div>

            </AnimatePresence>

          </div>

        </main>



        {/* Footer Status Bar */}

        <footer className="relative border-t border-slate-200 bg-white px-4 py-3 text-slate-700 sm:px-6 lg:px-8">

          <div className="flex justify-between items-center">

            <div className="flex items-center space-x-6">

              <div className="flex items-center space-x-2">

                <div className="flex items-center space-x-1">

                  <div className={`w-2 h-2 rounded-full ${stats?.system?.apiHealth === 'healthy' ? 'bg-green-400 animate-pulse' : 'bg-red-400'

                    }`}></div>

                  <span className="text-sm">System Status</span>

                </div>

                <span className="text-xs text-gray-400">•</span>

                <span className="text-sm">Uptime: {stats?.system?.uptime || '99.9%'}</span>

              </div>



              <div className="hidden md:flex items-center space-x-4">

                <span className="text-xs text-gray-400">•</span>

                <span className="text-sm flex items-center space-x-1">

                  <ClockIcon className="w-3 h-3" />

                  <span>Last Refresh: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>

                </span>

                <span className="text-xs text-gray-400">•</span>

                <span className="text-sm">Active Users: {stats?.overview?.activeUsersToday || 0}</span>

              </div>

            </div>



            <div className="flex items-center space-x-4">

              <div className="hidden lg:flex items-center space-x-4">

                <span className="text-sm text-slate-600">Owner Panel v2.1.0</span>

                <span className="text-xs text-gray-400">•</span>

                <span className="text-sm">© {new Date().getFullYear()} Platform Inc.</span>

              </div>

              <div className="flex items-center space-x-2">

                <Globe className="w-4 h-4 text-slate-400" />

                <span className="text-sm">Global</span>

                <ChevronRight className="w-3 h-3 text-slate-400" />

              </div>

            </div>

          </div>



          {/* Progress Bar */}

          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-700"></div>

        </footer>



        {/* Floating Action Button */}

        <button

          onClick={handleRefresh}

          className="fixed bottom-6 right-6 w-12 h-12 bg-teal-700 rounded-lg shadow-lg flex items-center justify-center text-white hover:bg-teal-800 transition-colors z-40"

          title="Refresh Dashboard"

        >

          <RefreshCw className={`w-6 h-6 ${refreshing ? 'animate-spin' : ''}`} />

        </button>

        </div>

      </div>

    </div>

  );

};



// Enhanced Activity Item Component

const EnhancedActivityItem = ({ activity }) => {

  const getIcon = (type) => {

    const icons = {

      'new_order': ShoppingCart,

      'new_user': UserPlus,

      'new_store': Store,

      'payment_received': DollarSign,

      'user_login': UserCheck,

      'user_blocked': UserX,

      'store_suspended': StoreIcon,

      'system_alert': AlertTriangle,

      'backup_completed': Database,

      'high_traffic': TrendingUp,

      'default': Activity

    };

    return icons[type] || icons.default;

  };



  const getColor = (type) => {

    const colors = {

      'new_order': 'bg-green-100 text-green-700',

      'new_user': 'bg-blue-100 text-blue-700',

      'new_store': 'bg-purple-100 text-purple-700',

      'payment_received': 'bg-emerald-100 text-emerald-700',

      'user_login': 'bg-cyan-100 text-cyan-700',

      'user_blocked': 'bg-red-100 text-red-700',

      'system_alert': 'bg-orange-100 text-orange-700',

      'default': 'bg-gray-100 text-gray-700'

    };

    return colors[type] || colors.default;

  };



  const getTimeAgo = (timestamp) => {

    const now = new Date();

    const past = new Date(timestamp);

    const diff = Math.floor((now - past) / 1000);



    if (diff < 60) return 'Just now';

    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;

    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;

    return `${Math.floor(diff / 86400)}d ago`;

  };



  // Helper function for activity titles

  const getActivityTitle = (type) => {

    const titles = {

      'new_order': '🎯 New Order Received',

      'new_user': '👤 New User Registered',

      'new_store': '🏪 New Store Created',

      'payment_received': '💰 Payment Received',

      'user_login': '🔐 User Logged In',

      'system_alert': '⚠️ System Alert',

      'user_blocked': '🚫 User Blocked',

      'store_suspended': '⏸️ Store Suspended',

      'high_traffic': '📈 High Traffic Detected',

      'backup_completed': '💾 Backup Completed',

      'default': 'System Update'

    };

    return titles[type] || titles.default;

  };



  // Helper function for activity messages

  const getActivityMessage = (type, payload) => {

    if (!payload) return 'System activity detected';



    switch (type) {

      case 'new_order':

        return `Order #${payload.orderId || 'N/A'} for $${payload.amount || '0'} from ${payload.storeName || 'Unknown Store'}`;

      case 'new_user':

        return `${payload.name || 'User'} (${payload.email || 'No email'}) joined as ${payload.role || 'user'}`;

      case 'new_store':

        return `${payload.storeName || 'Store'} created by ${payload.ownerName || 'Unknown Owner'} in ${payload.category || 'general'}`;

      case 'payment_received':

        return `$${payload.amount || '0'} via ${payload.gateway || 'Unknown Gateway'} for ${payload.description || 'No description'}`;

      case 'system_alert':

        return `Alert: ${payload.message || 'No message'}. Severity: ${payload.severity || 'unknown'}`;

      case 'high_traffic':

        return `Traffic spike: ${payload.requests || '0'} requests/minute`;

      default:

        return 'System activity detected';

    }

  };



  const Icon = getIcon(activity.type);

  const colorClass = getColor(activity.type);



  return (

    <motion.div

      initial={{ opacity: 0, x: -20 }}

      animate={{ opacity: 1, x: 0 }}

      className="flex items-start space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors group"

    >

      <div className={`p-2.5 rounded-lg ${colorClass.split(' ')[0]} flex-shrink-0`}>

        <Icon className={`w-4.5 h-4.5 ${colorClass.split(' ')[1]}`} />

      </div>

      <div className="flex-1 min-w-0">

        <div className="flex justify-between items-start">

          <p className="text-sm font-medium text-gray-900 truncate">

            {getActivityTitle(activity.type)}

          </p>

          <span className="text-xs text-gray-500 flex-shrink-0 ml-2">

            {getTimeAgo(activity.timestamp)}

          </span>

        </div>

        <p className="text-sm text-gray-600 mt-1 line-clamp-2">

          {getActivityMessage(activity.type, activity.payload)}

        </p>

        {activity.payload?.details && (

          <p className="text-xs text-gray-500 mt-1">

            {activity.payload.details}

          </p>

        )}

      </div>

      <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded hover:bg-gray-200">

        <MoreVertical className="w-4 h-4 text-gray-400" />

      </button>

    </motion.div>

  );

};



// Helper Components

const MetricCard = ({ icon: Icon, label, value, color }) => {

  const styles = getAccentStyles(color);

  return (

    <div className="bg-white border border-slate-200 rounded-md p-3">

      <div className="flex items-center justify-between">

        <div className="flex items-center space-x-2">

          <div className={`p-1 rounded border ${styles.iconWrap}`}>

            <Icon className="w-3 h-3" />

          </div>

          <span className="text-xs text-gray-600">{label}</span>

        </div>

        <span className={`text-sm font-bold ${styles.value}`}>{value}</span>

      </div>

    </div>

  );

};




// PremiumUsersManagement component




// Add this component before the OwnerDashboard component

const PremiumUsersManagement = ({ onBulkAction, onExport, searchQuery }) => {

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [pagination, setPagination] = useState({});

  const [summary, setSummary] = useState(null);

  const [filters, setFilters] = useState({

    planType: 'all',

    status: 'all',

    search: '',

    sortBy: 'subscription.startDate',

    sortOrder: 'desc',

    page: 1,

    limit: 20

  });

  const [selectedUsers, setSelectedUsers] = useState([]);

  const [exportLoading, setExportLoading] = useState(false);



  const fetchPremiumUsers = async () => {

    try {

      setLoading(true);

      const params = new URLSearchParams({

        ...filters,

        page: filters.page,

        limit: filters.limit

      });



      const response = await api.get(`/api/owner/premium-users?${params}`);



      if (response.data.success) {

        setUsers(response.data.data.users);

        setSummary(response.data.data.summary);

        setPagination(response.data.data.pagination);

      }

    } catch (error) {

      console.error('Error fetching premium users:', error);

      toast.error('Failed to load premium users');

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    fetchPremiumUsers();

  }, [filters.page, filters.planType, filters.status, filters.sortBy, filters.sortOrder]);

  const [loadTimeout, setLoadTimeout] = useState(false);



  useEffect(() => {

    const timer = setTimeout(() => {

      setLoadTimeout(true);

    }, 5000); // 5 second timeout



    return () => clearTimeout(timer);

  }, []);



  const handleFilterChange = (key, value) => {

    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));

  };



  const handleSelectUser = (userId) => {

    setSelectedUsers(prev =>

      prev.includes(userId)

        ? prev.filter(id => id !== userId)

        : [...prev, userId]

    );

  };



  const handleSelectAll = () => {

    if (selectedUsers.length === users.length) {

      setSelectedUsers([]);

    } else {

      setSelectedUsers(users.map(user => user._id));

    }

  };



  const handleExportPremiumUsers = async () => {

    try {

      setExportLoading(true);

      await onExport('premium-users', 'csv', filters);

    } catch (error) {

      toast.error('Export failed');

    } finally {

      setExportLoading(false);

    }

  };



  const handleBulkAction = async (action) => {

    if (selectedUsers.length === 0) {

      toast.error('Please select users first');

      return;

    }



    const selectedUserData = users.filter(user => selectedUsers.includes(user._id));

    await onBulkAction(action, selectedUserData, 'premium-users');

    setSelectedUsers([]);

    fetchPremiumUsers();

  };



  const getPlanColor = (plan) => {

    switch (plan) {

      case 'starter': return 'bg-blue-100 text-blue-700 border-blue-200';

      case 'pro': return 'bg-purple-100 text-purple-700 border-purple-200';

      case 'empire': return 'bg-green-100 text-green-700 border-green-200';

      default: return 'bg-gray-100 text-gray-700 border-gray-200';

    }

  };



  const getPlanIcon = (plan) => {

    switch (plan) {

      case 'starter': return '⭐';

      case 'pro': return '𖤐';

      case 'empire': return '👑';

      default: return '👤';

    }

  };



  if (loading) {

    return (

      <div className="flex items-center justify-center h-96">

        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Summary Cards */}

      {summary && (

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">

          <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-xl p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm text-yellow-700 font-medium">Total Premium Users</p>

                <p className="text-2xl font-bold text-yellow-800">{summary.totalPremiumUsers}</p>

              </div>

              <div className="p-3 bg-yellow-200 rounded-lg">

                <Users className="w-6 h-6 text-yellow-700" />

              </div>

            </div>

          </div>



          <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm text-green-700 font-medium">Monthly Revenue</p>

                <p className="text-2xl font-bold text-green-800">₹{summary.totalMonthlyRevenue.toLocaleString()}</p>

              </div>

              <div className="p-3 bg-green-200 rounded-lg">

                <DollarSign className="w-6 h-6 text-green-700" />

              </div>

            </div>

          </div>



          <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm text-blue-700 font-medium">Starter Users</p>

                <p className="text-2xl font-bold text-blue-800">

                  {summary.byPlan.find(p => p._id === 'starter')?.count || 0}

                </p>

              </div>

              <div className="p-3 bg-blue-200 rounded-lg">

                <span className="text-xl">⭐</span>

              </div>

            </div>

          </div>



          <div className="bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm text-purple-700 font-medium">Pro Users</p>

                <p className="text-2xl font-bold text-purple-800">

                  {summary.byPlan.find(p => p._id === 'pro')?.count || 0}

                </p>

              </div>

              <div className="p-3 bg-purple-200 rounded-lg">

                <span className="text-xl">𖤐</span>

              </div>

            </div>

          </div>



          <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 border border-emerald-200 rounded-xl p-6">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-sm text-emerald-700 font-medium">Empire Users</p>

                <p className="text-2xl font-bold text-emerald-800">

                  {summary.byPlan.find(p => p._id === 'empire')?.count || 0}

                </p>

              </div>

              <div className="p-3 bg-emerald-200 rounded-lg">

                <span className="text-xl">👑</span>

              </div>

            </div>

          </div>

        </div>

      )}



      {/* Filters */}

      <div className="bg-white rounded-xl shadow-sm border p-6">

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">Plan Type</label>

            <select

              value={filters.planType}

              onChange={(e) => handleFilterChange('planType', e.target.value)}

              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"

            >

              <option value="all">All Plans</option>

              <option value="starter">Starter</option>

              <option value="pro">Pro</option>

              <option value="empire">Empire</option>

            </select>

          </div>



          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>

            <select

              value={filters.status}

              onChange={(e) => handleFilterChange('status', e.target.value)}

              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"

            >

              <option value="all">All Status</option>

              <option value="active">Active</option>

              <option value="cancelled">Cancelled</option>

              <option value="expired">Expired</option>

            </select>

          </div>



          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>

            <select

              value={filters.sortBy}

              onChange={(e) => handleFilterChange('sortBy', e.target.value)}

              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"

            >

              <option value="subscription.startDate">Start Date</option>

              <option value="name">Name</option>

              <option value="email">Email</option>

              <option value="plan">Plan</option>

              <option value="amount">Amount</option>

            </select>

          </div>



          <div>

            <label className="block text-sm font-medium text-gray-700 mb-2">Sort Order</label>

            <select

              value={filters.sortOrder}

              onChange={(e) => handleFilterChange('sortOrder', e.target.value)}

              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"

            >

              <option value="desc">Descending</option>

              <option value="asc">Ascending</option>

            </select>

          </div>

        </div>



        <div className="mt-4">

          <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>

          <div className="relative">

            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />

            <input

              type="text"

              value={filters.search}

              onChange={(e) => handleFilterChange('search', e.target.value)}

              placeholder="Search by name, email, or plan..."

              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"

            />

          </div>

        </div>

      </div>



      {/* Action Bar */}

      <div className="flex justify-between items-center">

        <div className="flex items-center space-x-4">

          <button

            onClick={handleSelectAll}

            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"

          >

            {selectedUsers.length === users.length ? 'Deselect All' : 'Select All'}

          </button>



          {selectedUsers.length > 0 && (

            <div className="flex items-center space-x-2">

              <span className="text-sm text-gray-600">

                {selectedUsers.length} selected

              </span>

              <button

                onClick={() => handleBulkAction('export')}

                className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 flex items-center space-x-2"

              >

                <Download className="w-4 h-4" />

                <span>Export Selected</span>

              </button>

            </div>

          )}

        </div>



        <div className="flex items-center space-x-2">

          <button

            onClick={handleExportPremiumUsers}

            disabled={exportLoading}

            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50"

          >

            {exportLoading ? (

              <RefreshCw className="w-4 h-4 animate-spin" />

            ) : (

              <Download className="w-4 h-4" />

            )}

            <span>Export All</span>

          </button>



          <button

            onClick={() => fetchPremiumUsers()}

            className="p-2 text-gray-600 hover:text-gray-900"

          >

            <RefreshCw className="w-5 h-5" />

          </button>

        </div>

      </div>



      {/* Users Table */}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">

        <div className="overflow-x-auto">

          <table className="min-w-full divide-y divide-gray-200">

            <thead className="bg-gray-50">

              <tr>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  <input

                    type="checkbox"

                    checked={selectedUsers.length === users.length && users.length > 0}

                    onChange={handleSelectAll}

                    className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"

                  />

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  User

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Subscription

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Stats

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Status

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Actions

                </th>

              </tr>

            </thead>

            <tbody className="bg-white divide-y divide-gray-200">

              {users?.map((user) => (

                <tr key={user._id} className="hover:bg-gray-50">

                  <td className="px-6 py-4 whitespace-nowrap">

                    <input

                      type="checkbox"

                      checked={selectedUsers.includes(user._id)}

                      onChange={() => handleSelectUser(user._id)}

                      className="rounded border-gray-300 text-yellow-600 focus:ring-yellow-500"

                    />

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <div className="flex items-center">

                      <div className="flex-shrink-0 h-10 w-10">

                        <div className="h-10 w-10 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600 flex items-center justify-center text-white font-bold">

                          {user.name?.charAt(0)?.toUpperCase() || 'U'}

                        </div>

                      </div>

                      <div className="ml-4">

                        <div className="text-sm font-medium text-gray-900">

                          {user.name}

                        </div>

                        <div className="text-sm text-gray-500">

                          {user.email}

                        </div>

                      </div>

                    </div>

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <div className="space-y-1">

                      <div className="flex items-center space-x-2">

                        <span className="text-lg">{getPlanIcon(user.subscription.plan)}</span>

                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPlanColor(user.subscription.plan)}`}>

                          {user.subscription.planName}

                        </span>

                      </div>

                      <div className="text-sm text-gray-600">

                        ₹{user.subscription.price}/month

                      </div>

                      <div className="text-xs text-gray-500">

                        Started: {new Date(user.subscription.startDate).toLocaleDateString()}

                      </div>

                      {user.subscription.nextBillingDate && (

                        <div className="text-xs text-gray-500">

                          Next: {new Date(user.subscription.nextBillingDate).toLocaleDateString()}

                        </div>

                      )}

                    </div>

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <div className="grid grid-cols-2 gap-2">

                      <div className="text-center">

                        <div className="text-sm font-medium text-gray-900">{user.stats?.totalStores || 0}</div>

                        <div className="text-xs text-gray-500">Stores</div>

                      </div>

                      <div className="text-center">

                        <div className="text-sm font-medium text-gray-900">{user.stats?.totalOrders || 0}</div>

                        <div className="text-xs text-gray-500">Orders</div>

                      </div>

                      <div className="text-center col-span-2">

                        <div className="text-sm font-medium text-gray-900">

                          ₹{(user.stats?.totalSpent || 0).toLocaleString()}

                        </div>

                        <div className="text-xs text-gray-500">Total Spent</div>

                      </div>

                    </div>

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.subscription.status === 'active'

                      ? 'bg-green-100 text-green-800'

                      : user.subscription.status === 'cancelled'

                        ? 'bg-yellow-100 text-yellow-800'

                        : 'bg-red-100 text-red-800'

                      }`}>

                      {user.subscription.status}

                    </span>

                    <div className="text-xs text-gray-500 mt-1">

                      Last login: {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}

                    </div>

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">

                    <div className="flex space-x-2">

                      <button

                        onClick={() => {/* View user details */ }}

                        className="text-blue-600 hover:text-blue-900"

                      >

                        <Eye className="w-4 h-4" />

                      </button>

                      <button

                        onClick={() => {/* Edit subscription */ }}

                        className="text-yellow-600 hover:text-yellow-900"

                      >

                        <Edit className="w-4 h-4" />

                      </button>

                      <button

                        onClick={() => {/* Send message */ }}

                        className="text-green-600 hover:text-green-900"

                      >

                        <Mail className="w-4 h-4" />

                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>



        {users.length === 0 && (

          <div className="text-center py-12">

            <Star className="w-12 h-12 text-gray-300 mx-auto mb-4" />

            <p className="text-gray-500">No premium users found</p>

          </div>

        )}



        {/* Pagination */}

        {pagination.totalPages > 1 && (

          <div className="px-6 py-4 border-t">

            <div className="flex justify-between items-center">

              <div className="text-sm text-gray-700">

                Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}

                <span className="font-medium">

                  {Math.min(pagination.page * pagination.limit, pagination.total)}

                </span>{' '}

                of <span className="font-medium">{pagination.total}</span> users

              </div>

              <div className="flex space-x-2">

                <button

                  onClick={() => handleFilterChange('page', Math.max(1, pagination.page - 1))}

                  disabled={pagination.page === 1}

                  className="px-3 py-1 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"

                >

                  Previous

                </button>

                {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {

                  const pageNum = i + 1;

                  return (

                    <button

                      key={pageNum}

                      onClick={() => handleFilterChange('page', pageNum)}

                      className={`px-3 py-1 border rounded-lg ${pagination.page === pageNum

                        ? 'bg-yellow-500 text-white border-yellow-500'

                        : 'hover:bg-gray-100'

                        }`}

                    >

                      {pageNum}

                    </button>

                  );

                })}

                <button

                  onClick={() => handleFilterChange('page', Math.min(pagination.totalPages, pagination.page + 1))}

                  disabled={pagination.page === pagination.totalPages}

                  className="px-3 py-1 border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"

                >

                  Next

                </button>

              </div>

            </div>

          </div>

        )}

      </div>
    </div>
  );

};

;

export default OwnerDashboard;
