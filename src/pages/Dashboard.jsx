// ==================== DASHBOARD.JSX ====================

import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';

import { getStoreUrl } from '../utils/subdomain';

import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';

import VIPCardsPage from './VIPCardsPage';
import CouponsManagement from '../components/CouponsManagement';
import SalesAnalytics from '../components/dashboard/SalesAnalytics';
import CustomerAnalytics from '../components/dashboard/CustomerAnalytics';
import TrafficAnalytics from '../components/dashboard/TrafficAnalytics';
import ProductAnalytics from '../components/dashboard/ProductAnalytics';
import ProductManager from '../components/dashboard/ProductManager';
import StaffLayout from '../components/dashboard/staff/StaffLayout';
import StaffInvitations from '../components/dashboard/staff/StaffInvitations';
import StaffRoom from '../components/dashboard/staff/StaffRoom';

import CustomDomainPage from '../components/CustomDomainPage';
import ConnectDomainPage from '../components/dashboard/ConnectDomainPage';
import WithdrawMoney from './WithdrawMoney';
import PendingWithdrawals from './PendingWithdrawls';
import WithdrawalHistory from './WithdrawlHistory';
import FundsManager from '../components/dashboard/FundsManager';
import NotificationsTab from '../components/dashboard/NotificationsTab';
import RevenueManager from '../components/dashboard/RevenueManager';
import StoreBuilder from '../components/builder/StoreBuilder';
import DdosProtection from '../components/dashboard/DdosProtection';
import ApplyStaff from '../components/dashboard/marketplace/ApplyStaff';
import EcommerceSettings from '../components/dashboard/EcommerceSettings';
import SellerOrders from '../components/dashboard/SellerOrders';
import HireStaff from '../components/dashboard/marketplace/HireStaff';
import MyRequests from '../components/dashboard/marketplace/MyRequests';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import PluginContext, { PluginProvider } from '../contexts/PluginContext';
import pluginRegistry from '../plugins/pluginRegistry';
import PluginStore from '../components/dashboard/plugins/PluginStore';
import DiscordPlugin from '../components/dashboard/plugins/DiscordPlugin';
import TelegramPlugin from '../components/dashboard/plugins/TelegramPlugin';
import DashboardAddProduct from '../components/DashboardAddProduct';
import EnhancedOrdersDashboard from '../components/dashboard/EnhancedOrdersDashboard';
import OrderAnalytics from '../components/dashboard/OrderAnalytics';
import DashboardAnalytics from '../components/dashboard/DashboardAnalytics';
import StoreSettings from '../components/dashboard/StoreSettings';
import PageManager from '../components/dashboard/PageManager';
import FriendsPage from '../components/dashboard/FriendsPage';
import ComparisonDashboard from '../components/dashboard/ComparisonDashboard';
import {
  LayoutDashboard, Package, ShoppingCart, Users, BarChart3, Settings,
  Plus, Store, Grid, Tag, PackageCheck, ShoppingBasket, RefreshCw,
  DollarSign, Globe, CreditCard, Sparkles, ChevronDown, ChevronRight,
  LogOut, HelpCircle, CheckCircle, Clock, AlertCircle, TrendingUp, Trash2,
  Eye, Download, Wallet, Activity, TrendingDown, AlertTriangle, Star,
  History, Edit, Loader, Copy, ExternalLink, ChevronLeft, Menu, User, Bell, Layout, Shield, Coffee, Briefcase,
  UserCheck, Link2, Code2, ShoppingBag, Gamepad2, Send
} from 'lucide-react';



const formatRelativeTime = (date) => {

  if (!date) return 'Never';

  const now = new Date();

  const past = new Date(date);

  const diffInSeconds = Math.floor((now - past) / 1000);



  if (diffInSeconds < 60) return 'Just now';

  const diffInMinutes = Math.floor(diffInSeconds / 60);

  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

  const diffInHours = Math.floor(diffInMinutes / 60);

  if (diffInHours < 24) return `${diffInHours}h ago`;

  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInDays < 7) return `${diffInDays}d ago`;

  const diffInWeeks = Math.floor(diffInDays / 7);

  if (diffInWeeks < 4) return `${diffInWeeks}w ago`;

  return past.toLocaleDateString('en-IN', {

    month: 'short',

    day: 'numeric',

    year: diffInDays > 365 ? 'numeric' : undefined

  });

};



const getAvatarEmoji = (name) => {

  if (!name) return '👤';

  const emojis = ['👨‍💻', '👩‍🎨', '👨‍🎤', '👩‍🔬', '👨‍𓆩⚝𓆪', '👩‍💼', '👨‍🍳', '👩‍🌾', '👨‍🏫', '👩‍🚒'];

  const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return emojis[index % emojis.length];

};



const formatCurrency = (amount, currency = 'INR') => {

  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {

    style: 'currency',

    currency: currency,

    minimumFractionDigits: 2,

    maximumFractionDigits: 2

  }).format(amount || 0);

};



const formatNumber = (num) => {

  return new Intl.NumberFormat('en-US').format(num || 0);

};



const getImageUrl = (imagePath) => {

  if (!imagePath) return null;

  if (imagePath.startsWith('https')) return imagePath;

  return `${process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com'}${imagePath}`;

};



// ==================== SIDEBAR COMPONENT ====================

const Sidebar = ({
  activeTab,
  setActiveTab,
  stores,
  selectedStore,
  setSelectedStore,
  onDeleteStore,
  sidebarOpen,
  setSidebarOpen,
  stats,
  staffInvitations = []
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pluginCtx = React.useContext(PluginContext);
  const isPluginInstalled = pluginCtx ? pluginCtx.isInstalled : () => false;

  // Deduplicate stores by _id
  const uniqueStores = React.useMemo(() => {
    return Array.from(new Map((stores || []).map(store => [store._id, store])).values());
  }, [stores]);



  const [expandedItems, setExpandedItems] = useState({

    products: false,

    orders: false,

    customers: false,

    marketing: false,

    analytics: false,

    withdrawals: false,

    settings: false

  });



  const toggleExpand = (item) => {

    setExpandedItems(prev => ({

      ...prev,

      [item]: !prev[item]

    }));

  };



  const handleNavigation = (item) => {
    if (item.path) {
      navigate(item.path);
    } else {
      setActiveTab(item.id);
    }
  };


  const handleSubNavigation = (subItem) => {
    if (subItem.path) {
      navigate(subItem.path);
    } else {
      setActiveTab(subItem.id);
    }
  };



  const isStaffView = selectedStore?.role === 'staff';

  const baseNavigationItems = [

    {

      id: 'dashboard',

      label: 'Dashboard',

      icon: LayoutDashboard,

      path: '/dashboard',

      onClick: () => handleNavigation({ id: 'dashboard', path: '/dashboard' })
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      path: '/dashboard/notifications',
      onClick: () => handleNavigation({ id: 'notifications', path: '/dashboard/notifications' })
    },
    {
      id: 'store-customization',
      label: 'Store Customization',
      icon: Layout,
      path: '/dashboard/builder',
      onClick: () => handleNavigation({ id: 'store-customization', path: '/dashboard/builder' })
    },
    {
      id: 'pages',
      label: 'Custom Pages',
      icon: Globe,
      path: '/dashboard/pages',
      onClick: () => handleNavigation({ id: 'pages', path: '/dashboard/pages' })
    },
    // {
    //   id: 'ddos-protection',
    //   label: 'DDoS Protection',
    //   icon: Shield,
    //   path: '/dashboard/ddos',
    //   path: '/dashboard/ddos',
    //   onClick: () => handleNavigation({ id: 'ddos-protection', path: '/dashboard/ddos' })
    // },
    {
      id: 'staff',
      label: 'Staff Management',
      icon: Users,
      path: '/dashboard/staff',
      onClick: () => handleNavigation({ id: 'staff', path: '/dashboard/staff' })
    },
    // {
    //   id: 'ads-manager',
    //   label: 'Ads Manager',
    //   icon: ExternalLink, // Or simpler icon like Target
    //   path: '/dashboard/ads',
    //   onClick: () => handleNavigation({ id: 'ads-manager', path: '/dashboard/ads' })
    // },
    // Requests: "it will appear to only those who are actively staff"
    // Update: Allowing 'owner' to see it too for verification/management purposes.
    // Fallback: Check if user is owner directly (selectedStore.owner === user._id) 
    // This handles the case where backend hasn't restarted yet to provide 'role'.
    ...((['staff', 'owner'].includes(selectedStore?.role) || selectedStore?.owner === user?._id || selectedStore?.owner === user?.id) ? [{
      id: 'staff-room',
      label: 'Staff Room',
      icon: Coffee,
      path: '/dashboard/staff-room',
      onClick: () => handleNavigation({ id: 'staff-room', path: '/dashboard/staff-room' })
    }] : []),
    {
      id: 'hire-staff',
      label: 'Hire Staff',
      icon: Briefcase,
      path: '/dashboard/hire',
      onClick: () => handleNavigation({ id: 'hire-staff', path: '/dashboard/hire' })
    },
    {
      id: 'apply-staff',
      label: 'Staff Profile',
      icon: User,
      path: '/dashboard/apply',
      onClick: () => handleNavigation({ id: 'apply-staff', path: '/dashboard/apply' })
    },
    {
      id: 'my-requests',
      label: 'Job Offers',
      icon: User, // Or Inbox
      path: '/dashboard/requests',
      onClick: () => handleNavigation({ id: 'my-requests', path: '/dashboard/requests' })
    },
    {

      id: 'orders',

      label: 'Orders',

      icon: ShoppingCart,

      subItems: [

        {

          id: 'all-orders',

          label: 'All Orders',

          icon: ShoppingBasket,

          path: '/dashboard/orders',

          onClick: () => handleSubNavigation({ id: 'all-orders', path: '/dashboard/orders' })

        },

        {

          id: 'order-analytics',

          label: 'Order Analytics',

          icon: BarChart3,

          path: '/dashboard/orders/analytics',

          onClick: () => handleSubNavigation({ id: 'order-analytics', path: '/dashboard/orders/analytics' })

        },

      ]

    },

    ...(staffInvitations.length > 0 ? [{
      id: 'staff-invitations',
      label: `Staff Invitations (${staffInvitations.length})`,
      icon: User, // Using existing User icon or Mail
      path: '/dashboard/staff/invitations',
      onClick: () => handleNavigation({ id: 'staff-invitations', path: '/dashboard/staff/invitations' })
    }] : []),

    {
      id: 'domains',
      label: 'Domains',
      icon: Globe,
      subItems: [
        {
          id: 'domain-settings',
          label: 'Buy Domain',
          icon: ShoppingCart,
          path: '/dashboard/store/domain-settings',
          onClick: () => handleSubNavigation({ id: 'domain-settings', path: '/dashboard/store/domain-settings' })
        },
        {
          id: 'connect-domain',
          label: 'Connect Domain',
          icon: Link2,
          path: '/dashboard/store/connect-domain',
          onClick: () => handleSubNavigation({ id: 'connect-domain', path: '/dashboard/store/connect-domain' })
        }
      ]
    },

    {

      id: 'products',

      label: 'Products',

      icon: Package,

      subItems: [

        {

          id: 'all-products',

          label: 'All Products',

          icon: Grid,

          path: '/dashboard/products',

          onClick: () => handleSubNavigation({ id: 'all-products', path: '/dashboard/products' })

        },

        {

          id: 'add-product',

          label: 'Add Product',

          icon: Plus,

          path: '/dashboard/products/add',

          onClick: () => handleSubNavigation({ id: 'add-product', path: '/dashboard/products/add' })

        },

        {

          id: 'coupons',

          label: 'Coupons & Discounts',

          icon: Tag,

          path: '/dashboard/templates/CouponsManagement',

          onClick: () => handleSubNavigation({ id: 'coupons', path: '/dashboard/templates/CouponsManagement' })

        },

        {

          id: 'inventory',

          label: 'Inventory',

          icon: PackageCheck,

          path: '/dashboard/products/inventory',

          onClick: () => handleSubNavigation({ id: 'inventory', path: '/dashboard/products/inventory' })

        }

      ]

    },

    {

      id: 'analytics',

      label: 'Analytics',

      icon: BarChart3,

      subItems: [

        {

          id: 'sales',

          label: 'Sales Analytics',

          icon: DollarSign,

          path: '/dashboard/analytics/sales',

          onClick: () => handleSubNavigation({ id: 'sales', path: '/dashboard/analytics/sales' })

        },

        {

          id: 'traffic',

          label: 'Traffic Analytics',

          icon: Globe,

          path: '/dashboard/analytics/traffic',

          onClick: () => handleSubNavigation({ id: 'traffic', path: '/dashboard/analytics/traffic' })

        },

        {

          id: 'customer',

          label: 'Customer Analytics',

          icon: Users,

          path: '/dashboard/analytics/customer',

          onClick: () => handleSubNavigation({ id: 'customer', path: '/dashboard/analytics/customer' })

        },

        {

          id: 'product',

          label: 'Product Analytics',

          icon: Package,

          path: '/dashboard/analytics/product',

          onClick: () => handleSubNavigation({ id: 'product', path: '/dashboard/analytics/product' })

        },

      ]

    },

    {

      id: 'withdrawals',

      label: 'Withdrawals',

      icon: CreditCard,

      subItems: [

        {

          id: 'withdraw-money',

          label: 'Withdraw Money',

          icon: DollarSign,

          path: '/dashboard/withdraw',

          onClick: () => handleSubNavigation({ id: 'withdraw-money', path: '/dashboard/withdraw' })

        },

        {

          id: 'pending-withdrawals',

          label: 'Pending Withdrawals',

          icon: Clock,

          path: '/dashboard/withdraw/pending',

          onClick: () => handleSubNavigation({ id: 'pending-withdrawals', path: '/dashboard/withdraw/pending' })

        },

        {

          id: 'withdrawal-history',

          label: 'Withdrawal History',

          icon: History,

          path: '/dashboard/withdraw/history',

          onClick: () => handleSubNavigation({ id: 'withdrawal-history', path: '/dashboard/withdraw/history' })

        }

      ]

    },

    {

      id: 'vip-cards',

      label: 'VIP Cards',

      icon: CreditCard,

      path: '/dashboard/vip-cards',

      onClick: () => handleNavigation({ id: 'vip-cards', path: '/dashboard/vip-cards' })

    },

    {
      id: 'advanced-pricing',
      label: 'Pricing Rules',
      icon: Tag,
      path: '/dashboard/advanced-pricing',
      onClick: () => handleNavigation({ id: 'advanced-pricing', path: '/dashboard/advanced-pricing' })
    },
    {
      id: 'code-editor',
      label: 'Code Editor',
      icon: Code2,
      path: '/dashboard/code-editor',
      onClick: () => handleNavigation({ id: 'code-editor', path: '/dashboard/code-editor' })
    },
    {
      id: 'ai-customize',
      label: 'AI Customize',
      icon: Sparkles,
      path: '/dashboard/ai-customize',
      onClick: () => handleNavigation({ id: 'ai-customize', path: '/dashboard/ai-customize' })
    },
    {
      id: 'discord-notifications',
      label: 'Discord',
      icon: Gamepad2,
      path: '/dashboard/discord-notifications',
      onClick: () => handleNavigation({ id: 'discord-notifications', path: '/dashboard/discord-notifications' })
    },
    {
      id: 'telegram-notifications',
      label: 'Telegram',
      icon: Send,
      path: '/dashboard/telegram-notifications',
      onClick: () => handleNavigation({ id: 'telegram-notifications', path: '/dashboard/telegram-notifications' })
    },
    {
      id: 'dropshipping-shopping',
      label: 'Shopping',
      icon: ShoppingBag,
      path: '/dashboard/dropshipping/shopping',
      onClick: () => handleNavigation({ id: 'dropshipping-shopping', path: '/dashboard/dropshipping/shopping' })
    },
    {
      id: 'dropshipping-inventory',
      label: 'Manage Inventory',
      icon: PackageCheck,
      path: '/dashboard/dropshipping/inventory',
      onClick: () => handleNavigation({ id: 'dropshipping-inventory', path: '/dashboard/dropshipping/inventory' })
    },
    {
      id: 'plugin-store',
      label: 'Plugin Store',
      icon: Sparkles,
      path: '/dashboard/plugin-store',
      onClick: () => handleNavigation({ id: 'plugin-store', path: '/dashboard/plugin-store' })
    },
    // {
    //   id: 'store-settings',
    //   label: 'Global Settings',
    //   icon: Settings,
    //   path: '/dashboard/settings',
    //   onClick: () => handleNavigation({ id: 'store-settings', path: '/dashboard/settings' })
    // },
    {
      id: 'ecommerce-config',
      label: 'Ecommerce Settings',
      icon: ShoppingCart,
      path: '/dashboard/ecommerce',
      onClick: () => handleNavigation({ id: 'ecommerce-config', path: '/dashboard/ecommerce' })
    },
    {
      id: 'friends',
      label: 'Friends',
      icon: UserCheck,
      path: '/dashboard/friends',
      onClick: () => handleNavigation({ id: 'friends', path: '/dashboard/friends' })
    },

    {

      id: 'store-funds',

      label: 'Account Funds',

      icon: Wallet,

      path: '/dashboard/funds',

      onClick: () => handleNavigation({ id: 'store-funds', path: '/dashboard/funds' })

    },

    {

      id: 'revenue-manager',

      label: 'Revenue Manager',

      icon: TrendingUp,

      path: '/dashboard/revenue',

      onClick: () => handleNavigation({ id: 'revenue-manager', path: '/dashboard/revenue' })

    }

  ];

  const navigationItems = (isStaffView
    ? baseNavigationItems.filter(item => {
      // Essential items for all staff
      if (['dashboard', 'staff-room', 'notifications', 'profile', 'staff-invitations'].includes(item.id)) return true;

      const perms = selectedStore?.permissions || {};

      // If the staff has been granted "all" permissions (e.g. Super Admin role)
      if (perms.all) return true;

      // Granular permission mapping based on backend Role model
      if (item.id === 'products') return perms.inventory?.view;
      if (item.id === 'orders') return perms.orders?.view;
      if (item.id === 'analytics') return perms.analytics?.view_sales || perms.analytics?.view_staff;
      if (item.id === 'staff') return perms.staff?.view;
      if (item.id === 'store-customization') return perms.builder?.use_builder;
      if (item.id === 'domain-settings') return perms.builder?.use_builder;
      if (item.id === 'store-settings') return perms.staff?.manage_roles;
      if (item.id === 'vip-cards') return perms.inventory?.view;
      if (item.id === 'ddos-protection') return perms.builder?.use_builder;

      return false;
    })
    : baseNavigationItems).filter(item => !['DELETE_ME_DOMAIN'].includes(item.id)).filter(item => {
      // Hide sidebar entries for plugins that are not installed
      const pluginSidebarMap = {
        'vip-cards': 'vip-cards',
        'staff': 'staff-management',
        'staff-room': 'staff-management',
        'apply-staff': 'staff-management',
        'hire-staff': 'hire-staff',
        'my-requests': 'hire-staff',
        'ads-manager': 'ads-manager',
        'store-funds': 'account-funds',
        'revenue-manager': 'revenue-manager',
        'advanced-pricing': 'advanced-pricing',
        'code-editor': 'code-editor',
        'ai-customize': 'ai-customize',
        'discord-notifications': 'discord-notifications',
        'telegram-notifications': 'telegram-notifications',
        'dropshipping-shopping': 'dropshipping-offline',
        'dropshipping-inventory': 'dropshipping-offline'
      };
      const pluginId = pluginSidebarMap[item.id];
      if (pluginId) return isPluginInstalled(pluginId);
      return true;
    });

  // Function to refresh stores list
  const refreshStores = async () => {

    try {

      const response = await api.get('/api/stores/my-stores');

      // The parent component should ideally be updating the stores state

      // But since we don't have direct access to setStores here easily without prop drilling or context

      // We'll rely on the parent (Dashboard) passing a refresh function or just ensure the deletion logic updates the list



      // Actually, looking at the code, 'stores' is passed as a prop. 

      // The deletion happens in the parent or we need to trigger a refresh there.

      // Let's see how onDeleteStore is handled.

      // It's passed as a prop: onDeleteStore

    } catch (error) {

      console.error('Failed to refresh stores:', error);

    }

  };



  return (

    <>

      {sidebarOpen && (

        <div

          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"

          onClick={() => setSidebarOpen(false)}

        />

      )}



      <motion.div

        initial={false}

        animate={{

          x: sidebarOpen ? 0 : (typeof window !== 'undefined' && window.innerWidth < 1024 ? -300 : 0),

          width: sidebarOpen ? 288 : 80,

          margin: sidebarOpen ? 0 : (typeof window !== 'undefined' && window.innerWidth >= 1024 ? '12px 16px' : 0),

          borderRadius: sidebarOpen ? 0 : (typeof window !== 'undefined' && window.innerWidth >= 1024 ? '24px' : 0)

        }}

        transition={{ type: 'spring', damping: 25, stiffness: 180 }}

        className={`fixed left-0 top-0 h-[calc(100vh-24px)] transition-all duration-300 bg-black/40 backdrop-blur-2xl border-r border-white/10 z-50 overflow-y-auto overflow-x-hidden scrollbar-hide shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] ${sidebarOpen ? 'm-0 h-screen' : ''

          }`}

      >

        <div className="p-6 border-b border-gray-800/50 flex items-center justify-between">

          <motion.div

            whileHover={{ scale: 1.02 }}

            whileTap={{ scale: 0.98 }}

            onClick={() => navigate('/')}

            className="flex items-center gap-3 cursor-pointer group"

          >

            <div className="relative group">

              <motion.div

                animate={{ rotate: 360 }}

                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}

                className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 rounded-xl blur opacity-30 group-hover:opacity-100 transition-opacity"

              />

              <div className="relative w-10 h-10 rounded-xl bg-black flex items-center justify-center overflow-hidden border border-white/10 shadow-2xl">

                <img src="/revonexLogo.jpg" alt="Revonex Logo" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />

              </div>

            </div>

            {sidebarOpen && (

              <div>

                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent group-hover:from-purple-300 group-hover:via-pink-300 group-hover:to-orange-300 transition-all">

                  Your Dashboard

                </h1>

                <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">

                  Revonex Dashboard

                </p>

              </div>

            )}

          </motion.div>



          {/* Sidebar Toggle Button */}

          <motion.button

            whileHover={{ scale: 1.1 }}

            whileTap={{ scale: 0.9 }}

            onClick={() => setSidebarOpen(!sidebarOpen)}

            className="p-2 rounded-lg bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700/50"

            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}

          >

            {sidebarOpen ? (

              <ChevronLeft className="w-4 h-4 text-gray-300" />

            ) : (

              <ChevronRight className="w-4 h-4 text-gray-300" />

            )}

          </motion.button>

          {!sidebarOpen && (

            <div className="p-4 mt-auto">

              <motion.button

                whileHover={{ scale: 1.1 }}

                whileTap={{ scale: 0.9 }}

                onClick={() => setSidebarOpen(true)}

                className="w-full p-3 rounded-xl bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 hover:border-purple-500/50 transition-all flex items-center justify-center"

                title="Expand sidebar"

              >

                <ChevronRight className="w-4 h-4 text-purple-400" />

              </motion.button>

            </div>

          )}

        </div>



        {/* Ultra Premium My Stores Section */}

        {sidebarOpen && (

          <motion.div

            initial={{ opacity: 0, y: -20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.3 }}

            className="p-6 border-b border-gray-800/50 bg-gradient-to-b from-gray-900/20 via-transparent to-transparent relative overflow-hidden"

          >

            {/* Background Glow Effects */}

            <div className="absolute inset-0 -z-10">

              <div className="absolute -top-20 -left-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl"></div>

              <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl"></div>

              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent"></div>

            </div>



            {/* Header with Animated Gradient */}

            <div className="flex items-center justify-between mb-6 relative">

              <div className="flex items-center gap-3">

                <div className="relative">

                  <motion.div

                    animate={{

                      rotate: [0, 360],

                    }}

                    transition={{

                      duration: 20,

                      repeat: Infinity,

                      ease: "linear"

                    }}

                    className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 rounded-xl blur opacity-30"

                  />

                  <div className="relative w-10 h-10 rounded-xl bg-gray-900 border border-gray-800/50 flex items-center justify-center">

                    <Store className="w-5 h-5 text-purple-400" />

                  </div>

                </div>

                <div>

                  <h3 className="text-sm font-semibold text-white tracking-wide">MY STORES</h3>

                  <p className="text-xs text-gray-400">Manage your digital empires</p>

                </div>

              </div>



              {/* Add Store Button with Glow Effect */}

              <motion.div

                whileHover={{ scale: 1.05 }}

                whileTap={{ scale: 0.95 }}

                className="relative group"

              >

                <motion.div

                  animate={{

                    scale: [1, 1.2, 1],

                  }}

                  transition={{

                    duration: 2,

                    repeat: Infinity,

                    repeatDelay: 5

                  }}

                  className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-0 group-hover:opacity-70 transition-opacity duration-500"

                />

                <Link

                  to="/create-store"

                  className="relative px-4 py-2.5 bg-gradient-to-r from-gray-900 to-gray-800 border border-gray-700/50 rounded-xl hover:border-purple-500/50 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-purple-500/20 flex items-center gap-2"

                >

                  <div className="relative">

                    <Plus className="w-3.5 h-3.5 text-purple-400" />

                    <div className="absolute -inset-1 bg-purple-500/20 blur rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>

                  </div>

                  <span className="text-sm font-medium text-white">New</span>

                </Link>

              </motion.div>

            </div>



            {/* Stores List with Premium Effects */}

            <div className={`space-y-3 max-h-72 overflow-y-auto pr-2 ${uniqueStores.length > 0 ? 'custom-scrollbar' : ''}`}>

              {uniqueStores.length > 0 ? uniqueStores.map(store => (

                <motion.div

                  key={store._id}

                  initial={{ opacity: 0, x: -20 }}

                  animate={{ opacity: 1, x: 0 }}

                  transition={{ duration: 0.3 }}

                  whileHover={{ scale: 1.02 }}

                  whileTap={{ scale: 0.98 }}

                  onClick={() => {

                    setSelectedStore(store);

                    toast.success(`𓆩⚝𓆪 Switched to ${store.storeName}`);

                  }}

                  className={`relative group cursor-pointer rounded-2xl p-4 transition-all duration-500 overflow-hidden ${selectedStore?._id === store._id

                    ? 'bg-gradient-to-r from-purple-900/30 via-purple-900/20 to-transparent border border-purple-500/40 shadow-[0_0_40px_-12px_rgba(168,85,247,0.6)]'

                    : 'bg-gradient-to-r from-gray-900/40 to-gray-900/20 border border-gray-700/30 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10'

                    }`}

                >

                  {/* Animated Background Glow */}

                  {selectedStore?._id === store._id && (

                    <>

                      <motion.div

                        initial={{ opacity: 0 }}

                        animate={{ opacity: [0.3, 0.6, 0.3] }}

                        transition={{ duration: 3, repeat: Infinity }}

                        className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 -z-10"

                      />

                      <motion.div

                        layoutId="activeStoreGlow"

                        className="absolute -inset-1 bg-gradient-to-r from-purple-600/30 via-pink-600/30 to-orange-600/30 blur-lg -z-20"

                      />

                    </>

                  )}



                  {/* Store Content */}

                  <div className="flex items-center gap-4 relative z-10">

                    {/* Animated Store Icon */}

                    <div className="relative">

                      <motion.div

                        animate={selectedStore?._id === store._id ? {

                          rotate: [0, 360],

                          scale: [1, 1.1, 1]

                        } : {}}

                        transition={selectedStore?._id === store._id ? {

                          rotate: { duration: 20, repeat: Infinity, ease: "linear" },

                          scale: { duration: 2, repeat: Infinity }

                        } : {}}

                        className={`w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden ${selectedStore?._id === store._id

                          ? 'bg-gradient-to-br from-purple-600 via-pink-600 to-orange-600 shadow-lg shadow-purple-500/30'

                          : 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 group-hover:border-purple-500/50'

                          }`}

                      >

                        {store.logo ? (

                          <img

                            src={getImageUrl(store.logo)}

                            alt={store.storeName}

                            className="w-full h-full object-cover"

                          />

                        ) : (

                          <Store className={`w-5 h-5 ${selectedStore?._id === store._id ? 'text-white' : 'text-purple-400 group-hover:text-purple-300'}`} />

                        )}

                      </motion.div>



                      {/* Status Indicator */}

                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-gray-900 ${store.status === 'active'

                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 shadow-[0_0_10px_rgba(52,211,153,0.5)]'

                        : 'bg-gradient-to-r from-amber-500 to-orange-500'

                        }`}>

                        {store.status === 'active' && (

                          <motion.div

                            animate={{ scale: [1, 1.5, 1] }}

                            transition={{ duration: 2, repeat: Infinity }}

                            className="absolute inset-0 rounded-full border-2 border-emerald-500/30"

                          />

                        )}

                      </div>

                    </div>



                    {/* Store Info */}

                    <div className="flex-1 min-w-0">

                      <div className="flex items-center gap-2 mb-1">

                        <h4 className={`font-bold truncate ${selectedStore?._id === store._id

                          ? 'text-white text-lg'

                          : 'text-gray-200 group-hover:text-white'

                          }`}>

                          {store.storeName}

                        </h4>

                        {selectedStore?._id === store._id && (

                          <motion.div

                            initial={{ scale: 0 }}

                            animate={{ scale: 1 }}

                            className="w-2 h-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500"

                          />

                        )}

                      </div>

                      <div className="flex items-center gap-2">

                        <span className="text-xs text-gray-400 font-mono truncate">

                          {store.storeSlug}.revonex.store

                        </span>

                        {store.template && (

                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-gradient-to-r from-purple-500/10 to-pink-500/10 text-purple-300 border border-purple-500/20">

                            {store.template}

                          </span>

                        )}

                      </div>

                    </div>



                    {/* Store Type Badge */}

                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${selectedStore?._id === store._id

                      ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white border border-purple-500/30'

                      : 'bg-gray-800/50 text-gray-400 border border-gray-700/30 group-hover:border-purple-500/30'

                      }`}>

                      {store.storeType || 'digital'}

                    </div>

                  </div>



                  {/* Progress Bar for Stats (Optional) */}

                  {selectedStore?._id === store._id && (

                    <motion.div

                      initial={{ opacity: 0, height: 0 }}

                      animate={{ opacity: 1, height: 'auto' }}

                      className="mt-4 pt-3 border-t border-purple-500/20"

                    >

                      <div className="grid grid-cols-2 gap-3">

                        <div>

                          <div className="flex justify-between text-xs text-gray-400 mb-1">

                            <span>Performance</span>

                            <span className="text-emerald-400">85%</span>

                          </div>

                          <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">

                            <motion.div

                              initial={{ width: 0 }}

                              animate={{ width: '85%' }}

                              transition={{ duration: 1 }}

                              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"

                            />

                          </div>

                        </div>

                        <div>

                          <div className="flex justify-between text-xs text-gray-400 mb-1">

                            <span>Engagement</span>

                            <span className="text-purple-400">72%</span>

                          </div>

                          <div className="h-1.5 rounded-full bg-gray-800 overflow-hidden">

                            <motion.div

                              initial={{ width: 0 }}

                              animate={{ width: '72%' }}

                              transition={{ duration: 1, delay: 0.2 }}

                              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"

                            />

                          </div>

                        </div>

                      </div>

                    </motion.div>

                  )}



                  {/* Hover Actions */}

                  <div className={`absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${selectedStore?._id === store._id && 'opacity-100'}`}>

                    <motion.button

                      whileHover={{ scale: 1.1 }}

                      whileTap={{ scale: 0.9 }}

                      className="p-1.5 rounded-lg bg-gray-800/50 hover:bg-purple-500/20 border border-gray-700/50 hover:border-purple-500/50 transition-all"

                      onClick={(e) => {

                        e.stopPropagation();

                        navigator.clipboard.writeText(`${store.storeSlug}.revonex.store`);

                        toast.success('✨ Store link copied!');

                      }}

                      title="Copy Link"

                    >

                      <Copy className="w-3 h-3 text-gray-400 hover:text-purple-300" />

                    </motion.button>

                    <motion.button

                      whileHover={{ scale: 1.1 }}

                      whileTap={{ scale: 0.9 }}

                      className="p-1.5 rounded-lg bg-gray-800/50 hover:bg-blue-500/20 border border-gray-700/50 hover:border-blue-500/50 transition-all"

                      onClick={(e) => {

                        e.stopPropagation();

                        window.open(getStoreUrl(store.storeSlug), '_blank');

                      }}

                      title="View Store"

                    >

                      <ExternalLink className="w-3 h-3 text-gray-400 hover:text-blue-300" />

                    </motion.button>

                  </div>

                </motion.div>

              )) : (

                // Empty State

                <motion.div

                  initial={{ opacity: 0 }}

                  animate={{ opacity: 1 }}

                  className="text-center py-8 px-4 rounded-2xl bg-gradient-to-b from-gray-900/30 to-gray-900/10 border border-gray-700/30"

                >

                  <div className="relative w-16 h-16 mx-auto mb-4">

                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-xl"></div>

                    <div className="relative w-full h-full bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-full flex items-center justify-center">

                      <Store className="w-6 h-6 text-gray-600" />

                    </div>

                  </div>

                  <h4 className="text-sm font-semibold text-gray-300 mb-2">No Stores Yet</h4>

                  <p className="text-xs text-gray-500 mb-4">Create your first digital storefront</p>

                  <motion.button

                    whileHover={{ scale: 1.05 }}

                    whileTap={{ scale: 0.95 }}

                    onClick={() => navigate('/create-store')}

                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-purple-500/20 transition-all"

                  >

                    + Create Store

                  </motion.button>

                </motion.div>

              )}

            </div>



            {/* Stats Summary */}

            {stores.length > 0 && (

              <motion.div

                initial={{ opacity: 0 }}

                animate={{ opacity: 1 }}

                transition={{ delay: 0.2 }}

                className="mt-6 pt-4 border-t border-gray-800/30"

              >

                <div className="grid grid-cols-3 gap-3">

                  <div className="text-center">

                    <div className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">

                      {stores.length}

                    </div>

                    <div className="text-xs text-gray-400">Stores</div>

                  </div>

                  <div className="text-center">

                    <div className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">

                      {stores.filter(s => s.status === 'active').length}

                    </div>

                    <div className="text-xs text-gray-400">Active</div>

                  </div>

                  <div className="text-center">

                    <div className="text-xl font-bold bg-gradient-to-r from-orange-400 to-amber-400 bg-clip-text text-transparent">

                      {stats?.totalProducts || 0}

                    </div>

                    <div className="text-xs text-gray-400">Products</div>

                  </div>

                </div>

              </motion.div>

            )}

          </motion.div>

        )}



        <nav className="p-4 space-y-1">

          {navigationItems.map((item) => (

            <div key={item.id}>

              {item.subItems ? (

                <>

                  <motion.button

                    whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.05)' }}

                    onClick={() => {

                      if (sidebarOpen) {

                        toggleExpand(item.id);

                      } else {

                        if (item.onClick) {

                          item.onClick();

                        } else {

                          setSidebarOpen(true);

                          toggleExpand(item.id);

                        }

                      }

                    }}

                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-300 group border border-transparent ${expandedItems[item.id] ? 'bg-white/5 border-white/5' : ''

                      }`}

                  >

                    <div className="flex items-center gap-3">

                      <div className="relative">

                        <motion.div

                          animate={expandedItems[item.id] ? { scale: 1.1, color: '#a855f7' } : {}}

                          className="text-gray-400 group-hover:text-white transition-colors"

                        >

                          <item.icon className="w-5 h-5" />

                        </motion.div>

                        <div className="absolute -inset-2 bg-gradient-to-r from-purple-600/10 to-pink-600/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity blur-sm" />

                      </div>

                      {sidebarOpen && (

                        <span className={`font-semibold tracking-wide transition-colors ${expandedItems[item.id] ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>

                          {item.label}

                        </span>

                      )}

                    </div>

                    {sidebarOpen && (

                      <motion.div

                        animate={{ rotate: expandedItems[item.id] ? 180 : 0 }}

                        transition={{ type: "spring", stiffness: 200 }}

                      >

                        <ChevronDown className={`w-4 h-4 transition-colors ${expandedItems[item.id] ? 'text-purple-400' : 'text-gray-500'}`} />

                      </motion.div>

                    )}

                  </motion.button>



                  <AnimatePresence>

                    {sidebarOpen && expandedItems[item.id] && (

                      <motion.div

                        initial={{ opacity: 0, height: 0 }}

                        animate={{ opacity: 1, height: 'auto' }}

                        exit={{ opacity: 0, height: 0 }}

                        className="ml-8 space-y-1 overflow-hidden"

                      >

                        {item.subItems.map(subItem => (

                          <motion.div

                            key={subItem.id}

                            whileHover={{ x: 4 }}

                          >

                            <button

                              onClick={subItem.onClick}

                              className={`w-full flex items-center gap-3 p-2.5 pl-4 rounded-xl transition-all group text-left relative overflow-hidden ${activeTab === subItem.id

                                ? 'text-purple-400 bg-purple-500/10 shadow-[inset_4px_0_12px_-4px_rgba(168,85,247,0.3)]'

                                : 'text-gray-400 hover:text-white hover:bg-white/5'

                                }`}

                            >

                              <div className="relative z-10">

                                <subItem.icon className="w-4 h-4" />

                              </div>

                              <span className="text-sm font-medium relative z-10">{subItem.label}</span>

                              {activeTab === subItem.id && (

                                <motion.div

                                  layoutId={`activeSub-${item.id}`}

                                  className="absolute left-0 top-2 bottom-2 w-1 bg-purple-500 rounded-r shadow-[0_0_10px_rgba(168,85,247,0.8)]"

                                />

                              )}

                            </button>

                          </motion.div>

                        ))}

                      </motion.div>

                    )}

                  </AnimatePresence>

                </>

              ) : (

                <motion.div

                  whileHover={{ x: 4 }}

                >

                  <button

                    onClick={item.onClick}

                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-500 relative group overflow-hidden ${activeTab === item.id

                      ? 'bg-gradient-to-r from-purple-600/20 to-transparent border-l-2 border-purple-500 shadow-[inset_10px_0_20px_-10px_rgba(168,85,247,0.2)]'

                      : 'hover:bg-white/5'

                      }`}

                  >

                    <div className="relative">

                      <motion.div

                        whileHover={{ scale: 1.2, rotate: 12 }}

                        className={`transition-colors duration-300 ${activeTab === item.id ? 'text-purple-400' : 'text-gray-400 group-hover:text-white'}`}

                      >

                        <item.icon className="w-5 h-5" />

                      </motion.div>

                      {activeTab === item.id && (

                        <div className="absolute -inset-2 bg-purple-500/20 rounded-full blur-md animate-pulse" />

                      )}

                    </div>

                    {sidebarOpen && (

                      <span className={`font-semibold tracking-wide transition-all duration-300 ${activeTab === item.id ? 'text-white' : 'text-gray-400 group-hover:text-white'}`}>

                        {item.label}

                      </span>

                    )}

                    {activeTab === item.id && (

                      <motion.div

                        layoutId="activeBar"

                        className="absolute right-0 top-1/4 bottom-1/4 w-1 bg-purple-500 rounded-l-full shadow-[0_0_10px_rgba(168,85,247,0.8)]"

                      />

                    )}

                  </button>

                </motion.div>

              )}

            </div>

          ))}

        </nav>



        {sidebarOpen && stores.length > 0 && (

          <div className="p-4 mt-4">

            <div className="bg-gradient-to-br from-gray-900/50 via-gray-900/30 to-transparent border border-white/5 rounded-2xl p-4 relative overflow-hidden group">

              <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-blue-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />



              <h4 className="font-bold text-xs mb-4 text-gray-400 uppercase tracking-widest relative z-10 flex items-center gap-2">

                <Settings className="w-3.5 h-3.5" />

                Store Management

              </h4>

              <div className="space-y-2 relative z-10">
                <motion.button
                  whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.05)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (selectedStore) {
                      window.open(getStoreUrl(selectedStore.storeSlug), '_blank');
                    } else {
                      toast.error('Please select a store first');
                    }
                  }}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl transition-all border border-transparent hover:border-white/5 group/btn"
                >
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center border border-amber-500/20 group-hover/btn:bg-amber-500/20 transition-all">
                    <Edit className="w-4 h-4 text-amber-400" />
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Visit Store</span>
                </motion.button>

                {/* <motion.button
                  whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.05)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSubNavigation({ id: 'domain-settings', path: '/dashboard/store/domain-settings' })}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all border border-transparent hover:border-white/5 group/btn ${activeTab === 'domain-settings' ? 'bg-white/5 border-white/10' : ''}`}
                >
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 group-hover/btn:bg-emerald-500/20 transition-all">
                    <Globe className="w-4 h-4 text-emerald-400" />
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Domain Settings</span>
                </motion.button> */}

                <motion.button
                  whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.05)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleNavigation({ id: 'store-funds', path: '/dashboard/funds' })}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all border border-transparent hover:border-white/5 group/btn ${activeTab === 'store-funds' ? 'bg-white/5 border-white/10' : ''}`}
                >
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20 group-hover/btn:bg-purple-500/20 transition-all">
                    <Wallet className="w-4 h-4 text-purple-400" />
                  </div>
                  <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Store Funds</span>
                </motion.button>

                {/* <motion.button
                  whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.05)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleNavigation({ id: 'store-settings', path: '/dashboard/store/settings' })}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-xl transition-all border border-transparent hover:border-white/5 group/btn ${activeTab === 'store-settings' ? 'bg-white/5 border-white/10' : ''}`}
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20 group-hover/btn:bg-blue-500/20 transition-all">
                    <Settings className="w-4 h-4 text-blue-400" />
                  </div>
                <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Store Settings</span>
                </motion.button> */}
              </div>

            </div>

          </div>

        )}



        {sidebarOpen && (

          <div className="p-4 mt-4 border-t border-gray-800/50">

            <div className="flex items-center justify-center gap-4">

              <button

                onClick={() => navigate('/contact')}

                className="p-2 rounded-lg hover:bg-gray-800/30 transition-all"

              >

                <HelpCircle className="w-4 h-4 text-gray-400" />

              </button>

              <button

                onClick={() => {

                  localStorage.removeItem('token');

                  navigate('/login');

                }}

                className="p-2 rounded-lg hover:bg-gray-800/30 transition-all"

              >

                <LogOut className="w-4 h-4 text-gray-400" />

              </button>

            </div>

          </div>

        )}

      </motion.div>

    </>

  );

};



// ==================== DASHBOARD HEADER COMPONENT ====================

const DashboardHeader = ({ user, selectedStore, activeTab, sidebarOpen, setSidebarOpen, onRefresh, onExport, onTimeRangeChange }) => {

  const [timeRange, setTimeRange] = useState('7d');

  const navigate = useNavigate();



  const getPageTitle = () => {

    const titles = {

      'dashboard': 'Dashboard',

      'all-products': 'Products',

      'add-product': 'Add Product',

      'all-orders': 'Orders',

      'all-customers': 'Customers',

      'withdraw-money': 'Withdraw',

      'pending-withdrawals': 'Pending',

      'withdrawal-history': 'History',

      'feedback': 'Feedback',

      'tickets': 'Tickets',

      'invoices': 'Invoices',

      'analytics': 'Analytics',

      'analytics': 'Analytics',
      'store-settings': 'Store Settings',
      'store': 'Settings'

    };

    return titles[activeTab] || activeTab;

  };



  return (

    <header className="sticky top-0 z-30 bg-gradient-to-b from-gray-900/95 to-gray-900/80 backdrop-blur-xl border-b border-gray-800/50">

      <div className="px-4 py-3 sm:px-6 sm:py-4">

        <div className="flex items-center justify-between gap-3">

          {/* Left Section */}

          <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">

            {/* Sidebar Toggle */}

            <motion.button

              whileHover={{ scale: 1.1 }}

              whileTap={{ scale: 0.9 }}

              onClick={() => setSidebarOpen(!sidebarOpen)}

              className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700/50 flex-shrink-0"

            >

              {sidebarOpen ? (

                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300" />

              ) : (

                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300 transform rotate-180" />

              )}

            </motion.button>



            {/* Logo/Brand */}

            <motion.div

              whileHover={{ scale: 1.05 }}

              whileTap={{ scale: 0.95 }}

              onClick={() => navigate('/')}

              className="cursor-pointer flex-shrink-0"

            >

              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg">

                {selectedStore ? (

                  <Store className="w-3.5 h-3.5 sm:w-5 sm:h-5" />

                ) : (

                  <Sparkles className="w-3.5 h-3.5 sm:w-5 sm:h-5" />

                )}

              </div>

            </motion.div>



            {/* Page Title & Breadcrumb */}

            <div className="flex-1 min-w-0">

              <div className="flex items-center gap-1 sm:gap-2">

                <h1 className="text-base sm:text-xl font-bold text-gray-100 truncate">

                  {getPageTitle()}

                </h1>

                <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 flex-shrink-0" />

                <span

                  onClick={() => navigate('/')}

                  className="text-xs sm:text-sm text-gray-400 hover:text-gray-300 cursor-pointer transition-colors truncate"

                >

                  Revonex

                </span>

              </div>

              {selectedStore && (

                <p className="text-xs text-gray-400 truncate mt-0.5">

                  {selectedStore.storeName} • {selectedStore.storeSlug}.revonex.store

                </p>

              )}

            </div>

          </div>



          {/* Right Section - Desktop */}

          <div className="hidden md:flex items-center gap-3">

            {activeTab === 'dashboard' && (

              <select

                value={timeRange}

                onChange={(e) => {

                  setTimeRange(e.target.value);

                  onTimeRangeChange?.(e.target.value);

                }}

                className="px-3 py-1.5 bg-gray-800/50 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"

              >

                <option value="24h">Last 24h</option>

                <option value="7d">Last 7d</option>

                <option value="30d">Last 30d</option>

                <option value="90d">Last 90d</option>

                <option value="1y">Last year</option>

              </select>

            )}



            <motion.button

              whileHover={{ scale: 1.05 }}

              whileTap={{ scale: 0.95 }}

              onClick={onRefresh}

              className="p-3 rounded-2xl bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700/50"

              title="Refresh"

            >

              <RefreshCw className="w-5 h-5 text-gray-300" />

            </motion.button>



            <motion.button

              whileHover={{ scale: 1.05 }}

              whileTap={{ scale: 0.95 }}

              onClick={onExport}

              className="p-3 rounded-2xl bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700/50"

              title="Export Data"

            >

              <Download className="w-5 h-5 text-gray-300" />

            </motion.button>



            <div className="flex items-center gap-3 pl-4 border-l border-gray-700">

              <div className="flex items-center gap-3">

                <div className="flex items-center gap-2 cursor-pointer group" onClick={() => navigate('/profile')}>

                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm font-bold shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform">

                    {user?.name?.charAt(0) || 'U'}

                  </div>

                  <div>

                    <div className="font-medium text-sm group-hover:text-purple-400 transition-colors">{user?.name || 'User'}</div>

                    <div className="text-xs text-gray-400">{user?.role || 'User'}</div>

                  </div>

                </div>

                <button

                  onClick={() => {

                    localStorage.removeItem('token');

                    localStorage.removeItem('user');

                    navigate('/login');

                  }}

                  className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 transition-all"

                  title="Logout"

                >

                  <LogOut className="w-5 h-5" />

                </button>

              </div>

            </div>

          </div>



          {/* Right Section - Mobile */}

          <div className="md:hidden flex items-center gap-2">

            <motion.button

              whileHover={{ scale: 1.05 }}

              whileTap={{ scale: 0.95 }}

              onClick={onRefresh}

              className="p-2.5 rounded-xl bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700/50"

              title="Refresh"

            >

              <RefreshCw className="w-4 h-4 text-gray-300" />

            </motion.button>



            <div

              onClick={() => navigate('/profile')}

              className="cursor-pointer"

            >

              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xs font-bold shadow-lg shadow-purple-500/20">

                {user?.name?.charAt(0) || 'U'}

              </div>

            </div>

          </div>

        </div>



        {/* Mobile Time Range Row */}

        {activeTab === 'dashboard' && (

          <div className="md:hidden flex items-center gap-2 mt-3 pt-3 border-t border-gray-800/50">

            <span className="text-xs text-gray-400 whitespace-nowrap">Time Range:</span>

            <select

              value={timeRange}

              onChange={(e) => {

                setTimeRange(e.target.value);

                onTimeRangeChange?.(e.target.value);

              }}

              className="flex-1 px-3 py-1.5 bg-gray-800/50 border border-gray-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"

            >

              <option value="24h">Last 24 hours</option>

              <option value="7d">Last 7 days</option>

              <option value="30d">Last 30 days</option>

              <option value="90d">Last 90 days</option>

            </select>

            <motion.button

              whileHover={{ scale: 1.05 }}

              whileTap={{ scale: 0.95 }}

              onClick={onExport}

              className="p-2.5 rounded-xl bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700/50"

              title="Export"

            >

              <Download className="w-4 h-4 text-gray-300" />

            </motion.button>

            <button

              onClick={() => {

                localStorage.removeItem('token');

                localStorage.removeItem('user');

                navigate('/login');

              }}

              className="p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 transition-all"

              title="Logout"

            >

              <LogOut className="w-4 h-4" />

            </button>

          </div>

        )}

      </div>

    </header>

  );

};



// ==================== ANALYTICS SECTION COMPONENT ====================

const AnalyticsSection = ({ analytics }) => {

  return (

    <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

      <h2 className="text-xl font-bold mb-6">Analytics Overview</h2>



      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

        <div className="bg-gray-800/30 p-4 rounded-xl">

          <h3 className="text-sm text-gray-400 mb-2">Order Status</h3>

          <div className="space-y-2">

            {analytics?.statusAnalysis && Object.entries(analytics.statusAnalysis).map(([status, count]) => (

              <div key={status} className="flex justify-between items-center">

                <span className="capitalize">{status}</span>

                <span className="font-semibold">{count}</span>

              </div>

            ))}

          </div>

        </div>



        <div className="bg-gray-800/30 p-4 rounded-xl">

          <h3 className="text-sm text-gray-400 mb-2">Payment Methods</h3>

          <div className="space-y-2">

            {analytics?.paymentAnalysis && Object.entries(analytics.paymentAnalysis).map(([method, count]) => (

              <div key={method} className="flex justify-between items-center">

                <span className="capitalize">{method}</span>

                <span className="font-semibold">{count}</span>

              </div>

            ))}

          </div>

        </div>



        <div className="bg-gray-800/30 p-4 rounded-xl">

          <h3 className="text-sm text-gray-400 mb-2">Customer Insights</h3>

          <div className="space-y-2">

            <div className="flex justify-between items-center">

              <span>Total Customers</span>

              <span className="font-semibold">{analytics?.customerAnalysis?.totalCustomers || 0}</span>

            </div>

            <div className="flex justify-between items-center">

              <span>Repeat Rate</span>

              <span className="font-semibold text-green-400">

                {analytics?.customerAnalysis?.repeatRate?.toFixed(1) || 0}%

              </span>

            </div>

            <div className="flex justify-between items-center">

              <span>Customer Growth</span>

              <span className="font-semibold text-green-400">

                {analytics?.customerAnalysis?.growth || 0}%

              </span>

            </div>

          </div>

        </div>

      </div>



      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        <div className="bg-gray-800/30 p-4 rounded-xl">

          <h3 className="text-sm text-gray-400 mb-2">Product Categories</h3>

          <div className="space-y-2">

            {analytics?.categoryAnalysis && Object.entries(analytics.categoryAnalysis).map(([category, count]) => (

              <div key={category} className="flex justify-between items-center">

                <span>{category}</span>

                <span className="font-semibold">{count}</span>

              </div>

            ))}

          </div>

        </div>



        <div className="bg-gray-800/30 p-4 rounded-xl">

          <h3 className="text-sm text-gray-400 mb-2">Top Products</h3>

          <div className="space-y-2">

            {analytics?.topProducts?.slice(0, 5).map((product, index) => (

              <div key={index} className="flex justify-between items-center">

                <span className="truncate max-w-[150px]">{product.name}</span>

                <span className="font-semibold">{product.sales} sales</span>

              </div>

            ))}

          </div>

        </div>

      </div>

    </div>

  );

};



// ==================== CUSTOMER INSIGHTS COMPONENT ====================

const CustomerInsights = ({ customers }) => {

  if (!customers || customers.length === 0) {

    return (

      <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

        <h2 className="text-xl font-bold mb-6">Top Customers</h2>

        <div className="text-center py-12 text-gray-500">

          <Users className="w-16 h-16 mx-auto mb-4" />

          <p>No customer data available</p>

        </div>

      </div>

    );

  }



  return (

    <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

      <h2 className="text-xl font-bold mb-6">Top Customers</h2>



      <div className="overflow-x-auto">

        <table className="w-full">

          <thead>

            <tr className="text-left text-sm text-gray-400 border-b border-gray-800">

              <th className="pb-3">Customer</th>

              <th className="pb-3">Orders</th>

              <th className="pb-3">Total Spent</th>

              <th className="pb-3">Avg Order</th>

              <th className="pb-3">Loyalty</th>

              <th className="pb-3">Last Order</th>

            </tr>

          </thead>

          <tbody>

            {customers.slice(0, 5).map((customer, index) => (

              <tr key={customer.email || index} className="border-b border-gray-800/30 hover:bg-gray-800/10">

                <td className="py-3">

                  <div className="flex items-center gap-3">

                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center">

                      {customer.name?.charAt(0) || 'C'}

                    </div>

                    <div>

                      <div className="font-medium">{customer.name || 'Unknown Customer'}</div>

                      <div className="text-sm text-gray-400">{customer.email || 'No email'}</div>

                    </div>

                  </div>

                </td>

                <td className="py-3">

                  <div className="font-semibold">{customer.totalOrders || 0}</div>

                </td>

                <td className="py-3">

                  <div className="font-bold">{formatCurrency(customer.totalSpent)}</div>

                </td>

                <td className="py-3">

                  <div>{formatCurrency(customer.avgOrderValue)}</div>

                </td>

                <td className="py-3">

                  <span className={`px-2 py-1 rounded-full text-xs ${customer.loyaltyLevel === 'VIP'

                    ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400'

                    : customer.loyaltyLevel === 'Regular'

                      ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400'

                      : 'bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-400'

                    }`}>

                    {customer.loyaltyLevel || 'New'}

                  </span>

                </td>

                <td className="py-3">

                  <div className="text-sm text-gray-400">

                    {customer.lastOrder ?

                      (typeof customer.lastOrder === 'string'

                        ? new Date(customer.lastOrder).toLocaleDateString()

                        : new Date(customer.lastOrder).toLocaleDateString()

                      ) : 'Never'

                    }

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>

  );

};



// ==================== PRODUCT PERFORMANCE COMPONENT ====================

const ProductPerformance = ({ products, store }) => {

  const [productStats, setProductStats] = useState([]);

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    if (store) {

      fetchProductPerformance();

    }

  }, [store]);



  const fetchProductPerformance = async () => {

    try {

      const response = await api.get(

        `/api/products/store/${store._id}`

      );



      if (response.data.success) {

        const productsData = response.data.data || [];

        const stats = productsData.slice(0, 5).map(product => ({

          id: product._id,

          name: product.name,

          price: product.price || 0,

          sales: product.salesCount || 0,

          revenue: product.price * (product.salesCount || 0),

          growth: product.growth || '0%',

          category: product.category || 'General'

        }));

        setProductStats(stats);

      }

    } catch (error) {

      setProductStats([]);

    } finally {

      setLoading(false);

    }

  };



  if (loading) {

    return (

      <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm">

        <div className="animate-pulse">

          <div className="h-6 bg-gray-800 rounded w-1/3 mb-6"></div>

          <div className="space-y-4">

            {[1, 2, 3, 4, 5].map(i => (

              <div key={i} className="h-12 bg-gray-800/50 rounded-xl"></div>

            ))}

          </div>

        </div>

      </div>

    );

  }



  if (productStats.length === 0) {

    return (

      <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm">

        <h2 className="text-xl font-bold mb-6">Product Performance</h2>

        <div className="text-center py-12 text-gray-500">

          <Package className="w-16 h-16 mx-auto mb-4" />

          <p>No product performance data available</p>

        </div>

      </div>

    );

  }



  return (

    <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm">

      <h2 className="text-xl font-bold mb-6">Product Performance</h2>

      <div className="space-y-4">

        {productStats.map((product, index) => (

          <motion.div

            key={product.id}

            whileHover={{ scale: 1.02 }}

            className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-gray-800/30 to-transparent hover:from-gray-800/50 hover:border-gray-700/50 transition-all duration-300 border border-gray-700/30"

          >

            <div className="flex items-center gap-4">

              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold ${index === 0 ? 'bg-gradient-to-br from-yellow-500 to-orange-500' :

                index === 1 ? 'bg-gradient-to-br from-purple-500 to-pink-500' :

                  index === 2 ? 'bg-gradient-to-br from-cyan-500 to-blue-500' :

                    'bg-gradient-to-br from-green-500 to-emerald-500'

                }`}>

                {index + 1}

              </div>

              <div>

                <h3 className="font-medium">{product.name}</h3>

                <div className="flex items-center gap-2 mt-1">

                  <span className="text-sm text-gray-400">{formatNumber(product.sales)} sales</span>

                  <div className="w-1 h-1 rounded-full bg-gray-600" />

                  <span className="text-sm text-green-400 flex items-center gap-1">

                    <TrendingUp className="w-3 h-3" />

                    {product.growth}

                  </span>

                </div>

              </div>

            </div>

          </motion.div>

        ))}

      </div>

    </div>

  );

};



// ==================== MAIN DASHBOARD COMPONENT ====================

const Dashboard = ({ children }) => {

  const [selectedStore, setSelectedStore] = useState(null);

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const location = useLocation();



  const [activeTab, setActiveTab] = useState('dashboard');
  const [compareFriend, setCompareFriend] = useState(null); // { userId, name } for ComparisonDashboard

  // Sync activeTab with URL for smooth navigation
  useEffect(() => {
    const pathToTab = {
      '/dashboard': 'dashboard',
      '/dashboard/vip-cards': 'vip-cards',
      '/dashboard/ecommerce': 'ecommerce',
      '/dashboard/plugin-store': 'plugin-store',
      '/dashboard/discord-notifications': 'discord-notifications',
      '/dashboard/telegram-notifications': 'telegram-notifications',
      '/dashboard/revenue': 'revenue-manager',
      '/dashboard/withdraw': 'withdraw-money',
      '/dashboard/withdraw/pending': 'pending-withdrawals',
      '/dashboard/withdraw/history': 'withdrawal-history',
      '/dashboard/funds': 'store-funds',
      '/dashboard/friends': 'friends',
      '/dashboard/settings': 'store-settings',
      '/dashboard/orders': 'all-orders',
      '/dashboard/customers': 'all-customers',
      '/dashboard/inventory': 'inventory'
    };

    // Find matching tab or stay current if it's a sub-route handled by Outlet
    const matchedTab = Object.entries(pathToTab).find(([path]) => location.pathname === path);
    if (matchedTab) {
      setActiveTab(matchedTab[1]);
    }
  }, [location.pathname]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(() => {

    const saved = localStorage.getItem('sidebarOpen');

    return saved !== null ? JSON.parse(saved) : true;

  });



  // Persist sidebar state

  useEffect(() => {

    localStorage.setItem('sidebarOpen', JSON.stringify(sidebarOpen));

  }, [sidebarOpen]);

  const [timeRange, setTimeRange] = useState('7d');



  const [stores, setStores] = useState([]);

  const [stats, setStats] = useState({

    revenue: 0, // Fallback for backward compatibility

    revenueINR: 0,

    revenueUSD: 0,

    netProfit: 0, // Fallback for backward compatibility

    netProfitINR: 0,

    netProfitUSD: 0,

    newOrders: 0,

    newCustomers: 0,

    conversionRate: 0,

    avgOrderValue: 0, // Fallback for backward compatibility

    avgOrderValueINR: 0,

    avgOrderValueUSD: 0,

    totalProducts: 0,

    pendingOrders: 0,

    visitors: 0,

    revenueChange: 0,

    ordersChange: 0,

    avgOrderValueChange: 0,

    totalWithdrawn: 0, // Still INR mostly

    pendingWithdrawals: 0, // Still INR mostly

    availableBalance: 0 // Still INR mostly

  });



  const [orders, setOrders] = useState([]);

  const [analytics, setAnalytics] = useState({

    totalOrders: 0,

    statusAnalysis: {},

    paymentAnalysis: {},

    customerAnalysis: {},

    categoryAnalysis: {},

    topProducts: []

  });

  const [customers, setCustomers] = useState([]);

  const [revenueData, setRevenueData] = useState([]);

  const [staffInvitations, setStaffInvitations] = useState([]);



  const fetchStaffInvitations = useCallback(async () => {
    try {
      const response = await api.get('/api/staff/my-invitations');
      if (response.data.success) {
        setStaffInvitations(response.data.invitations);
      }
    } catch (error) {
      console.error('Failed to fetch staff invitations:', error);
    }
  }, []);

  useEffect(() => {
    fetchStaffInvitations();
  }, [fetchStaffInvitations]);



  useEffect(() => {

    const path = location.pathname;

    if (path === '/dashboard' || path === '/dashboard/') {

      setActiveTab('dashboard');

    } else if (path.includes('/dashboard/withdraw/money')) {

      setActiveTab('withdraw-money');

    } else if (path.includes('/dashboard/withdraw/pending')) {

      setActiveTab('pending-withdrawals');

    } else if (path.includes('/dashboard/withdraw/history')) {

      setActiveTab('withdrawal-history');

    } else if (path.includes('/dashboard/products/add')) {

      setActiveTab('add-product');

    } else if (path.includes('/dashboard/products/inventory')) {
      setActiveTab('inventory');
    } else if (path.includes('/dashboard/products')) {
      setActiveTab('all-products');
    } else if (path.includes('/dashboard/ads/create')) {
      setActiveTab('create-ad');
    } else if (path.includes('/dashboard/ads/')) {
      setActiveTab('campaign-detail');
    } else if (path.includes('/dashboard/ads')) {
      setActiveTab('ads');
    } else if (path.includes('/dashboard/plugin-store')) {

      setActiveTab('plugin-store');

    } else if (path.includes('/dashboard/discord-notifications')) {

      setActiveTab('discord-notifications');

    } else if (path.includes('/dashboard/telegram-notifications')) {

      setActiveTab('telegram-notifications');

    } else if (path.includes('/dashboard/vip-cards')) {

      setActiveTab('vip-cards');

    } else if (path.includes('/dashboard/revenue')) {

      setActiveTab('revenue-manager');

    } else if (path.includes('/dashboard/orders/analytics')) {

      setActiveTab('order-analytics');

    } else if (path === '/dashboard/orders') {

      setActiveTab('all-orders');

    } else if (path.includes('/dashboard/customers')) {

      setActiveTab('all-customers');

    } else if (path === '/dashboard/analytics/sales') {

      setActiveTab('sales');

    } else if (path === '/dashboard/analytics/traffic') {

      setActiveTab('traffic');

    } else if (path === '/dashboard/analytics/customer') {

      setActiveTab('customer');

    } else if (path === '/dashboard/analytics/product') {

      setActiveTab('product');

    } else if (path.includes('/dashboard/analytics/revenue')) {

      setActiveTab('revenue');

    } else if (path.includes('/dashboard/store/settings')) {
      setActiveTab('store-settings');
    } else if (path.includes('/dashboard/store/domain-settings')) {
      setActiveTab('domain-settings');
    } else if (path.includes('/dashboard/store/connect-domain')) {
      setActiveTab('connect-domain');
    } else if (path.includes('/dashboard/friends')) {
      setActiveTab('friends');
    } else if (path.includes('/dashboard/ecommerce')) {
      setActiveTab('ecommerce');
    } else if (path.includes('/dashboard/funds')) {
      setActiveTab('funds');
    } else if (path.includes('/dashboard/orders')) {
      setActiveTab('all-orders');
    } else if (path.includes('/dashboard/staff-room')) {
      setActiveTab('staff-room');
    } else if (path.includes('/dashboard/staff')) {
      setActiveTab('staff');
    } else if (path.includes('/dashboard/apply')) {
      setActiveTab('apply-staff');
    } else if (path.includes('/dashboard/hire')) {
      setActiveTab('hire-staff');
    } else if (path.includes('/dashboard/requests')) {
      setActiveTab('my-requests');
    } else if (path.includes('/dashboard/notifications')) {
      setActiveTab('notifications');
    } else if (path.includes('/dashboard/builder')) {
      setActiveTab('store-builder');
    } else if (path.includes('/dashboard/store')) {
      setActiveTab('store');
    }

  }, [location]);



  // Moved selection logic to a separate useEffect to avoid dependency cycles and ensure proper updates

  const fetchUserStores = useCallback(async (forceRefresh = false) => {

    try {

      const token = localStorage.getItem("token");

      const user = JSON.parse(localStorage.getItem("user"));



      if (!token || !user) {

        toast.error("Please login again");

        navigate('/login');

        return;

      }



      // Add cache-busting parameter
      const url = `/api/stores/my-stores?refresh=${Date.now()}`;

      // First try with shorter timeout
      let response;
      try {
        response = await api.get(url, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
          retry: 0
        });
      } catch (initialError) {
        // Retry logic
        response = await api.get(url, {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 30000,
          retry: 2,
          retryDelay: (retryCount) => retryCount * 1000
        }).catch(error => {
          if (error.code === 'ECONNABORTED') {
            throw { response: { status: 504, data: { error: 'Request timeout' } } };
          }
          throw error;
        });
      }

      let storesData = [];
      if (response.data) {
        // Handle various response structures
        if (Array.isArray(response.data)) {
          storesData = response.data;
        } else if (response.data.data && Array.isArray(response.data.data.stores)) {
          // Handle { data: { stores: [] } } format from getMyStores
          storesData = response.data.data.stores;
        } else if (Array.isArray(response.data.data)) {
          storesData = response.data.data;
        } else {
          storesData = [];
        }
      }

      // Update stores state
      setStores(storesData || []);

      // If we have a selected store, update it with the fresh data from the list
      if (selectedStore && storesData.length > 0) {
        const updatedSelectedStore = storesData.find(s => s._id === selectedStore._id);
        if (updatedSelectedStore) {
          // Keep the selection but update the data (permissions, etc)
          setSelectedStore(updatedSelectedStore);
        }
      }



    } catch (error) {

      console.error('Error fetching stores:', error);

      if (error.response?.status === 401) {

        toast.error('Session expired. Please login again.');

        localStorage.removeItem('token');

        localStorage.removeItem('user');

        navigate('/login');

      } else if (error.response?.status === 403) {

        const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Your account has been restricted.';
        toast.error(errorMsg, { duration: 8000 });

        // If they are banned, log them out to prevent them being stuck in broken state
        if (errorMsg.toLowerCase().includes('ban')) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setTimeout(() => navigate('/login'), 2000);
        }

      } else {

        // Fallback to cache if network error

        const cachedStores = localStorage.getItem('cachedStores');

        if (cachedStores) {

          try {

            const parsedStores = JSON.parse(cachedStores);

            if (Array.isArray(parsedStores) && parsedStores.length > 0) {

              setStores(parsedStores);

              toast.warning('Using cached store data.');

              return;

            }

          } catch (e) { console.error(e); }

        }

        toast.error('Failed to load stores.');

      }

      setStores([]);

    } finally {

      setLoading(false);

    }

  }, [navigate]);



  // Listen for store updates (e.g., deletion from other components/tabs)

  useEffect(() => {

    const handleStoreUpdate = () => {

      fetchUserStores(true);

    };



    window.addEventListener('store-updated', handleStoreUpdate);

    window.addEventListener('storage', (e) => {

      if (e.key === 'store_updated') {

        handleStoreUpdate();

      }

    });
    return () => {
      window.removeEventListener('store-updated', handleStoreUpdate);
      window.removeEventListener('storage', handleStoreUpdate);
    };
  }, [fetchUserStores]);

  // Effect to handle store selection when stores list changes
  useEffect(() => {

    if (stores.length > 0) {

      if (!selectedStore || !stores.some(s => s._id === selectedStore._id)) {

        // Only verify selection if we have stores

        // If current selection is invalid (not in new list), default to first

        setSelectedStore(stores[0]);

      }

    } else if (stores.length === 0 && !loading) {

      setSelectedStore(null);

    }

  }, [stores, selectedStore, loading]);



  const fetchDashboardData = async () => {

    if (!selectedStore) return;



    setLoading(true);

    try {

      const statsRes = await api.get(

        `/api/dashboard/stats?storeId=${selectedStore._id}&range=${timeRange}`

      );



      if (statsRes.data.success) {

        setStats(statsRes.data.data || stats);

      } else {

        setFallbackStats();

      }



      const ordersRes = await api.get(

        `/api/dashboard/orders?storeId=${selectedStore._id}&limit=5`

      );



      if (ordersRes.data.success) {

        const ordersData = ordersRes.data.data || [];

        const formattedOrders = ordersData.slice(0, 5).map(order => ({

          id: order.orderId || order._id,

          customer: order.customer?.name || 'Unknown Customer',

          product: order.items?.length > 0

            ? order.items[0].name + (order.items.length > 1 ? ` +${order.items.length - 1} more` : '')

            : 'No items',

          amount: order.total || 0,

          status: order.status || 'Cancelled',

          date: formatRelativeTime(order.createdAt),

          avatar: getAvatarEmoji(order.customer?.name)

        }));

        setOrders(formattedOrders);

      } else {

        setFallbackOrders();

      }



      const analyticsRes = await api.get(

        `/api/dashboard/analytics?storeId=${selectedStore._id}`

      );



      if (analyticsRes.data.success) {

        setAnalytics(analyticsRes.data.data);

      } else {

        setFallbackAnalytics();

      }



      const revenueRes = await api.get(

        `/api/dashboard/revenue-trend?storeId=${selectedStore._id}&range=${timeRange}`

      );



      if (revenueRes.data.success) {

        setRevenueData(revenueRes.data.data);

      } else {

        setFallbackRevenueData();

      }



      await fetchCustomerData();



    } catch (error) {

      setFallbackData();

    } finally {

      setLoading(false);

      setRefreshing(false);

    }

  };



  const fetchCustomerData = async () => {

    try {

      const response = await api.get(`/api/dashboard/customers?storeId=${selectedStore._id}`);



      if (response.data.success || Array.isArray(response.data)) {

        // The backend might return an array directly or {success, data}

        const customerData = Array.isArray(response.data) ? response.data : response.data.data;

        setCustomers(customerData || []);

      } else {

        setFallbackCustomers();

      }

    } catch (error) {

      setFallbackCustomers();

    }

  };



  const setFallbackData = () => {

    setFallbackStats();

    setFallbackOrders();

    setFallbackAnalytics();

    setFallbackRevenueData();

    setFallbackCustomers();

  };

  // Call fetchDashboardData when store or time range changes
  useEffect(() => {
    if (selectedStore) {
      fetchDashboardData();
    }
  }, [selectedStore, timeRange]);



  const setFallbackStats = () => {

    setStats({

      revenue: 0,

      revenueINR: 0,

      revenueUSD: 0,

      netProfit: 0,

      netProfitINR: 0,

      netProfitUSD: 0,

      newOrders: 0,

      newCustomers: 0,

      conversionRate: 0,

      avgOrderValue: 0,

      avgOrderValueINR: 0,

      avgOrderValueUSD: 0,

      totalProducts: 0,

      pendingOrders: 0,

      visitors: 0,

      revenueChange: 0,

      ordersChange: 0,

      avgOrderValueChange: 0

    });

  };



  const setFallbackOrders = () => {

    setOrders([]);

  };



  const setFallbackAnalytics = () => {

    setAnalytics({

      // totalOrders: 156,

      // statusAnalysis: {

      //   completed: 120,

      //   pending: 25,

      //   cancelled: 8,

      //   refunded: 3

      // },

      // paymentAnalysis: {

      //   razorpay: 90,

      //   crypto: 40,

      //   upi: 20,

      //   other: 6

      // },

      // customerAnalysis: {

      //   totalCustomers: 85,

      //   repeatCustomers: 25,

      //   repeatRate: 29.4,

      //   growth: 12.5

      // },

      // categoryAnalysis: {

      //   'Templates': 45,

      //   'Design': 32,

      //   'Digital': 28,

      //   'Tools': 18,

      //   'Other': 33

      // },

      // topProducts: [

      //   { name: 'Neon UI Kit Pro', sales: 342 },

      //   { name: 'Crypto Payment Plugin', sales: 218 },

      //   { name: 'AI Content Generator', sales: 156 },

      //   { name: 'Premium Theme Bundle', sales: 98 },

      //   { name: 'Marketing Automation Tool', sales: 76 }

      // ]

    });

  };



  const setFallbackRevenueData = () => {

    setRevenueData([]);

  };



  const setFallbackCustomers = () => {

    setCustomers([]);

  };



  useEffect(() => {

    fetchUserStores();

  }, [fetchUserStores]);



  useEffect(() => {

    if (selectedStore) {

      fetchDashboardData();

    }

  }, [selectedStore, timeRange]);



  useEffect(() => {

    const token = localStorage.getItem('token');

    if (!token) {

      toast.error('Please login to access dashboard');

      navigate('/login');

    }

  }, [navigate]);



  const handleRefresh = () => {

    setRefreshing(true);

    fetchUserStores();

    fetchDashboardData();

  };



  const handleExportData = () => {

    const data = {

      stats,

      orders,

      analytics,

      revenueData,

      customers,

      stores,

      selectedStore,

      exportedAt: new Date().toISOString()

    };



    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `dashboard-export-${new Date().toISOString().split('T')[0]}.json`;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);



    toast.success('Data exported successfully!');

  };



  const handleDeleteOrder = async (orderId) => {

    if (!window.confirm('Are you sure you want to delete this order?')) return;



    try {

      const response = await api.delete(`/api/orders/${orderId}`);



      if (response.data.success) {

        toast.success('Order deleted successfully');

        handleRefresh();

      } else {

        toast.error(response.data.error || 'Failed to delete order');

      }

    } catch (error) {

      console.error('Delete order error:', error);

      toast.error(error.response?.data?.error || 'Failed to delete order (404)');

    }

  };



  const statCards = [

    {

      title: 'Total Revenue',

      value: (

        <div className="flex flex-col">

          <span>{formatCurrency(stats?.revenueINR || stats?.revenue || 0, 'INR')}</span>

          {(!stats?.revenueINR && !stats?.revenueUSD) ? null : (

            <span className="text-sm font-normal text-gray-300">

              + {formatCurrency(stats?.revenueUSD || 0, 'USD')}

            </span>

          )}

        </div>

      ),

      change: `${(stats?.revenueChange || 0) >= 0 ? '+' : ''}${(stats?.revenueChange || 0).toFixed(1)}%`,

      icon: <DollarSign className="w-5 h-5" />,

      color: 'from-green-500 to-emerald-500',

      trend: (stats?.revenueChange || 0) >= 0 ? 'up' : 'down'

    },

    {

      title: 'Net Profit',

      value: (

        <div className="flex flex-col">

          <span>{formatCurrency(stats?.netProfitINR || stats?.netProfit || 0, 'INR')}</span>

          {(!stats?.netProfitINR && !stats?.netProfitUSD) ? null : (

            <span className="text-sm font-normal text-gray-300">

              + {formatCurrency(stats?.netProfitUSD || 0, 'USD')}

            </span>

          )}

        </div>

      ),

      change: 'Calculated from revenue',

      icon: <TrendingUp className="w-5 h-5" />,

      color: 'from-blue-500 to-cyan-500',

      trend: (stats?.netProfit || 0) >= 0 ? 'up' : 'down',

      description: 'Total earnings'

    },
    {
      title: 'Withdrawable Amount',
      value: (
        <div className="flex flex-col">
          <span>{formatCurrency(stats?.availableBalance || 0, 'INR')}</span>
          {(!stats?.netProfitINR && !stats?.netProfitUSD) ? null : (
            <span className="text-sm font-normal text-gray-300">
              + {formatCurrency(stats?.netProfitUSD || 0, 'USD')}
            </span>
          )}
        </div>
      ),
      change: 'Available now',
      icon: <Wallet className="w-5 h-5" />,
      color: 'from-purple-500 to-pink-500',
      trend: 'neutral',
      description: 'Available for withdrawal'
    },

    {

      title: 'New Orders',

      value: stats?.newOrders || 0,

      change: `${(stats?.ordersChange || 0) >= 0 ? '+' : ''}${(stats?.ordersChange || 0).toFixed(1)}%`,

      icon: <ShoppingCart className="w-5 h-5" />,

      color: 'from-orange-500 to-red-500',

      trend: (stats?.ordersChange || 0) >= 0 ? 'up' : 'down'

    },

    {

      title: 'Conversion Rate',

      value: `${(stats?.conversionRate || 0).toFixed(1)}%`,

      change: 'Live tracking',

      icon: <Activity className="w-5 h-5" />,

      color: 'from-indigo-500 to-purple-500',

      trend: (stats?.conversionRate || 0) > 0 ? 'up' : 'neutral'

    },

    {

      title: 'Avg Order Value',

      value: (

        <div className="flex flex-col">

          <span>{formatCurrency(stats?.avgOrderValueINR || stats?.avgOrderValue || 0, 'INR')}</span>

          <span className="text-sm font-normal text-gray-300">{formatCurrency(stats?.avgOrderValueUSD || 0, 'USD')}</span>

        </div>

      ),

      change: `${(stats?.avgOrderValueChange || 0) >= 0 ? '+' : ''}${(stats?.avgOrderValueChange || 0).toFixed(1)}%`,

      icon: <CreditCard className="w-5 h-5" />,

      color: 'from-teal-500 to-green-500',

      trend: (stats?.avgOrderValueChange || 0) >= 0 ? 'up' : 'down'

    }

  ];



  const quickActions = [

    ...(stores.length === 0 ? [{

      icon: '🏪',

      title: 'Create Store',

      description: 'Launch your online store',

      color: 'from-blue-500 to-cyan-500',

      action: () => navigate('/create-store')

    }] : []),

    ...(stores.length > 0 ? [{

      icon: '𓆩⚝𓆪',

      title: 'Add Product',

      description: 'Upload new digital asset',

      color: 'from-purple-500 to-pink-500',

      action: () => navigate('/dashboard/products/add')

    }] : []),

    {

      icon: '💰',

      title: 'Withdraw Money',

      description: 'Request withdrawal',

      color: 'from-green-500 to-emerald-500',

      action: () => {
        if (user?.balance > 0 || user?.cryptoBalances) {
          navigate(`/dashboard/withdraw/money`);
        } else {
          toast.error('No balance available for withdrawal');
        }
      }

    },

    {

      icon: '📊',

      title: 'View Reports',

      description: 'Detailed analytics',

      color: 'from-blue-500 to-cyan-500',

      action: () => navigate('/dashboard/analytics/sales')

    },

  ];



  const renderContent = () => {

    if (loading) {

      // Check if we're on a store subdomain

      const hostname = window.location.hostname;

      const isStoreSubdomain = hostname.endsWith('.revonex.store') &&

        hostname !== 'revonex.store' &&

        !hostname.startsWith('www.');



      if (isStoreSubdomain) {

        // Redirect to main dashboard if on store subdomain

        window.location.href = `https://revonex-backend.onrender.com/dashboard`;

        return null;

      }



      return (

        <div className="flex items-center justify-center min-h-[400px]">

          <div className="text-center">

            <div className="relative">

              <div className="w-20 h-20 border-4 border-purple-600/20 rounded-full"></div>

              <div className="w-20 h-20 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

            </div>

            <p className="text-gray-400 mt-4 text-lg">Loading dashboard data...</p>

          </div>

        </div>

      );

    }



    if (!selectedStore && stores.length === 0) {

      return (

        <div className="space-y-6">
          {staffInvitations.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-1 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 animate-gradient-x shadow-lg shadow-purple-500/20"
            >
              <div className="bg-gray-900/90 backdrop-blur-xl rounded-[14px] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-white/10 text-left">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center border border-purple-500/30">
                    <Users className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">Pending Store Invitations</h3>
                    <p className="text-gray-400 text-sm">You have {staffInvitations.length} request{staffInvitations.length > 1 ? 's' : ''} to join a store team.</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('staff-invitations')}
                  className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-purple-500/25 flex items-center gap-2 whitespace-nowrap"
                >
                  View Requests <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          <div className="text-center py-16 bg-gray-900/10 border border-gray-800/50 rounded-2xl">

            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-600/20 to-pink-600/20 flex items-center justify-center mx-auto mb-6">

              <Store className="w-12 h-12 text-gray-400" />

            </div>

            <h3 className="text-2xl font-bold text-gray-300 mb-2">No Store Created</h3>

            <p className="text-gray-500 mb-6">Create your first store to get started</p>

            <button

              onClick={() => navigate('/create-store')}

              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90 transition-opacity"
            >
              Create Store
            </button>
          </div>
        </div>
      );
    }

    if (!selectedStore && stores.length > 0) {
      setSelectedStore(stores[0]);
      return null;
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <>
            {staffInvitations.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-1 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 animate-gradient-x shadow-lg shadow-purple-500/20"
              >
                <div className="bg-gray-900/90 backdrop-blur-xl rounded-[14px] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-white/10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-600/20 flex items-center justify-center border border-purple-500/30">
                      <Users className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">Pending Store Invitations</h3>
                      <p className="text-gray-400 text-sm">You have {staffInvitations.length} request{staffInvitations.length > 1 ? 's' : ''} to join a store team.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('staff-invitations')}
                    className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-purple-500/25 flex items-center gap-2 whitespace-nowrap"
                  >
                    View Requests <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">

              {statCards.map((stat, index) => (

                <motion.div

                  key={index}

                  initial={{ opacity: 0, y: 20 }}

                  animate={{ opacity: 1, y: 0 }}

                  transition={{ delay: index * 0.1 }}

                  className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-5 backdrop-blur-sm hover:border-gray-700/50 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/5"

                >

                  <div className="flex items-center justify-between mb-4">

                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>

                      {stat.icon}

                    </div>

                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${stat.trend === 'up'

                      ? 'bg-green-500/20 text-green-400'

                      : 'bg-red-500/20 text-red-400'

                      }`}>

                      {stat.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}

                      {stat.change}

                    </div>

                  </div>

                  <h3 className="text-2xl font-bold mb-1">{stat.value}</h3>

                  <p className="text-gray-400 text-sm">{stat.title}</p>

                  {stat.description && (

                    <p className="text-xs text-gray-500 mt-1">{stat.description}</p>

                  )}

                </motion.div>

              ))}

            </div>



            <div className="mb-6 bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

              <h2 className="text-xl font-bold mb-6">Revenue Breakdown</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                <div className="p-4 rounded-xl bg-gradient-to-r from-green-900/20 to-emerald-900/10 border border-green-800/30">

                  <div className="flex items-center justify-between mb-2">

                    <span className="text-green-400">Gross Revenue</span>

                    <DollarSign className="w-5 h-5 text-green-400" />

                  </div>

                  <div className="flex flex-col">

                    <div className="text-2xl font-bold">{formatCurrency(stats?.revenueINR || stats?.revenue || 0, 'INR')}</div>

                    <div className="text-lg font-bold text-gray-300">+ {formatCurrency(stats?.revenueUSD || 0, 'USD')}</div>

                  </div>

                  <div className="text-sm text-gray-400 mt-2">Total sales before fees</div>

                </div>



                <div className="p-4 rounded-xl bg-gradient-to-r from-red-900/20 to-rose-900/10 border border-red-800/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-red-400">Platform Fees (Deducted)</span>
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  </div>
                  <div className="text-2xl font-bold">{formatCurrency((stats?.revenueINR || stats?.revenue || 0) * 0.20, 'INR')}</div>
                  <div className="text-sm text-gray-400 mt-2">Deducted automatically at order processing.</div>
                </div>



                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-900/20 to-cyan-900/10 border border-blue-800/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-blue-400">Net Profit (Store)</span>
                    <Wallet className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="flex flex-col">
                    <div className="text-2xl font-bold">{formatCurrency(stats?.netProfitINR || stats?.netProfit || 0, 'INR')}</div>
                    <div className="text-lg font-bold text-gray-300">+ {formatCurrency(stats?.netProfitUSD || 0, 'USD')}</div>
                  </div>
                  <div className="text-sm text-gray-400 mt-2">Contributed to your Global Balance</div>
                </div>

              </div>

            </div>



            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">

              <div className="lg:col-span-2">

                {revenueData && revenueData.length > 0 ? (

                  <DashboardAnalytics store={selectedStore} />

                ) : (

                  <div className="h-64 flex items-center justify-center text-gray-400 

                                  bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 

                                  border border-gray-800/50 rounded-2xl">

                    Loading revenue chart...

                  </div>

                )}

              </div>



              <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm">

                <h2 className="text-xl font-bold mb-6">Quick Actions</h2>

                <div className="space-y-3">

                  {quickActions.map((action, index) => (

                    <motion.button

                      key={index}

                      whileHover={{ scale: 1.02 }}

                      whileTap={{ scale: 0.98 }}

                      onClick={action.action}

                      className="w-full flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-gray-800/30 to-transparent hover:from-gray-800/50 hover:border-gray-700/50 transition-all duration-300 border border-gray-700/30"

                    >

                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center text-xl shadow-lg`}>

                        {action.icon}

                      </div>

                      <div className="flex-1 text-left">

                        <h3 className="font-medium mb-1">{action.title}</h3>

                        <p className="text-sm text-gray-400">{action.description}</p>

                      </div>

                      <ChevronRight className="w-5 h-5 text-gray-400" />

                    </motion.button>

                  ))}

                </div>

              </div>

            </div>



            {analytics && (

              <div className="mb-6">

                <AnalyticsSection analytics={analytics} />

              </div>

            )}



            <div className="mb-6">

              <CustomerInsights customers={customers} />

            </div>



            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

              <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl overflow-hidden backdrop-blur-sm">

                <div className="px-6 py-4 border-b border-gray-800/50 flex items-center justify-between">

                  <h2 className="text-xl font-bold">Recent Transactions</h2>

                  <button

                    onClick={() => navigate('/dashboard/orders')}

                    className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1"

                  >

                    View All <ChevronRight className="w-4 h-4" />

                  </button>

                </div>



                <div className="overflow-x-auto">

                  <table className="w-full">

                    <thead>

                      <tr className="bg-gradient-to-r from-gray-900/50 to-transparent">

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Order</th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Customer</th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Amount</th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>

                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>

                      </tr>

                    </thead>

                    <tbody className="divide-y divide-gray-800/30">

                      {orders.length > 0 ? orders.map((order) => (

                        <tr key={order.id} className="hover:bg-gradient-to-r hover:from-gray-800/10 hover:to-transparent transition-colors duration-300">

                          <td className="px-6 py-4">

                            <div>

                              <code className="text-sm font-mono text-cyan-400">{order.id}</code>

                              <p className="text-xs text-gray-500 mt-1">{order.date}</p>

                            </div>

                          </td>

                          <td className="px-6 py-4">

                            <div className="flex items-center gap-3">

                              <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center">

                                {order.avatar || '👤'}

                              </div>

                              <div>

                                <span className="font-medium block">{order.customer}</span>

                                <span className="text-xs text-gray-500">{order.product}</span>

                              </div>

                            </div>

                          </td>

                          <td className="px-6 py-4">

                            <div className="font-bold">{formatCurrency(order.amount)}</div>

                          </td>

                          <td className="px-6 py-4">

                            <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${order.status === 'completed'

                              ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border border-green-500/30'

                              : order.status === 'processing'

                                ? 'bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border border-blue-500/30'

                                : order.status === 'Cancelled'

                                  ? 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-400 border border-yellow-500/30'

                                  : 'bg-gradient-to-r from-red-500/20 to-rose-500/20 text-red-400 border border-red-500/30'

                              }`}>

                              {order.status === 'completed' && <CheckCircle className="w-3 h-3" />}

                              {order.status === 'processing' && <Clock className="w-3 h-3" />}

                              {order.status === 'Cancelled' && <AlertCircle className="w-3 h-3" />}

                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}

                            </span>

                          </td>

                          <td className="px-6 py-4">

                            <div className="flex items-center gap-2">

                              <motion.button

                                whileHover={{ scale: 1.1 }}

                                whileTap={{ scale: 0.9 }}

                                onClick={() => setActiveTab('all-orders')}

                                className="p-2 rounded-lg bg-gradient-to-r from-blue-500/10 to-blue-600/10 hover:from-blue-500/20 hover:to-blue-600/20 transition-all border border-blue-500/20"

                                title="View"

                              >

                                <Eye className="w-4 h-4 text-blue-400" />

                              </motion.button>

                              <motion.button

                                whileHover={{ scale: 1.1 }}

                                whileTap={{ scale: 0.9 }}

                                onClick={() => handleDeleteOrder(order.id)}

                                className="p-2 rounded-lg bg-gradient-to-r from-red-500/10 to-red-600/10 hover:from-red-500/20 hover:to-red-600/20 transition-all border border-red-500/20"

                                title="Delete"

                              >

                                <Trash2 className="w-4 h-4 text-red-400" />

                              </motion.button>

                            </div>

                          </td>

                        </tr>

                      )) : (

                        <tr>

                          <td colSpan="5" className="px-6 py-12 text-center text-gray-500">

                            No recent orders found

                          </td>

                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              </div>



              <ProductPerformance store={selectedStore} />

            </div>



            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

              <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-6">Store Health</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <div className="bg-gray-800/30 p-4 rounded-xl flex items-center justify-between">

                    <div>

                      <div className="text-sm text-gray-400">Active Products</div>

                      <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>

                    </div>

                    <Package className="w-8 h-8 text-green-400" />

                  </div>



                  <div className="bg-gray-800/30 p-4 rounded-xl flex items-center justify-between">

                    <div>

                      <div className="text-sm text-gray-400">Low Stock</div>

                      <div className="text-2xl font-bold text-yellow-400">0</div>

                    </div>

                    <AlertCircle className="w-8 h-8 text-yellow-400" />

                  </div>



                  <div className="bg-gray-800/30 p-4 rounded-xl flex items-center justify-between">

                    <div>

                      <div className="text-sm text-gray-400">Pending Orders</div>

                      <div className="text-2xl font-bold">{stats?.pendingOrders || 0}</div>

                    </div>

                    <Clock className="w-8 h-8 text-blue-400" />

                  </div>



                  <div className="bg-gray-800/30 p-4 rounded-xl flex items-center justify-between">

                    <div>

                      <div className="text-sm text-gray-400">Store Rating</div>

                      <div className="text-2xl font-bold text-amber-400">4.5</div>

                    </div>

                    <Star className="w-8 h-8 text-amber-400" />

                  </div>

                </div>

              </div>



              <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-6">Inventory Status</h2>

                <div className="space-y-4">

                  <div className="bg-gray-800/30 p-4 rounded-xl">

                    <div className="flex items-center justify-between mb-4">

                      <h3 className="font-medium">Stock Levels</h3>

                      <div className="flex items-center gap-2 text-sm">

                        <div className="flex items-center gap-1">

                          <div className="w-2 h-2 rounded-full bg-green-500"></div>

                          <span className="text-gray-400">In Stock</span>

                        </div>

                        <div className="flex items-center gap-1">

                          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>

                          <span className="text-gray-400">Low Stock</span>

                        </div>

                        <div className="flex items-center gap-1">

                          <div className="w-2 h-2 rounded-full bg-red-500"></div>

                          <span className="text-gray-400">Out of Stock</span>

                        </div>

                      </div>

                    </div>



                    <div className="space-y-3">

                      <div>

                        <div className="flex justify-between text-sm mb-1">

                          <span className="text-gray-300">In Stock</span>

                          <span className="text-green-400">100%</span>

                        </div>

                        <div className="h-2 bg-gray-800/50 rounded-full overflow-hidden">

                          <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full" style={{ width: '100%' }}></div>

                        </div>

                      </div>



                      <div>

                        <div className="flex justify-between text-sm mb-1">

                          <span className="text-gray-300">Low Stock</span>

                          <span className="text-yellow-400">0%</span>

                        </div>

                        <div className="h-2 bg-gray-800/50 rounded-full overflow-hidden">

                          <div className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full" style={{ width: '0%' }}></div>

                        </div>

                      </div>



                      <div>

                        <div className="flex justify-between text-sm mb-1">

                          <span className="text-gray-300">Out of Stock</span>

                          <span className="text-red-400">0%</span>

                        </div>

                        <div className="h-2 bg-gray-800/50 rounded-full overflow-hidden">

                          <div className="h-full bg-gradient-to-r from-red-500 to-rose-500 rounded-full" style={{ width: '0%' }}></div>

                        </div>

                      </div>

                    </div>

                  </div>



                  <div className="grid grid-cols-3 gap-3">

                    <div className="bg-green-900/20 border border-green-800/30 rounded-xl p-3 text-center">

                      <div className="text-xl font-bold text-green-400">{stats?.totalProducts || 0}</div>

                      <div className="text-xs text-green-300">In Stock</div>

                    </div>

                    <div className="bg-yellow-900/20 border border-yellow-800/30 rounded-xl p-3 text-center">

                      <div className="text-xl font-bold text-yellow-400">0</div>

                      <div className="text-xs text-yellow-300">Low Stock</div>

                    </div>

                    <div className="bg-red-900/20 border border-red-800/30 rounded-xl p-3 text-center">

                      <div className="text-xl font-bold text-red-400">0</div>

                      <div className="text-xs text-red-300">Out of Stock</div>

                    </div>

                  </div>

                </div>

              </div>

            </div>



            <div className="mb-6">

              <AnalyticsSection analytics={analytics} />

            </div>



            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">

              <CustomerInsights customers={customers} />

              <TrafficAnalytics store={selectedStore} />

            </div>



            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">

              <ProductAnalytics store={selectedStore} />

              <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-6">Additional Metrics</h2>

                {/* Add your other metrics/components here */}

              </div>

            </div>

          </>

        );



      case 'withdraw-money':

        return <WithdrawMoney store={selectedStore} stats={stats} onWithdrawSuccess={handleRefresh} />;



      case 'pending-withdrawals':

        return <PendingWithdrawals store={selectedStore} />;



      case 'withdrawal-history':

        return <WithdrawalHistory store={selectedStore} />;



      case 'add-product':

        return (

          <div className="p-4">

            <DashboardAddProduct

              store={selectedStore}

              onClose={() => setActiveTab('all-products')}

              onProductAdded={handleRefresh}

            />

          </div>

        );



      case 'all-orders':

        return <EnhancedOrdersDashboard store={selectedStore} />;



      case 'order-analytics':

        return <OrderAnalytics store={selectedStore} />;



      case 'all-products':

        return <ProductManager storeId={selectedStore?._id || selectedStore?.id} onUpdate={handleRefresh} />;

      case 'pages':
        return <PageManager store={selectedStore} />;

      case 'coupons':

        return (

          <div className="p-4">

            <CouponsManagement store={selectedStore} />

          </div>

        );



      case 'inventory':

        return (

          <div className="p-4">

            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

              <h1 className="text-2xl font-bold mb-4">Inventory Management</h1>

              <p className="text-gray-400 mb-6">Manage digital product inventory (Netflix accounts, licenses, etc.)</p>

              <div className="space-y-6">

                <div className="bg-gray-800/30 p-6 rounded-xl">

                  <h3 className="font-bold mb-4">Add Inventory Items</h3>

                  <div className="space-y-4">

                    <div>

                      <label className="block text-sm font-medium mb-2">Product</label>

                      <select className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50">

                        <option value="">Select a product</option>

                      </select>

                    </div>

                    <div>

                      <label className="block text-sm font-medium mb-2">Inventory Details</label>

                      <textarea

                        placeholder="Enter inventory details (one per line)

  Example for Netflix:

  email:user1@example.com|password:pass123

  email:user2@example.com|password:pass456"

                        className="w-full h-48 px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 font-mono text-sm"

                        rows={6}

                      />

                    </div>

                    <button className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold hover:opacity-90 transition-opacity">

                      Add Inventory

                    </button>

                  </div>

                </div>



                <div className="bg-gray-800/30 p-6 rounded-xl">

                  <h3 className="font-bold mb-4">Current Inventory</h3>

                  <div className="text-center py-8">

                    <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />

                    <p className="text-gray-400">Inventory items will be displayed here</p>

                  </div>

                </div>

              </div>

            </div>

          </div>

        );



      case 'sales':
        return <SalesAnalytics store={selectedStore} />;



      case 'traffic':

        return <TrafficAnalytics store={selectedStore} />;



      case 'customer':

        return <CustomerAnalytics store={selectedStore} />;



      case 'product':

        return <ProductAnalytics store={selectedStore} />;



      case 'domain-settings':
        return (
          <div className="p-4">
            <CustomDomainPage
              store={selectedStore}
              user={user}
              onRefresh={handleRefresh}
            />
          </div>
        );

      case 'connect-domain':
        return (
          <div className="p-4">
            <ConnectDomainPage store={selectedStore} />
          </div>
        );



      case 'analytics':

      case 'reports':

        return (

          <DashboardAnalytics store={selectedStore} />

        );



      case 'plugin-store':
        return (
          <div className="p-4">
            <PluginStore />
          </div>
        );

      case 'discord-notifications':
        return <DiscordPlugin store={selectedStore} />;

      case 'telegram-notifications':
        return <TelegramPlugin store={selectedStore} />;

      case 'vip-cards':

        return (

          <div className="p-4">

            <VIPCardsPage />

          </div>

        );

      case 'revenue-manager':
        return <RevenueManager selectedStore={selectedStore} />;



      case 'notifications':
        return (
          <div className="p-4">
            <NotificationsTab user={user} />
          </div>
        );

      case 'store-customization':
        return (
          <StoreBuilder
            user={user}
            store={selectedStore}
            onExit={() => setActiveTab('dashboard')}
          />
        );

      case 'ddos-protection':
        return (
          <div className="min-h-screen bg-black">
            <DdosProtection user={user} store={selectedStore} />
          </div>
        );

      case 'store-settings':
        return (
          <StoreSettings
            onUpdate={handleRefresh}
          />
        );

      case 'ecommerce-config':
        return (
          <div className="p-5">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white mb-1">Ecommerce Settings</h2>
              <p className="text-gray-400 text-sm">Configure delivery, payments, shipping fees, and trust content for your store's checkout experience.</p>
            </div>
            <EcommerceSettings
              storeId={selectedStore?._id || selectedStore?.id}
              storeType={selectedStore?.storeType || 'physical'}
            />
          </div>
        );

      case 'all-orders':
        return (
          <div className="p-5">
            <div className="mb-6">
              <h2 className="text-2xl font-black text-white mb-1">Order Management</h2>
              <p className="text-gray-400 text-sm">View, manage, and advance the status of all orders placed in your store.</p>
            </div>
            <EnhancedOrdersDashboard store={selectedStore} />
          </div>
        );

      case 'apply-staff':
        return <ApplyStaff />;
      case 'hire-staff':
        return <HireStaff selectedStore={selectedStore} />;
      case 'my-requests':
        return <MyRequests />;

      case 'staff':
        return <StaffLayout storeId={selectedStore?._id || selectedStore?.id} />;

      case 'staff-room':
        return <StaffRoom storeId={selectedStore?._id || selectedStore?.id} />;

      case 'staff-invitations':
        return <StaffInvitations
          invitations={staffInvitations}
          onActionComplete={fetchStaffInvitations}
        />;

      case 'friends':
        return (
          <FriendsPage
            onCompare={(userId, name) => {
              setCompareFriend({ userId, name });
              setActiveTab('friends-compare');
            }}
          />
        );

      case 'friends-compare':
        return (
          <ComparisonDashboard
            friendUserId={compareFriend?.userId}
            friendName={compareFriend?.name}
            onBack={() => {
              setCompareFriend(null);
              setActiveTab('friends');
            }}
          />
        );


      default:

        return (

          <div className="p-4">

            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">

              <div className="text-center">

                <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-600/20 to-pink-600/20 flex items-center justify-center mx-auto mb-6">

                  <Package className="w-12 h-12 text-gray-400" />

                </div>

                <h3 className="text-2xl font-bold text-gray-300 mb-2">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h3>

                <p className="text-gray-500 mb-6">This section is currently being developed</p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">

                  <button

                    onClick={() => {

                      setActiveTab('dashboard');

                      navigate('/dashboard');

                    }}

                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90 transition-opacity"

                  >

                    Back to Dashboard

                  </button>

                  <button

                    onClick={handleRefresh}

                    className="px-6 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl font-semibold hover:bg-gray-800 transition-colors"

                  >

                    Refresh Data

                  </button>

                </div>

              </div>

            </div>

          </div>

        );
      case 'store-funds':
        return (
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Account Funds</h1>
                <p className="text-gray-400">Add and manage your global account wallet balance</p>
              </div>
            </div>
            <FundsManager store={selectedStore} onRefresh={handleRefresh} />
          </div>
        );

    }

  };



  const renderChildren = () => {

    if (typeof children === 'function') {

      return children({ selectedStore });

    }

    return children;

  };



  if (loading) {

    return (

      <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">

        <Sidebar

          activeTab={activeTab}

          setActiveTab={setActiveTab}

          stores={stores}

          selectedStore={selectedStore}

          setSelectedStore={setSelectedStore}

          sidebarOpen={sidebarOpen}

          setSidebarOpen={setSidebarOpen}

          stats={stats}
          staffInvitations={staffInvitations}

        />

        <div className={`flex-1 overflow-hidden ${sidebarOpen ? 'lg:ml-72' : 'lg:ml-20'} flex items-center justify-center`}>

          <div className="text-center">

            <div className="relative">

              <div className="w-20 h-20 border-4 border-purple-600/20 rounded-full"></div>

              <div className="w-20 h-20 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

            </div>

            <p className="text-gray-400 mt-4 text-lg">Loading dashboard data...</p>

          </div>

        </div>

      </div>

    );

  }



  if (!loading && stores.length === 0) {

    return (

      <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">

        <Sidebar

          activeTab={activeTab}

          setActiveTab={setActiveTab}

          stores={stores}

          selectedStore={selectedStore}

          setSelectedStore={setSelectedStore}

          sidebarOpen={sidebarOpen}

          setSidebarOpen={setSidebarOpen}

          stats={stats}
          staffInvitations={staffInvitations}

        />

        <div className={`flex-1 overflow-hidden ${sidebarOpen ? 'lg:ml-72' : 'lg:ml-20'} flex items-center justify-center`}>

          <div className="text-center max-w-md">

            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-600/20 to-pink-600/20 flex items-center justify-center mx-auto mb-6">

              <Store className="w-12 h-12 text-gray-400" />

            </div>

            <h3 className="text-2xl font-bold text-gray-300 mb-2">No Store Created</h3>

            <p className="text-gray-500 mb-6">Create your first store to get started</p>

            <button

              onClick={() => navigate('/create-store')}

              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90 transition-opacity"

            >

              Create Store

            </button>

          </div>

        </div>

      </div>

    );

  }



  return (

    <PluginProvider selectedStore={selectedStore}>
      <div className="flex min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">

        <Sidebar

          activeTab={activeTab}

          setActiveTab={setActiveTab}

          stores={stores}

          selectedStore={selectedStore}

          setSelectedStore={setSelectedStore}

          sidebarOpen={sidebarOpen}

          setSidebarOpen={setSidebarOpen}

          stats={stats}
          staffInvitations={staffInvitations}

        />



        <div className={`flex-1 transition-all duration-500 overflow-hidden ${sidebarOpen ? 'lg:ml-72' : 'lg:ml-24'}`}>

          <DashboardHeader

            user={user}

            selectedStore={selectedStore}

            activeTab={activeTab}

            sidebarOpen={sidebarOpen}

            setSidebarOpen={setSidebarOpen}

            onRefresh={handleRefresh}

            onExport={handleExportData}

            onTimeRangeChange={(range) => setTimeRange(range)}

          />



          <main className="p-4 h-full overflow-y-auto">

            {refreshing && (

              <div className="mb-4 p-4 rounded-xl bg-gradient-to-r from-blue-900/20 to-cyan-900/10 border border-blue-800/30">

                <div className="flex items-center gap-3">

                  <Loader className="w-5 h-5 text-blue-400 animate-spin" />

                  <span className="text-blue-400">Refreshing data...</span>

                </div>

              </div>

            )}



            {children ? renderChildren() : (
              <Suspense fallback={
                <div className="flex items-center justify-center min-h-[300px]">
                  <div className="text-center">
                    <div className="w-12 h-12 border-4 border-purple-600/20 rounded-full mx-auto relative">
                      <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                    </div>
                    <p className="text-gray-400 mt-3 text-sm">Loading...</p>
                  </div>
                </div>
              }>
                <Outlet context={{
                  selectedStore,
                  setSelectedStore,
                  stats,
                  orders,
                  analytics,
                  customers,
                  revenueData,
                  handleRefresh,
                  activeTab,
                  setActiveTab,
                  stores,
                  user
                }} />
              </Suspense>
            )}
            {!children && !location.pathname.split('/').slice(2).filter(Boolean).length && renderContent()}

          </main>

        </div>

      </div>
    </PluginProvider>

  );

};



export default Dashboard;
