import React, { useState, useEffect, useRef, useMemo } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import { toast } from 'react-hot-toast';

import { getImageUrl, getProductImages } from '../../utils/imageHelpers';

import AuthModal from '../AuthModal';

import apiService from '../../services/api';

import VIPCardPayment from '../checkout/VIPCardPayment';

import OrdersModal from '../OrdersModal';

import BuilderSection from '../builder/BuilderSection';
import MaintenancePage from '../../pages/MaintenancePage';
import { buildOrdersUrl } from '../../utils/orderWindowUtils';
import OrdersNavbarItem from '../store/OrdersNavbarItem';
import CartNavbarItem from '../store/CartNavbarItem';
import { useEcommerceSettings } from '../../hooks/useEcommerceSettings';
import OrderActionButtons from '../store/OrderActionButtons';

import {

  Search, ShoppingCart, Heart, Sparkles, Zap,

  Star, Filter, Menu, X, Download, Eye,

  Clock, Shield, Users, TrendingUp, ChevronRight, ChevronDown,

  ArrowRight, ArrowLeft, Check, ShoppingBag,

  Plus, Minus, Trash2, User, LogOut, CreditCard,

  Globe, Lock, Unlock, FileText, Camera, Music,

  Video, Gamepad, Palette, Cpu, Headphones,

  Smartphone, Battery, Send, MessageCircle,

  Facebook, Instagram, Twitter, Linkedin, Youtube,

  Moon, Sun, Gift, Tag, Award, Target, Layout,

  Grid, List, Columns, Calendar, Bookmark,

  Copy, Edit, UploadCloud, DownloadCloud,

  Terminal, Code, GitBranch, Figma, Sketch,

  Chrome, Apple, Windows, Linux, Android,

  Smile, Frown, Meh, Laugh,

  BatteryCharging, Wifi, Server, Database,

  PieChart, LineChart, Activity, ShoppingBasket, Truck, Package, Phone, Mail, MapPin, Navigation,

  Compass, Home, Building, StoreIcon, Rocket,

  PaperPlane, Mic, Headset, VolumeX, Stop,

  Tv, Radio, Podcast, Key, UserCircle, Crown,

  MoreVertical, FileType, Image, Archive, Wallet,

  Bitcoin, AlertCircle, ExternalLink, HelpCircle, ShieldAlert, RefreshCw

} from 'lucide-react';



// Custom icons for missing components

const Cube = () => <div className="w-6 h-6 bg-gradient-to-br from-orange-500 to-pink-500 rounded-lg"></div>;

const Type = () => <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg"></div>;



// Simple DeliveryModal component

const DeliveryModal = ({ isOpen, onClose, deliveryDetails = [], orderId = '' }) => {

  if (!isOpen) return null;



  return (

    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">

      <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-white/10 rounded-2xl p-6 max-w-lg w-full shadow-2xl">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h3 className="text-xl font-bold text-white">Order #{orderId}</h3>

            <p className="text-gray-400 text-sm">Delivery Details</p>

          </div>

          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg">

            <X className="w-5 h-5" />

          </button>

        </div>



        <div className="space-y-4">

          {deliveryDetails.length > 0 ? (

            deliveryDetails.map((detail, index) => (

              <div key={index} className="p-4 bg-white/5 rounded-xl border border-white/10">

                <h4 className="font-bold mb-2">{detail.productName || 'Digital Product'}</h4>

                {detail.credentials && Object.keys(detail.credentials).length > 0 ? (

                  <div className="space-y-2 mt-3">

                    <p className="text-sm text-gray-400">Credentials:</p>

                    {Object.entries(detail.credentials).map(([key, value]) => (

                      <div key={key} className="flex items-center gap-2">

                        <span className="text-sm text-gray-300 w-24">{key}:</span>

                        <code className="flex-1 bg-gray-800 px-3 py-1 rounded text-cyan-300 text-sm font-mono">

                          {value}

                        </code>

                        <button

                          onClick={() => {

                            navigator.clipboard.writeText(value);

                            toast.success('Copied!');

                          }}

                          className="p-1 hover:bg-white/10 rounded"

                        >

                          <Copy className="w-4 h-4" />

                        </button>

                      </div>

                    ))}

                  </div>

                ) : (

                  <p className="text-gray-400 text-sm">No credentials available</p>

                )}

              </div>

            ))

          ) : (

            <div className="text-center py-8">

              <Package className="w-12 h-12 text-gray-600 mx-auto mb-4" />

              <p className="text-gray-400">No delivery details available</p>

            </div>

          )}

        </div>



        <div className="mt-6 pt-6 border-t border-white/10">

          <button

            onClick={onClose}

            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-bold hover:opacity-90"

          >

            Close

          </button>

        </div>

      </div>

    </div>

  );

};



// Animated Background Particles

const FloatingParticles = ({ count = 20 }) => {

  return (

    <div className="absolute inset-0 overflow-hidden pointer-events-none">

      {[...Array(count)].map((_, i) => (

        <motion.div

          key={i}

          className="absolute w-[2px] h-[2px] bg-gradient-to-r from-cyan-400/50 to-purple-400/50 rounded-full"

          initial={{

            x: Math.random() * 100 + 'vw',

            y: Math.random() * 100 + 'vh',

            scale: 0

          }}

          animate={{

            x: [null, Math.random() * 100 + 'vw'],

            y: [null, Math.random() * 100 + 'vh'],

            scale: [0, 1, 0],

            opacity: [0, 1, 0]

          }}

          transition={{

            duration: Math.random() * 15 + 10,

            repeat: Infinity,

            ease: "linear"

          }}

        />

      ))}

    </div>

  );

};



// Glass Morphism Card Component

const GlassCard = ({ children, className = '', hover = true }) => (

  <motion.div

    className={`

      relative backdrop-blur-xl bg-white/5 border border-white/10 

      rounded-2xl shadow-2xl shadow-black/20

      ${hover ? 'hover:bg-white/10 hover:border-white/20 hover:shadow-cyan-500/20' : ''}

      transition-all duration-300 ${className}

    `}

    whileHover={hover ? { y: -8, scale: 1.02 } : {}}

  >

    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent"></div>

    <div className="relative z-10">{children}</div>

  </motion.div>

);



// Glowing Button Component

const GlowButton = ({ children, onClick, className = '', gradient = 'from-cyan-500 to-blue-500' }) => (

  <motion.button

    onClick={onClick}

    className={`

      relative px-6 py-3 rounded-xl font-bold text-white

      bg-gradient-to-r ${gradient}

      hover:shadow-lg hover:shadow-cyan-500/30

      transition-all duration-300 ${className}

    `}

    whileHover={{ scale: 1.05 }}

    whileTap={{ scale: 0.95 }}

  >

    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-xl opacity-0 hover:opacity-100 transition-opacity"></div>

    <span className="relative z-10 flex items-center justify-center gap-2">

      {children}

    </span>

  </motion.button>

);



// Neon Badge Component

const NeonBadge = ({ children, color = 'cyan' }) => (

  <span className={`

    px-3 py-1 rounded-full text-xs font-bold

    bg-${color}-500/10 text-${color}-400

    border border-${color}-500/20

    shadow-lg shadow-${color}-500/10

  `}>

    {children}

  </span>

);



const ElegantTheme = ({

  storeLogo,

  storeName,

  store: propStore,

  products: propProducts,

  categories: propCategories,

  cart: propCart,

  setCart: propSetCart,

  wishlist: propWishlist,

  setWishlist: propSetWishlist,

  cartOpen: propCartOpen,

  setCartOpen: propSetCartOpen,

  addToCart: propAddToCart,

  currency = 'INR',
  user: initialUser,
  storeSlug,
  viewMode,

  setViewMode,

  // New strict V2 props

  isBuilder = false,

  overrides = {},

  globalStyles = {},

  ...props
}) => {
  // Maintenance Mode Check
  if (propStore?.settings?.maintenanceMode && !isBuilder) {
    return <MaintenancePage storeName={propStore.storeName} />;
  }

  // Helper functions

  const getCurrencySymbol = (curr) => {
    switch (curr?.toUpperCase()) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      case 'BTC': return '₿';
      case 'ETH': return 'Ξ';
      default: return '₹';
    }
  };



  // Use props directly - NO local state for data from StoreFrontend

  const products = propProducts || [];

  const categories = useMemo(() => {
    if (!propCategories || propCategories.length === 0) return [];
    return propCategories.map(cat => {
      if (typeof cat === 'string') {
        return {
          name: cat,
          icon: <Layout className="w-6 h-6" />,
          count: products.filter(p => p.category === cat).length,
          gradient: 'from-cyan-500 via-blue-500 to-purple-500'
        };
      }
      return cat;
    });
  }, [propCategories, products]);

  const store = propStore || {};
  const isDigital = store?.storeType === 'digital';



  // Local UI state only

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');

  const [showAllProducts, setShowAllProducts] = useState(false);

  const cart = propCart || [];
  const setCart = propSetCart || (() => {});

  const [cartOpen, setCartOpen] = useState(false);

  const [storeStats, setStoreStats] = useState({});

  const [filteredProducts, setFilteredProducts] = useState(propProducts || []);

  const [isLoading, setIsLoading] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);

  const [user, setUser] = useState(initialUser || props.user || null);

  const [sortBy, setSortBy] = useState('featured');

  const [saleEndTime, setSaleEndTime] = useState(Date.now() + 2 * 24 * 60 * 60 * 1000);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [cartTotal, setCartTotal] = useState(0);

  const [checkoutStep, setCheckoutStep] = useState(1);

  const [purchasedItems, setPurchasedItems] = useState([]);

  const [showDownloads, setShowDownloads] = useState(false);

  const [theme, setTheme] = useState('dark');

  const [priceRange, setPriceRange] = useState([0, 1500]);

  const [isScrolled, setIsScrolled] = useState(false);

  const [parallaxOffset, setParallaxOffset] = useState(0);

  const [couponCode, setCouponCode] = useState('');

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [couponError, setCouponError] = useState('');

  const [couponDiscount, setCouponDiscount] = useState(0);

  const [finalTotal, setFinalTotal] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const [vipOrderData, setVipOrderData] = useState(null);

  const [showAuthModal, setShowAuthModal] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [deliveryData, setDeliveryData] = useState({

    show: false,

    details: [],

    orderId: ''

  });



  // New State for Features

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [showCryptoPayment, setShowCryptoPayment] = useState(false);

  const [selectedCrypto, setSelectedCrypto] = useState('btc');

  const [cryptoInvoiceUrl, setCryptoInvoiceUrl] = useState('');

  const [cryptoPaymentDetails, setCryptoPaymentDetails] = useState(null);

  const [isCreatingCryptoInvoice, setIsCreatingCryptoInvoice] = useState(false);



  // Refs

  const searchInputRef = useRef(null);

  const headerRef = useRef(null);



  // Auth check on mount

  const checkAuth = () => {

    const user = localStorage.getItem('user');

    const authStatus = localStorage.getItem('isAuthenticated');

    if (user && authStatus === 'true') {

      setUser(JSON.parse(user));

      setIsAuthenticated(true);

      return true;

    }

    return false;

  };



  useEffect(() => {

    checkAuth();

  }, []);



  // Scroll to section function

  const scrollToSection = (section) => {

    const sectionMap = {

      'Home': 'home',

      'Products': 'products',

      'Premium': 'premium',

      'Trending': 'trending',

      'Collections': 'collections',

      'Support': 'support'

    };



    const sectionId = sectionMap[section];

    if (sectionId) {

      const element = document.getElementById(sectionId);

      if (element) {

        element.scrollIntoView({ behavior: 'smooth', block: 'start' });

      }

    }

  };



  // Enhanced API functions

  const api = {

    fetchCategories: async () => {

      return [

        { name: 'All', icon: <Sparkles className="w-6 h-6" />, count: 0, gradient: 'from-cyan-500 via-blue-500 to-purple-500' },

        { name: 'AI Tools', icon: <Cpu className="w-6 h-6" />, count: 0, gradient: 'from-emerald-500 to-cyan-500' },

        { name: 'UI/UX Kits', icon: <Layout className="w-6 h-6" />, count: 0, gradient: 'from-violet-500 to-purple-500' },

        { name: '3D Assets', icon: <Cube />, count: 0, gradient: 'from-orange-500 to-pink-500' },

        { name: 'Motion Graphics', icon: <Video className="w-6 h-6" />, count: 0, gradient: 'from-rose-500 to-pink-500' },

        { name: 'Sound Packs', icon: <Music className="w-6 h-6" />, count: 0, gradient: 'from-blue-500 to-cyan-500' },

        { name: 'Templates', icon: <FileText className="w-6 h-6" />, count: 0, gradient: 'from-green-500 to-emerald-500' },

        { name: 'Plugins', icon: <Terminal className="w-6 h-6" />, count: 0, gradient: 'from-yellow-500 to-amber-500' },

        { name: 'Fonts', icon: <Type />, count: 0, gradient: 'from-indigo-500 to-purple-500' }

      ];

    },



    fetchStoreStats: async () => {

      return {

        totalProducts: 0,

        activeUsers: '0',

        orders: '0',

        rating: 0,

        satisfaction: '0%'

      };

    },





  };



  // Razorpay script loader

  const loadRazorpayScript = () => {

    return new Promise((resolve) => {

      if (window.Razorpay) {

        resolve(true);

        return;

      }



      const script = document.createElement('script');

      script.src = 'https://checkout.razorpay.com/v1/checkout.js';

      script.onload = () => {



        resolve(true);

      };

      script.onerror = () => {

        console.error('âŒ Failed to load Razorpay script');

        resolve(false);

      };

      document.body.appendChild(script);

    });

  };



  // Parallax effect

  useEffect(() => {

    const handleScroll = () => {

      setIsScrolled(window.scrollY > 100);

      setParallaxOffset(window.scrollY * 0.3);

    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);

  }, []);



  // Calculate cart total with coupon

  useEffect(() => {

    const total = cart.reduce((sum, item) => {

      const price = currency === 'USD'

        ? (item.priceUSD || (item.price ? item.price / 82 : 0))

        : (item.price || (item.priceUSD ? item.priceUSD * 82 : 0));

      return sum + (price * item.quantity);

    }, 0);

    setCartTotal(total);



    if (appliedCoupon) {

      const discount = appliedCoupon.discountType === 'percentage'

        ? (total * appliedCoupon.discountValue) / 100

        : appliedCoupon.discountValue;



      const finalDiscount = appliedCoupon.maxDiscount

        ? Math.min(discount, appliedCoupon.maxDiscount)

        : discount;



      const actualDiscount = Math.min(finalDiscount, total);



      setCouponDiscount(actualDiscount);

      setFinalTotal(total - actualDiscount);

    } else {

      setFinalTotal(total);

    }

  }, [cart, appliedCoupon]);



  const toggleWishlist = (product) => {

    // Legacy support

  };



  const handleLike = async (productId, e) => {

    e.stopPropagation();

    try {

      // Optimistic update

      const updateProduct = (p) =>

        p._id === productId

          ? { ...p, likes: (p.likes || 0) + 1 }

          : p;



      setFilteredProducts(prev => prev.map(updateProduct));



      await apiService.post(`/api/products/${productId}/like`);

      toast.success('Thanks for the love!');

    } catch (error) {

      console.error('Like error', error);

      toast.error('Failed to like product');

    }

  };



  const handleLoginSuccess = (userData, token) => {
    if (token) {
      localStorage.setItem('token', token);
    }
    const userToSave = {
      id: userData.id || userData._id,
      name: userData.name || userData.username,
      email: userData.email,
      avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || 'User')}&background=random&color=fff`,
      role: userData.role || 'Member',
      plan: userData.subscription?.planName || 'Basic'
    };
    setIsAuthenticated(true);
    setUser(userToSave);
    localStorage.setItem('user', JSON.stringify(userToSave));
    localStorage.setItem('isAuthenticated', 'true');
    setShowAuthModal(false);
  };

  // Retry helper

  const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));



  const fetchDeliveryDetails = async (orderId, retryCount = 0) => {

    try {

      // console.log(`ðŸ“¦ Fetching delivery details for ${orderId} (Attempt ${retryCount + 1})...`);

      const response = await apiService.get(`/api/orders/${orderId}/deliver`);



      if (response.status === 200) {

        const result = response.data;

        if (result.success && result.deliveryDetails && result.deliveryDetails.length > 0) {

          setDeliveryData({ show: true, details: result.deliveryDetails, orderId });

          setPurchasedItems(prev => [...prev, ...result.deliveryDetails.map(d => ({ ...d, purchaseDate: new Date() }))]);

        } else {

          // Retry logic

          if (retryCount < 3) {

            if (retryCount === 0) toast.loading('Verifying purchase & preparing delivery...');

            await wait(1500);

            return fetchDeliveryDetails(orderId, retryCount + 1);

          }

          toast.dismiss();

          toast.error('Delivery processing. Please check "My Downloads" or Dashboard.');

        }

      }

    } catch (error) {

      console.error('Delivery fetch error:', error);

      if (retryCount < 2) {

        await wait(1000);

        return fetchDeliveryDetails(orderId, retryCount + 1);

      }

    }

  };



  const verifyRazorpayPayment = async (paymentData, orderId) => {

    try {

      const response = await apiService.post('/api/payments/razorpay/verify', { ...paymentData });

      if (response.data.success) {

        setCheckoutStep(3);

        toast.success('Payment successful!');

        fetchDeliveryDetails(orderId);

        setTimeout(() => {
          clearCart();
          setCartOpen(false);
          setCheckoutStep(1);
          // After successful payment, redirect to order history/downloads
          window.location.href = buildOrdersUrl(store?.storeSlug || storeSlug, store?.storeType || 'physical');
        }, 1000);

      } else {

        toast.error('Payment verification failed');

        setCheckoutStep(1);

      }

    } catch (error) {

      console.error('Payment verification error:', error);

      toast.error('Payment verification failed');

      setCheckoutStep(1);

    }

  };



  const handleCheckout = async () => {

    if (cart.length === 0) return;

    if (!isAuthenticated) {

      setShowAuthModal(true);

      return;

    }



    if (paymentMethod === 'crypto') {

      handleCryptoPayment();

      return;

    }



    if (paymentMethod === 'vip-card') {

      setCheckoutStep(2);

      try {

        const storeId = store._id || store.id || props.storeId;

        const orderData = {

          storeId: storeId,

          items: cart.map(i => {

            const price = i.currencyPreference === 'USD' ? (i.priceUSD || 0) : (i.price || 0);

            return { productId: i._id, quantity: i.quantity, price: price };

          }),

          total: finalTotal,

          currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR'),

          paymentMethod: 'vip-card',

          customer: user ? {

            name: user.name,

            email: user.email,

            phone: user.phone || ''

          } : {

            name: 'Guest Customer',

            email: 'guest@example.com'

          }

        };



        const orderResponse = await apiService.post('/api/orders/create', orderData);

        const orderResult = orderResponse.data;



        if (!orderResult.success) {

          throw new Error(orderResult.message || 'Order creation failed');

        }



        setVipOrderData({

          orderId: orderResult.data.orderId,

          amount: Math.round(finalTotal),

          storeId: store._id || store.id || props.storeId,

          currency: 'INR'

        });

        setCheckoutStep(4);

      } catch (error) {

        console.error('VIP Checkout error:', error);

        toast.error(error.message || 'Checkout failed');

        setCheckoutStep(1);

      }

      return;

    }



    setCheckoutStep(2);

    try {

      const orderData = {

        storeId: store._id || store.id || props.storeId,

        items: cart.map(i => {

          const price = i.currencyPreference === 'USD' ? (i.priceUSD || 0) : (i.price || 0);

          return { productId: i._id, quantity: i.quantity, price: price };

        }),

        customer: user ? {

          name: user.name,

          email: user.email,

          phone: user.phone || ''

        } : {

          name: 'Guest Customer',

          email: 'guest@example.com'

        },

        total: finalTotal,

        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR')

      };



      const orderResponse = await apiService.post('/api/orders/create', {

        ...orderData,

        paymentMethod: paymentMethod,

        coin: paymentMethod === 'crypto' ? 'BTC' : undefined

      });



      const orderResult = orderResponse.data;

      if (!orderResult.success) {

        throw new Error(orderResult.message || 'Order creation failed');

      }



      const res = await loadRazorpayScript();

      if (!res) {

        toast.error('Razorpay SDK failed to load');

        setCheckoutStep(1);

        return;

      }



      const paymentResponse = await apiService.post('/api/payments/razorpay/create', {

        amount: finalTotal,

        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR'),

        orderId: orderResult.data.orderId,

        storeId: store._id || store.id || props.storeId

      });



      const paymentResult = paymentResponse.data;

      if (!paymentResult.success) {

        throw new Error(paymentResult.message || 'Payment initiation failed');

      }



      const options = {

        key: paymentResult.key_id,

        amount: paymentResult.amount,

        currency: paymentResult.currency,

        name: store.storeName,

        description: 'Digital Product Purchase',

        order_id: paymentResult.order_id,

        handler: function (response) {

          verifyRazorpayPayment(response, orderResult.data.orderId);

        },

        prefill: {

          name: user.name,

          email: user.email,

          contact: user.phone

        },

        theme: { color: '#06b6d4' }

      };



      const paymentObject = new window.Razorpay(options);

      paymentObject.open();



    } catch (error) {

      console.error('Checkout error:', error);

      toast.error(error.message || 'Checkout failed');

      setCheckoutStep(1);

    }

  };



  /* Crypto Payment State */

  const [isCryptoModalOpen, setIsCryptoModalOpen] = useState(false);

  const [pendingOrderId, setPendingOrderId] = useState(null);



  const handleCryptoPayment = async () => {

    try {

      setCheckoutStep(2);



      const orderData = {

        storeId: store._id || store.id || props.storeId,

        items: cart.map(i => {

          const price = i.currencyPreference === 'USD' ? (i.priceUSD || 0) : (i.price || 0);

          return { productId: i._id, quantity: i.quantity, price: price };

        }),

        total: finalTotal,

        currency: 'USD',

        paymentMethod: 'crypto',

        customer: {

          name: user?.name || 'Guest',

          email: user?.email || 'guest@example.com'

        }

      };



      const orderResponse = await apiService.post('/api/orders/create', orderData);

      const orderResult = orderResponse.data;



      if (!orderResult.success) throw new Error(orderResult.message);



      // Create NOWPayments invoice

      const npResponse = await apiService.post('/api/crypto/nowpayments/create', {

        orderId: orderResult.data.orderId,

        pay_currency: selectedCrypto.toLowerCase()

      });



      if (npResponse.data.success && npResponse.data.data.invoice_url) {

        toast.success('Redirecting to NOWPayments...');

        setTimeout(() => {

          window.location.href = npResponse.data.data.invoice_url;

        }, 1000);

      } else {

        throw new Error('Failed to initialize crypto payment');

      }



    } catch (error) {

      console.error('Crypto initiation error:', error);

      toast.error('Failed to start crypto payment');

      setCheckoutStep(1);

    }

  };



  const handleCryptoSuccess = () => {

    setIsCryptoModalOpen(false);

    propSetCart([]);

    clearCart();

    localStorage.removeItem('neonglow_coupon');



    // Call completePurchase to update UI state for "purchased items"

    completePurchase(pendingOrderId);



    toast.success('Payment successful! Products unlocked.');

    setCheckoutStep(3); // Success step

  };



  const clearCart = () => setCart([]);







  // Data is now provided via props from StoreFrontend - no local fetching needed

  // Initialize filteredProducts from props

  useEffect(() => {

    setFilteredProducts(products);

  }, [products]);



  // Filter and sort products

  useEffect(() => {

    let filtered = [...products];



    if (selectedCategory !== 'All') {

      filtered = filtered.filter(p => p.category === selectedCategory);

    }



    if (searchQuery) {

      filtered = filtered.filter(p =>

        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||

        p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||

        p.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))

      );

    }



    filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);



    switch (sortBy) {

      case 'price-low': filtered.sort((a, b) => a.price - b.price); break;

      case 'price-high': filtered.sort((a, b) => b.price - a.price); break;

      case 'rating': filtered.sort((a, b) => b.rating - a.rating); break;

      case 'trending': filtered = filtered.filter(p => p.trending); break;

      case 'newest': filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)); break;

    }



    setFilteredProducts(filtered);

  }, [products, selectedCategory, searchQuery, sortBy, priceRange]);



  // Countdown timer

  useEffect(() => {

    const timer = setInterval(() => {

      const now = Date.now();

      const difference = saleEndTime - now;



      if (difference > 0) {

        setTimeLeft({

          days: Math.floor(difference / (1000 * 60 * 60 * 24)),

          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),

          minutes: Math.floor((difference / 1000 / 60) % 60),

          seconds: Math.floor((difference / 1000) % 60)

        });

      }

    }, 1000);



    return () => clearInterval(timer);

  }, [saleEndTime]);

  const checkInventoryBeforeAdd = async (product) => {

    try {

      const token = localStorage.getItem('token');

      const response = await apiService.get(`/products/${product._id}/inventory/status`);



      if (response.status === 200) {

        const result = response.data;

        if (result.success && result.data && result.data.available <= 0) {

          toast.error('This product is out of stock');

          return false;

        }

      }

      return true;

    } catch (error) {

      console.log('Inventory check failed, proceeding anyway');

      return true;

    }

  };

  // Cart functions

  // Update the addToCart function:

  const addToCart = async (product) => {

    if (!isAuthenticated) {

      toast.error('Please sign in to add items to cart');

      setShowAuthModal(true);

      return;

    }



    // Check inventory before adding

    const hasInventory = await checkInventoryBeforeAdd(product);

    if (!hasInventory) return;



    setCart(prev => {

      const existing = prev.find(item => item._id === product._id);

      if (existing) {

        return prev.map(item =>

          item._id === product._id

            ? { ...item, quantity: item.quantity + 1 }

            : item

        );

      }

      return [...prev, { ...product, quantity: 1 }];

    });



    toast.success(`Added ${product.name} to cart`, {

      style: {

        background: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',

        color: 'white',

        borderRadius: '12px',

        border: '1px solid rgba(255,255,255,0.2)'

      }

    });

  };



  const removeFromCart = (productId) => {

    setCart(prev => prev.filter(item => item._id !== productId));

  };



  const updateQuantity = (productId, quantity) => {

    if (quantity < 1) {

      removeFromCart(productId);

      return;

    }

    setCart(prev =>

      prev.map(item =>

        item._id === productId ? { ...item, quantity } : item

      )

    );

  };







  // User functions

  const handleLogin = () => {

    setShowAuthModal(true);

  };







  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
    setPurchasedItems([]);
    toast.success('Logged out successfully');
  };



  // Coupon functions

  const applyCoupon = async () => {

    if (!couponCode.trim() || cart.length === 0) {

      setCouponError('Please enter a coupon code');

      return;

    }



    try {

      const response = await apiService.post('/api/coupons/validate', {

        storeId: store._id,

        code: couponCode.trim().toUpperCase(),

        cartTotal: cartTotal

      });



      const result = response.data;



      if (result.success) {

        setAppliedCoupon(result.data.coupon);

        setCouponDiscount(result.data.discountAmount);

        setFinalTotal(result.data.finalAmount);

        setCouponError('');

        toast.success(`Coupon applied! Saved ${getCurrencySymbol(currency)}${result.data.discountAmount.toFixed(2)}`);

      } else {

        setCouponError(result.error);

        setAppliedCoupon(null);

        setCouponDiscount(0);

        setFinalTotal(cartTotal);

        toast.error(result.error);

      }

    } catch (error) {

      console.error('âŒ Coupon validation error:', error);

      setCouponError('Failed to validate coupon');

      toast.error('Failed to validate coupon');

    }

  };



  const removeCoupon = () => {

    setAppliedCoupon(null);

    setCouponCode('');

    setCouponDiscount(0);

    setFinalTotal(cartTotal);

    setCouponError('');

    toast.success('Coupon removed');

  };







  // Complete purchase

  const completePurchase = (orderId) => {

    const newPurchasedItems = cart.map(item => ({

      ...item,

      purchaseDate: new Date(),

      downloadUrl: item.downloadUrl || `https://example.com/download/${item._id}`,

      orderId: orderId || `ORDER_${Date.now()}`,

      licenseKey: `LIC-${Math.random().toString(36).substr(2, 12).toUpperCase()}`

    }));



    setPurchasedItems(prev => [...prev, ...newPurchasedItems]);



    const existingDownloads = JSON.parse(localStorage.getItem('neonglow_downloads') || '[]');

    localStorage.setItem('neonglow_downloads', JSON.stringify([...existingDownloads, ...newPurchasedItems]));

  };



  if (isLoading) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">

        <div className="text-center">

          <motion.div

            animate={{

              rotate: 360,

              scale: [1, 1.2, 1]

            }}

            transition={{

              rotate: { duration: 2, repeat: Infinity, ease: "linear" },

              scale: { duration: 1.5, repeat: Infinity }

            }}

            className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-cyan-500/30"

          >

            <Sparkles className="w-12 h-12 text-white" />

          </motion.div>

          <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">

            Loading Premium Experience

          </h3>

          <p className="text-gray-400">Initializing neon interface...</p>

        </div>

      </div>

    );

  }



  // Builder logic: Get override for a section

  const getSectionData = (sectionId, defaultType, defaultSettings) => {

    const override = overrides[sectionId] || {};

    return {

      type: override.type || defaultType,

      settings: { ...defaultSettings, ...(override.settings || {}) },

      isVisible: override.isVisible !== undefined ? override.isVisible : true

    };

  };

  return (

    <div className={`min-h-screen bg-gray-950 text-white selection:bg-cyan-500/30 font-inter ${isBuilder ? 'builder-mode' : ''} `}>

      {/* Animated Background */}

      <div className="fixed inset-0 z-0">

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/5 via-transparent to-transparent"></div>

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-purple-500/5 via-transparent to-transparent"></div>

        <FloatingParticles count={30} />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50"></div>

      </div>



      {/* Header */}

      <motion.header

        ref={headerRef}

        initial={{ y: -100 }}

        animate={{ y: 0 }}

        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled

          ? 'backdrop-blur-xl bg-black/50 border-b border-white/10 shadow-2xl'

          : 'bg-transparent'

          }`}

      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            {/* Logo */}

            <motion.div

              className="flex items-center gap-4 cursor-pointer group"

              whileHover={{ scale: 1.02 }}

              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}

            >

              <div className="relative">

                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 flex items-center justify-center shadow-2xl group-hover:shadow-cyan-500/50 transition-all duration-300 overflow-hidden">

                  {/* Always check storeLogo first (from CreateStore preview) */}

                  {storeLogo ? (

                    <img

                      src={getImageUrl(storeLogo)}

                      alt={storeName || store.storeName || 'Store Logo'}

                      className="w-full h-full object-cover p-1"

                      onError={(e) => {

                        console.error('Logo failed to load:', storeLogo);

                        e.target.style.display = 'none';

                        // Show fallback icon

                        e.target.parentElement.innerHTML = `

            <div class="w-full h-full flex items-center justify-center">

              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>

              </svg>

            </div>

          `;

                      }}

                      onLoad={() => console.log('Logo loaded successfully from storeLogo')}

                    />

                  ) : store?.logo ? (

                    // If no storeLogo prop, check store.logo from API

                    <img

                      src={getImageUrl(store.logo)}

                      alt={store.storeName}

                      className="w-full h-full object-cover p-1"

                      onError={(e) => {

                        console.error('Store logo failed to load:', store.logo);

                        e.target.style.display = 'none';

                        // Show fallback icon

                        e.target.parentElement.innerHTML = `

            <div class="w-full h-full flex items-center justify-center">

              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">

                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>

              </svg>

            </div>

          `;

                      }}

                    />

                  ) : propStore?.logo ? (

                    // Check propStore.logo as another fallback

                    <img

                      src={getImageUrl(propStore.logo)}

                      alt={storeName || 'Store Logo'}

                      className="w-full h-full object-cover p-1"

                    />

                  ) : (

                    // Final fallback - show icon

                    <Zap className="w-6 h-6 text-white" />

                  )}

                </div>



                {/* Animated glow effect */}

                <motion.div

                  className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity"

                  animate={{ rotate: 360 }}

                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}

                />

              </div>

              <div>

                <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">

                  {store.storeName || 'Digital Store'}

                </h1>

                <p className="text-xs text-gray-400 font-medium">Premium Digital Assets</p>

              </div>

            </motion.div>



            <nav className="hidden lg:flex items-center gap-8">

              {(isDigital 
                ? ['Home', 'Products', 'Premium', 'Trending', 'Collections', 'Support', 'Orders']
                : ['Home', 'Products', 'Trending', 'Collections', 'Support', 'Orders']
              ).map((item) => (

                <motion.a

                  key={item}

                  href="#"

                  onClick={(e) => {

                    e.preventDefault();

                    if (item === 'Orders') {
                      if (user) {
                        const ordersUrl = buildOrdersUrl(store?.storeSlug || storeSlug, store?.storeType || 'physical');
                        window.location.href = ordersUrl;
                      } else {
                        toast.error('Please login to view your orders');
                        // No auth modal here typically defined, assuming standard logic or just returning
                      }
                    } else {
                      scrollToSection(item);
                    }

                  }}

                  className="text-sm font-semibold text-gray-300 hover:text-cyan-300 relative group"

                  whileHover={{ y: -2 }}

                >

                  {item}

                  <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-gradient-to-r from-cyan-400 to-blue-400 group-hover:w-full transition-all duration-300"></span>

                </motion.a>

              ))}

            </nav>



            {/* Actions */}

            <div className="flex items-center gap-4">

              {/* Search */}

              <motion.div whileHover={{ scale: 1.05 }}>

                <button

                  onClick={() => {

                    setSearchOpen(!searchOpen);

                    if (!searchOpen) setTimeout(() => searchInputRef.current?.focus(), 100);

                  }}

                  className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-cyan-500/30 transition-all group"

                >

                  <Search className="w-5 h-5 text-gray-400 group-hover:text-cyan-400" />

                </button>

              </motion.div>



              {/* Theme Toggle */}

              <motion.button

                whileHover={{ scale: 1.05 }}

                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}

                className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-purple-500/30"

              >

                {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-400" />}

              </motion.button>



              {/* User */}

              {user ? (

                <motion.div className="relative group" whileHover={{ scale: 1.05 }}>

                  <button className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all">

                    <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-xl border-2 border-cyan-500/30" />

                  </button>

                  <div className="absolute right-0 mt-2 w-64 bg-black/90 backdrop-blur-xl rounded-xl border border-white/10 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">

                    <div className="p-4 border-b border-white/10">

                      <div className="flex items-center gap-3">

                        <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-xl" />

                        <div>

                          <p className="font-bold">{user.name}</p>

                          <p className="text-sm text-gray-400">{user.email}</p>

                        </div>

                      </div>

                    </div>

                    <div className="p-2">

                    {!isDigital && (
                      <CartNavbarItem 
                        storeSlug={store?.storeSlug || storeSlug} 
                        storeType={store?.storeType}
                        variant="elegant" 
                      />
                    )}
                    <OrdersNavbarItem 
                      user={user} 
                      storeSlug={store?.storeSlug || storeSlug} 
                      storeType={store?.storeType}
                      variant="elegant" 
                    />

                      <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-500/10 text-red-400">

                        <LogOut className="w-4 h-4" />

                        <span>Logout</span>

                      </button>

                    </div>

                  </div>

                </motion.div>

              ) : (

                <GlowButton

                  onClick={handleLogin}

                  gradient="from-cyan-500 to-blue-500"

                  className="py-3"

                >

                  <User className="w-5 h-5" /> Sign In

                </GlowButton>

              )}



              {/* Cart - Only for Digital Stores (Drawer Flow) */}
              {isDigital && (
                <motion.button
                  onClick={() => setCartOpen(true)}
                  whileHover={{ scale: 1.05 }}
                  className="relative p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-cyan-500/30 group"
                >
                  <ShoppingCart className="w-5 h-5 text-gray-400 group-hover:text-cyan-400" />
                  {cart.length > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-cyan-500 to-blue-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg"
                    >
                      {cart.length}
                    </motion.span>
                  )}
                </motion.button>
              )}



              {/* Mobile Menu */}

              <button

                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}

                className="lg:hidden p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10"

              >

                <Menu className="w-5 h-5 text-gray-400" />

              </button>

            </div>

          </div>

        </div>



        {/* Mobile Menu */}

        <AnimatePresence>

          {mobileMenuOpen && (

            <motion.div

              initial={{ opacity: 0, height: 0 }}

              animate={{ opacity: 1, height: 'auto' }}

              exit={{ opacity: 0, height: 0 }}

              className="lg:hidden bg-black/90 backdrop-blur-xl border-b border-white/10"

            >

              <div className="max-w-7xl mx-auto px-4 py-6">

                <div className="space-y-4">

                  {(isDigital
                    ? ['Home', 'Products', 'Premium', 'Trending', 'Collections', 'Support', 'Orders']
                    : ['Home', 'Products', 'Trending', 'Collections', 'Support', 'Orders']
                  ).map((item) => (

                    <a

                      key={item}

                      href="#"

                      className="block py-3 px-4 font-semibold text-gray-300 hover:text-cyan-300 hover:bg-white/5 rounded-xl transition-colors"

                      onClick={(e) => {
                        e.preventDefault();
                        setMobileMenuOpen(false);
                        if (item === 'Orders') {
                          if (user) {
                            const ordersUrl = buildOrdersUrl(store?.storeSlug || storeSlug, store?.storeType || 'physical');
                            window.location.href = ordersUrl;
                          } else {
                            toast.error('Please login to view your orders');
                          }
                        } else {
                          scrollToSection(item);
                        }
                      }}

                    >

                      {item}

                    </a>

                  ))}

                </div>

              </div>

            </motion.div>

          )}

        </AnimatePresence>



        {/* Search Overlay */}

        <AnimatePresence>

          {searchOpen && (

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              className="absolute inset-x-0 top-full mt-2"

            >

              <GlassCard className="mx-4 lg:mx-auto max-w-2xl">

                <form onSubmit={(e) => e.preventDefault()} className="p-4">

                  <div className="flex gap-2">

                    <input

                      ref={searchInputRef}

                      type="text"

                      value={searchQuery}

                      onChange={(e) => setSearchQuery(e.target.value)}

                      placeholder="Search premium assets..."

                      className="flex-1 px-4 py-3 bg-transparent outline-none text-white placeholder-gray-500"

                    />

                    <button type="submit" className="px-6 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg">

                      <Search className="w-5 h-5" />

                    </button>

                  </div>

                </form>

              </GlassCard>

            </motion.div>

          )}

        </AnimatePresence>

      </motion.header>



      {/* Hero Section */}

      {(() => {

        const { settings, isVisible } = getSectionData('hero', 'hero', {

          title: 'Premium Digital Ecosystem',

          subtitle: 'Experience Unparalleled Quality'

        });

        if (!isVisible && !isBuilder) return null;

        return (

          <BuilderSection id="hero" type="hero" isBuilder={isBuilder}>

            <div id="home" className={`relative min-h-screen pt-20 overflow-hidden ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="absolute inset-0">

                {store?.banner ? (

                  <img
                    src={settings.backgroundImage || getImageUrl(store.banner)}
                    alt="Store Banner"
                    className="w-full h-full object-cover opacity-20"
                    style={{ transform: `translateY(${parallaxOffset * 0.5}px)` }}
                  />

                ) : (

                  <div

                    className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-purple-500/5 to-transparent"

                    style={{ transform: `translateY(${parallaxOffset * 0.5}px)` }}

                  />

                )}

              </div>



              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">

                <div className="grid lg:grid-cols-2 gap-16 items-center">

                  {/* Hero Content */}

                  <motion.div

                    initial={{ opacity: 0, x: -50 }}

                    animate={{ opacity: 1, x: 0 }}

                    transition={{ duration: 1 }}

                  >

                    <motion.div

                      initial={{ opacity: 0, y: 20 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.2 }}

                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 backdrop-blur-sm rounded-full border border-cyan-500/20 mb-8"

                    >

                      <Sparkles className="w-4 h-4 text-cyan-400" />

                      <span className="text-sm font-semibold text-cyan-300">PREMIUM DIGITAL EXPERIENCE</span>

                    </motion.div>



                    <motion.h1

                      initial={{ opacity: 0, y: 30 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.4 }}

                      className="text-6xl lg:text-8xl font-black mb-8 leading-tight"
                    >
                      <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                        {settings.title || store?.storeName?.toUpperCase() || 'NEON'}
                      </span>
                    </motion.h1>



                    <motion.p

                      initial={{ opacity: 0, y: 30 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.6 }}

                      className="text-xl text-gray-300 mb-12 max-w-2xl"
                    >
                      {settings.subtitle || store?.shortDescription || store?.description || 'Curated collection of premium digital assets with cutting-edge design, powered by AI and created for professionals.'}
                    </motion.p>



                    <motion.div

                      initial={{ opacity: 0, y: 30 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.8 }}

                      className="flex flex-col sm:flex-row gap-6"

                    >

                      <GlowButton onClick={() => setSelectedCategory('All')} gradient="from-cyan-500 to-blue-500">
                        {settings.buttonText || 'Explore Collection'} <ArrowRight className="w-5 h-5" />
                      </GlowButton>



                      <GlowButton onClick={() => setSortBy('trending')} gradient="from-purple-500 to-pink-500">

                        View Trending

                      </GlowButton>

                    </motion.div>



                    {/* Stats */}

                    <motion.div

                      initial={{ opacity: 0 }}

                      animate={{ opacity: 1 }}

                      transition={{ delay: 1 }}

                      className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-6"

                    >

                      {[

                        { value: storeStats.activeUsers || '100+', label: 'Creators', icon: <Users className="w-5 h-5" /> },

                        { value: storeStats.rating || '4.8', label: 'Rating', icon: <Star className="w-5 h-5" /> },

                        { value: 'Instant', label: 'Downloads', icon: <Download className="w-5 h-5" /> },

                        { value: storeStats.satisfaction || '96%', label: 'Satisfaction', icon: <Award className="w-5 h-5" /> }

                      ].map((stat, index) => (

                        <GlassCard key={index} hover={false} className="p-4">

                          <div className="flex items-center gap-3">

                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">

                              <div className="text-cyan-400">{stat.icon}</div>

                            </div>

                            <div>

                              <div className="text-2xl font-bold">{stat.value}</div>

                              <div className="text-sm text-gray-400">{stat.label}</div>

                            </div>

                          </div>

                        </GlassCard>

                      ))}

                    </motion.div>

                  </motion.div>



                  {/* Hero Visual */}

                  <motion.div

                    initial={{ opacity: 0, x: 50, rotate: 5 }}

                    animate={{ opacity: 1, x: 0, rotate: 0 }}

                    transition={{ duration: 1, delay: 0.3 }}

                    className="relative"

                  >

                    <GlassCard className="p-8">

                      <div className="absolute -top-4 -right-4">

                        <NeonBadge color="pink">TRENDING</NeonBadge>

                      </div>



                      <div className="h-64 mb-6 rounded-2xl overflow-hidden relative group">

                        <img

                          src="https://4kwallpapers.com/images/walls/thumbs_3t/2068.jpg"

                          alt="Premium UI Kit"

                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"

                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>

                      </div>



                      <h3 className="text-2xl font-bold mb-2">{store?.storeName?.split(' ')[0]?.toUpperCase() || 'NEON'} UI Pro 2024</h3>

                      <p className="text-gray-400 mb-4">Welcome To The Best Digital Store. The {store?.storeName?.split(' ')[0]?.toUpperCase() || 'NEON'} is a one-stop destination for all your digital needs.</p>



                      <div className="flex items-center justify-between">

                        <div>

                          <span className="text-3xl font-bold">{getCurrencySymbol(currency)}249</span>

                          <span className="text-gray-500 line-through ml-2">{getCurrencySymbol(currency)}499</span>

                        </div>

                      </div>

                    </GlassCard>



                    {/* Floating Elements */}

                    <motion.div

                      animate={{ y: [0, -20, 0] }}

                      transition={{ duration: 3, repeat: Infinity }}

                      className="absolute -bottom-6 -left-6"

                    >

                      <GlassCard className="p-6 w-40">

                        <div className="flex items-center gap-3">

                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">

                            <Video className="w-5 h-5 text-purple-400" />

                          </div>

                          <div>

                            <p className="font-semibold">Motion</p>

                            <p className="text-xs text-gray-400">Premium Assets</p>

                          </div>

                        </div>

                      </GlassCard>

                    </motion.div>



                    <motion.div

                      animate={{ y: [0, 20, 0] }}

                      transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}

                      className="absolute -top-6 -right-6"

                    >

                      <GlassCard className="p-6 w-40">

                        <div className="flex items-center gap-3">

                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center">

                            <Cpu className="w-5 h-5 text-emerald-400" />

                          </div>

                          <div>

                            <p className="font-semibold">AI Tools</p>

                            <p className="text-xs text-gray-400">Ore Assets</p>

                          </div>

                        </div>

                      </GlassCard>

                    </motion.div>

                  </motion.div>

                </div>

              </div>

            </div>

          </BuilderSection>

        );

      })()}



      {/* About Us Section */}

      {(() => {

        const { settings, isVisible } = getSectionData('about', 'about', {});

        if (!isVisible && !isBuilder) return null;

        return (

          <BuilderSection id="about" type="about" isBuilder={isBuilder}>

            <div id="about" className={`py-20 relative ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="text-center mb-16">

                  <h2 className="text-4xl font-bold mb-4">

                    About <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{store?.storeName || 'NeonGlow'}</span>

                  </h2>

                  <p className="text-xl text-gray-400 max-w-3xl mx-auto">

                    {store?.description || 'NeonGlow is your ultimate destination for cutting-edge digital assets. We are passionate about providing creators with premium tools, from AI-powered design kits to stunning motion graphics, ensuring your projects always stand out. Experience the future of digital creativity with us.'}

                  </p>

                </div>

              </div>

            </div>

          </BuilderSection>

        );

      })()}



      {/* Categories */}
      {(() => {
        const { settings, isVisible } = getSectionData('features', 'features', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="features" type="features" isBuilder={isBuilder}>
            <div className="py-20">
              <div id="explore" className={`py-32 relative ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <div className="text-center mb-16">

                    <motion.h2

                      initial={{ opacity: 0, y: 20 }}

                      whileInView={{ opacity: 1, y: 0 }}

                      viewport={{ once: true }}

                      className="text-5xl font-bold mb-6"

                    >

                      <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">

                        Curated

                      </span>

                      <span className="text-white"> Categories</span>

                    </motion.h2>

                    <p className="text-xl text-gray-400 max-w-3xl mx-auto">

                      Organized collections for every creative need

                    </p>

                  </div>



                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">

                    {categories.map((category, index) => (

                      <motion.button

                        key={category.name}

                        initial={{ opacity: 0, scale: 0.9 }}

                        whileInView={{ opacity: 1, scale: 1 }}

                        viewport={{ once: true }}

                        transition={{ delay: index * 0.1 }}

                        whileHover={{ y: -10, scale: 1.05 }}

                        onClick={() => setSelectedCategory(category.name)}

                        className="relative group"

                      >

                        <GlassCard className="p-6">

                          <div className="relative z-10">

                            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${category.gradient} flex items-center justify-center mb-4 shadow-lg`}>

                              {category.icon}

                            </div>

                            <h3 className="font-bold text-lg mb-2">{category.name}</h3>

                            <p className="text-sm text-gray-400">{category.count} assets</p>

                            {selectedCategory === category.name && (

                              <motion.div

                                className="mt-4 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"

                                layoutId="activeCategory"

                              />

                            )}

                          </div>

                        </GlassCard>

                      </motion.button>

                    ))}

                  </div>

                </div>
              </div>
            </div>
          </BuilderSection>
        );
      })()}


      {/* Featured Products */}
      {(() => {
        const { settings, isVisible } = getSectionData('products', 'product-grid', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="products" type="product-grid" isBuilder={isBuilder}>
            <div className="py-20">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">

                  <div>

                    <h2 className="text-4xl font-bold mb-2">{settings.title || 'Featured Assets'}</h2>

                    <p className="text-gray-400">

                      Handpicked collection of premium digital products

                    </p>

                  </div>



                  <div className="flex items-center gap-4">

                    {/* View Toggle */}

                    <div className="flex bg-white/5 rounded-xl p-1 border border-white/10">

                      <button

                        onClick={() => setViewMode('grid')}

                        className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400'}`}

                      >

                        <Grid className="w-5 h-5" />

                      </button>

                      <button

                        onClick={() => setViewMode('list')}

                        className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400'}`}

                      >

                        <List className="w-5 h-5" />

                      </button>

                    </div>



                    {/* Sort */}

                    <select

                      value={sortBy}

                      onChange={(e) => setSortBy(e.target.value)}

                      className="px-4 py-3 bg-white/5 rounded-xl border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"

                    >

                      <option value="featured">Featured</option>

                      <option value="trending">Trending</option>

                      <option value="newest">Newest</option>

                      <option value="price-low">Price: Low to High</option>

                      <option value="price-high">Price: High to Low</option>

                      <option value="rating">Highest Rated</option>

                    </select>

                  </div>

                </div>



                {/* Products Grid */}

                {filteredProducts.length > 0 ? (

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                    {(showAllProducts ? filteredProducts : filteredProducts.slice(0, 8)).map((product, index) => (

                      <motion.div

                        key={product._id}

                        initial={{ opacity: 0, y: 30 }}

                        whileInView={{ opacity: 1, y: 0 }}

                        viewport={{ once: true }}

                        transition={{ delay: index * 0.05 }}

                        whileHover={{ y: -8 }}

                      >

                        <GlassCard className="overflow-hidden">

                          {/* Product Image */}

                          <div className="relative h-48 overflow-hidden group">

                            <img

                              src={getProductImages(product.images)[0]}

                              alt={product.name}

                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"

                            />



                            {/* Badges */}

                            <div className="absolute top-4 left-4 flex gap-2">

                              {product.onSale && <NeonBadge color="red">SALE</NeonBadge>}

                              {product.featured && <NeonBadge color="cyan">FEATURED</NeonBadge>}

                            </div>



                            {/* Add this badge in the product image section */}

                            {product.hasInventory && product.stock <= 5 && product.stock > 0 && (

                              <NeonBadge color="yellow" className="absolute top-4 left-16">

                                {product.stock} LEFT

                              </NeonBadge>

                            )}

                            {product.hasInventory && product.stock === 0 && (

                              <NeonBadge color="red" className="absolute top-4 left-16">

                                OUT OF STOCK

                              </NeonBadge>

                            )}



                            {/* Quick Actions */}

                            <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all">

                              <button

                                onClick={(e) => handleLike(product._id, e)}

                                className="p-2 bg-black/50 backdrop-blur-sm rounded-lg hover:bg-pink-500/20 border border-white/10 group/heart flex flex-col items-center gap-1 min-w-[32px]"

                                title="Like this product"

                              >

                                <Heart className={`w-4 h-4 transition-colors ${product.likes > 0 ? 'text-pink-400 fill-pink-400' : 'text-white group-hover/heart:text-pink-400'}`} />

                                <span className="text-[10px] font-bold text-white">{product.likes || 0}</span>

                              </button>

                              <button

                                onClick={() => setSelectedProduct(product)}

                                className="p-2 bg-black/50 backdrop-blur-sm rounded-lg hover:bg-cyan-500/20 border border-white/10"

                              >

                                <Eye className="w-4 h-4 text-white hover:text-cyan-400" />

                              </button>

                            </div>

                          </div>



                          {/* Product Info */}

                          <div className="p-6">

                            <div className="flex items-start justify-between mb-3">

                              <div>

                                <h3 className="font-bold text-lg mb-1">{product.name}</h3>

                                <p className="text-sm text-gray-400">{product.category}</p>

                              </div>

                              <div className="flex items-center gap-1">

                                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />

                                <span className="text-sm font-medium">{(product.rating || 0).toFixed(1)} <span className="text-gray-500 text-xs ml-1">({product.likes || 0} reviews)</span></span>

                              </div>

                            </div>



                            <p className="text-gray-300 text-sm mb-4 line-clamp-2">{product.shortDescription}</p>





                            {/* Price & Actions */}

                            <div className="flex items-center justify-between">

                              <div>

                                <div className="text-xl font-bold text-slate-900">

                                  {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                  {product.currencyPreference === 'USD' ? (product.priceUSD || (product.price / 82)).toFixed(2) : product.price.toFixed(2)}

                                </div>

                                {(product.comparePrice > product.price || product.comparePriceUSD > product.priceUSD) && (

                                  <div className="text-sm text-slate-400 line-through">

                                    {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                    {product.currencyPreference === 'USD'

                                      ? (product.comparePriceUSD || (product.comparePrice / 82) || 0).toFixed(2)

                                      : (product.comparePrice || (product.priceUSD * 82) || 0).toFixed(2)}

                                  </div>

                                )}

                              </div>

                              <GlowButton

                                onClick={() => addToCart(product)}

                                gradient="from-cyan-500 to-blue-500"

                                className={`py-2 px-4 ${product.hasInventory && product.inventoryCount === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}

                                disabled={product.hasInventory && product.inventoryCount === 0}

                              >

                                {product.hasInventory && product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}

                              </GlowButton>

                            </div>

                          </div>

                        </GlassCard>

                      </motion.div>

                    ))}

                  </div>

                ) : (

                  <div className="text-center py-20">

                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mx-auto mb-6">

                      <Package className="w-12 h-12 text-cyan-400" />

                    </div>

                    <h3 className="text-2xl font-bold mb-2">No Products Available</h3>

                    <p className="text-gray-400 mb-6">Check back soon for new digital assets</p>

                    <GlowButton

                      onClick={() => { }}

                      gradient="from-cyan-500 to-blue-500"

                      className="px-6 py-3"

                    >

                      Contact Store Owner

                    </GlowButton>

                  </div>

                )}



                {/* View All */}

                {filteredProducts.length > 0 && (

                  <div className="text-center mt-12">

                    <GlowButton

                      onClick={() => setShowAllProducts(!showAllProducts)}

                      gradient="from-purple-500 to-pink-500"

                      className="px-12 py-4"

                    >

                      {showAllProducts ? 'Show Less' : `View All ${filteredProducts.length} Products`} <ArrowRight className="w-5 h-5" />

                    </GlowButton>

                  </div>

                )}

              </div>
            </div>
          </BuilderSection>
        );
      })()}


      {/* Features Detail */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('features-2', 'features', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="features-2" type="features" isBuilder={isBuilder}>
              <div className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <div className="text-center mb-16">

                    <h2 className="text-4xl font-bold mb-4">

                      Why Choose <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{store.storeName || 'NEON'}</span>

                    </h2>

                    <p className="text-xl text-gray-400 max-w-3xl mx-auto">

                      Premium experience for professional creators

                    </p>

                  </div>



                  <div className="grid md:grid-cols-3 gap-8">

                    {[

                      {

                        icon: <Zap className="w-10 h-10" />,

                        title: 'Lightning Fast',

                        description: 'Instant downloads with zero wait time',

                        gradient: 'from-cyan-500 to-blue-500'

                      },

                      {

                        icon: <Shield className="w-10 h-10" />,

                        title: 'Secure & Trusted',

                        description: 'Enterprise-grade security and encryption',

                        gradient: 'from-emerald-500 to-green-500'

                      },

                      {

                        icon: <Sparkles className="w-10 h-10" />,

                        title: 'Premium Quality',

                        description: 'Handcrafted by industry experts',

                        gradient: 'from-purple-500 to-pink-500'

                      }

                    ].map((feature, index) => (

                      <motion.div

                        key={index}

                        initial={{ opacity: 0, y: 30 }}

                        whileInView={{ opacity: 1, y: 0 }}

                        viewport={{ once: true }}

                        transition={{ delay: index * 0.1 }}

                        whileHover={{ y: -10 }}

                      >

                        <GlassCard className="p-8 text-center">

                          <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mx-auto mb-6`}>

                            <div className="text-white">{feature.icon}</div>

                          </div>

                          <h3 className="text-xl font-bold mb-3">{feature.title}</h3>

                          <p className="text-gray-400">{feature.description}</p>

                        </GlassCard>

                      </motion.div>

                    ))}

                  </div>

                </div>
              </div>
            </BuilderSection>
          );
        })()
      }


      {/* Sale Banner */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('sale', 'sale', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="sale" type="sale" isBuilder={isBuilder}>
              <div className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <GlassCard className="p-12 text-center relative overflow-hidden">

                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10"></div>



                    <motion.div

                      initial={{ opacity: 0, scale: 0.9 }}

                      whileInView={{ opacity: 1, scale: 1 }}

                      viewport={{ once: true }}

                      className="relative"

                    >

                      <NeonBadge color="pink" className="mb-4">LIMITED TIME</NeonBadge>

                      <h2 className="text-5xl font-bold mb-6">

                        <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">

                          FLASH SALE

                        </span>

                        <br />

                        <span className="text-white">UP TO 60% OFF</span>

                      </h2>



                      <div className="flex justify-center gap-6 mb-8">

                        {[

                          { label: 'DAYS', value: timeLeft.days },

                          { label: 'HOURS', value: timeLeft.hours },

                          { label: 'MINUTES', value: timeLeft.minutes },

                          { label: 'SECONDS', value: timeLeft.seconds }

                        ].map((unit, index) => (

                          <div key={index} className="text-center">

                            <div className="w-20 h-20 rounded-2xl bg-black/50 backdrop-blur-sm border border-white/10 flex items-center justify-center mb-2">

                              <span className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">

                                {unit.value.toString().padStart(2, '0')}

                              </span>

                            </div>

                            <div className="text-sm text-gray-400">{unit.label}</div>

                          </div>

                        ))}

                      </div>



                      <GlowButton

                        onClick={() => setSortBy('trending')}

                        gradient="from-cyan-500 via-purple-500 to-pink-500"

                        className="px-12 py-4"

                      >

                        Shop Sale Collection

                      </GlowButton>

                    </motion.div>

                  </GlassCard>

                </div>
              </div>
            </BuilderSection>
          );
        })()
      }

      {/* Footer */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('footer', 'footer', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="footer" type="footer" isBuilder={isBuilder}>
              <footer className="bg-gray-900 border-t border-white/10 pt-20 pb-10 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50 pointer-events-none"></div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                    <div className="col-span-1 md:col-span-2">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                          <span className="text-2xl font-bold text-white">{store.storeName?.[0] || 'N'}</span>
                        </div>
                        <span className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                          {store.storeName || 'NEON'}
                        </span>
                      </div>
                      <p className="text-gray-400 text-lg mb-8 max-w-md">
                        {store.description || 'Elevating digital creativity with premium assets, tools, and resources for professionals worldwide.'}
                      </p>
                      <div className="flex gap-4">
                        {store.socialLinks?.twitter && (
                          <a href={store.socialLinks.twitter} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-cyan-500 hover:text-white transition-all text-gray-400">
                            <Twitter className="w-5 h-5" />
                          </a>
                        )}
                        {store.socialLinks?.instagram && (
                          <a href={store.socialLinks.instagram} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-pink-500 hover:text-white transition-all text-gray-400">
                            <Instagram className="w-5 h-5" />
                          </a>
                        )}
                        {store.socialLinks?.facebook && (
                          <a href={store.socialLinks.facebook} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all text-gray-400">
                            <Facebook className="w-5 h-5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-white mb-6">Explore</h4>
                      <ul className="space-y-4">
                        <li><button onClick={() => scrollToSection('Products')} className="text-gray-400 hover:text-cyan-400 transition-colors">New Arrivals</button></li>
                        <li><button onClick={() => scrollToSection('Trending')} className="text-gray-400 hover:text-cyan-400 transition-colors">Trending</button></li>
                        <li><button onClick={() => scrollToSection('Collections')} className="text-gray-400 hover:text-cyan-400 transition-colors">Collections</button></li>
                        <li><button onClick={() => scrollToSection('Premium')} className="text-gray-400 hover:text-cyan-400 transition-colors">Premium</button></li>
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-bold text-white mb-6">Support</h4>
                      <ul className="space-y-4">
                        <li><button className="text-gray-400 hover:text-cyan-400 transition-colors">Help Center</button></li>
                        <li><button className="text-gray-400 hover:text-cyan-400 transition-colors">License</button></li>
                        <li><button className="text-gray-400 hover:text-cyan-400 transition-colors">Terms of Service</button></li>
                        <li><button className="text-gray-400 hover:text-cyan-400 transition-colors">Privacy Policy</button></li>
                      </ul>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-sm">
                      Â© {new Date().getFullYear()} {store.storeName || 'NeonGlow'}. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Lock className="w-4 h-4" />
                      <span>Secure Payment by Razorpay & Crypto</span>
                    </div>
                  </div>
                </div>
              </footer>
            </BuilderSection>
          );
        })()
      }



      {/* Cart Sidebar — Digital stores only */}

      {isDigital && <AnimatePresence>

        {cartOpen && (

          <>

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setCartOpen(false)}

              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"

            />



            <motion.div

              initial={{ x: '100%' }}

              animate={{ x: 0 }}

              exit={{ x: '100%' }}

              transition={{ type: 'spring', damping: 30, stiffness: 200 }}

              className="fixed top-0 right-0 h-full w-full max-w-md bg-gray-900/95 backdrop-blur-xl z-50 border-l border-white/10"

            >

              <div className="h-full flex flex-col">

                {/* Header */}

                <div className="p-6 border-b border-white/10">

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-2xl font-bold">Your Cart</h2>

                      <p className="text-gray-400 mt-1">

                        {cart.length} premium item{cart.length !== 1 ? 's' : ''}

                      </p>

                    </div>

                    <button

                      onClick={() => setCartOpen(false)}

                      className="p-2 hover:bg-white/10 rounded-xl"

                    >

                      <X className="w-6 h-6" />

                    </button>

                  </div>

                </div>



                {/* Content */}

                <div className="flex-1 overflow-y-auto p-6">

                  {cart.length === 0 ? (

                    <div className="text-center py-12">

                      <ShoppingCart className="w-24 h-24 text-gray-700 mx-auto mb-6" />

                      <h3 className="text-xl font-bold mb-2">Cart is empty</h3>

                      <p className="text-gray-400 mb-6">Add premium assets to get started</p>

                      <GlowButton

                        onClick={() => setCartOpen(false)}

                        gradient="from-cyan-500 to-blue-500"

                        className="px-6 py-3"

                      >

                        Browse Collection

                      </GlowButton>

                    </div>

                  ) : (

                    <div className="space-y-4">

                      {cart.map((item) => (

                        <GlassCard key={item._id} className="p-4">

                          <div className="flex gap-4">

                            <img

                              src={getProductImages(item.images)[0]}

                              alt={item.name}

                              className="w-20 h-20 rounded-xl object-cover"

                            />

                            <div className="flex-1">

                              <h4 className="font-bold mb-1">{item.name}</h4>

                              <p className="text-sm text-gray-400">

                                {item.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                {(item.currencyPreference === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0)).toFixed(2)} each

                              </p>

                              <div className="flex items-center justify-between mt-3">

                                <div className="flex items-center gap-2">

                                  <button

                                    onClick={() => updateQuantity(item._id, item.quantity - 1)}

                                    className="w-8 h-8 flex items-center justify-center bg-white/10 rounded-lg hover:bg-white/20"

                                  >

                                    <Minus className="w-4 h-4" />

                                  </button>

                                  <span className="w-8 text-center font-bold">{item.quantity}</span>

                                  <button

                                    onClick={() => updateQuantity(item._id, item.quantity + 1)}

                                    className="w-8 h-8 flex items-center justify-center bg-white/10 rounded-lg hover:bg-white/20"

                                  >

                                    <Plus className="w-4 h-4" />

                                  </button>

                                </div>

                                <div className="text-slate-900 font-bold">

                                  {item.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                  {((item.currencyPreference === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0)) * item.quantity).toFixed(2)}

                                </div>

                                <button

                                  onClick={() => removeFromCart(item._id)}

                                  className="p-1.5 hover:bg-red-500/10 rounded-lg"

                                >

                                  <Trash2 className="w-4 h-4 text-red-400" />

                                </button>

                              </div>

                            </div>

                          </div>

                        </GlassCard>

                      ))}

                    </div>

                  )}

                </div>



                {/* Foo ter */}


                {cart.length > 0 && (

                  <div className="p-6 border-t border-white/10 space-y-4">

                    {checkoutStep > 1 && (

                      <GlassCard className="p-4 mb-4">

                        <div className="flex items-center gap-3 mb-3">

                          <motion.div

                            animate={checkoutStep === 2 ? { rotate: 360 } : {}}

                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}

                            className={`w-10 h-10 rounded-full flex items-center justify-center ${checkoutStep >= 2 ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-gray-700'

                              }`}

                          >

                            {checkoutStep === 2 ? (

                              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>

                            ) : checkoutStep === 3 ? (

                              <Check className="w-5 h-5 text-white" />

                            ) : (

                              <span className="text-white font-bold">1</span>

                            )}

                          </motion.div>

                          <div>

                            <span className="font-bold">

                              {checkoutStep === 2 ? 'Processing payment...' : 'Payment successful!'}

                            </span>

                            <p className="text-sm text-gray-400">

                              {checkoutStep === 2 ? 'Processing your order...' : 'Your files are ready to download'}

                            </p>

                          </div>

                        </div>

                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">

                          <motion.div

                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"

                            initial={{ width: '0%' }}

                            animate={{ width: checkoutStep === 2 ? '50%' : '100%' }}

                            transition={{ duration: 0.5 }}

                          />

                        </div>

                      </GlassCard>

                    )}



                    {/* Coupon section */}

                    {checkoutStep === 1 && (

                      <div className="space-y-2">

                        <label className="block text-sm font-medium">Apply Coupon</label>

                        <div className="flex gap-2">

                          <input

                            type="text"

                            value={couponCode}

                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}

                            placeholder="Enter coupon code"

                            className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"

                            disabled={!!appliedCoupon}

                          />

                          {appliedCoupon ? (

                            <button

                              onClick={removeCoupon}

                              className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg font-medium hover:bg-red-500/30"

                            >

                              Remove

                            </button>

                          ) : (

                            <button

                              onClick={applyCoupon}

                              className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg font-medium hover:bg-green-500/30"

                            >

                              Apply

                            </button>

                          )}

                        </div>

                        {couponError && (

                          <p className="text-red-400 text-sm mt-1">{couponError}</p>

                        )}

                        {appliedCoupon && (

                          <div className="mt-2 p-2 bg-green-500/10 rounded-lg">

                            <p className="text-green-400 text-sm">

                              <span className="font-bold">{appliedCoupon.code}</span> applied!

                              {getCurrencySymbol(currency)}{couponDiscount.toFixed(2)} discount

                            </p>

                          </div>

                        )}

                      </div>

                    )}



                    {/* Totals */}

                    {checkoutStep === 1 && (

                      <div className="space-y-2">

                        <div className="flex justify-between text-gray-300">

                          <span>Subtotal:</span>

                          <span>{getCurrencySymbol(currency)}{cartTotal.toFixed(2)}</span>

                        </div>

                        {couponDiscount > 0 && (

                          <div className="flex justify-between text-green-600 mb-2">

                            <span>Discount</span>

                            <span>-{getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}</span>

                          </div>

                        )}

                        <div className="flex justify-between font-bold text-white border-t border-white/10 pt-4">

                          <span>Total</span>

                          <div className="text-2xl">{getCurrencySymbol(currency)}{finalTotal.toFixed(2)}</div>

                        </div>

                      </div>

                    )}



                    {/* Payment Method Selection */}

                    {checkoutStep === 1 && (

                      <div className="space-y-3 pt-3 pb-3">

                        <p className="text-sm font-medium text-gray-400">Select Payment Method</p>

                        <div className="grid grid-cols-2 gap-3">
                          {/* Razorpay (UPI/Cards) */}
                          {store?.settings?.paymentSettings?.enableUpi !== false && (
                            <button
                              onClick={() => setPaymentMethod('razorpay')}
                              className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${paymentMethod === 'razorpay'
                                ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                }`}
                            >
                              <CreditCard className="w-5 h-5" />
                              <span className="text-xs font-medium">Razorpay</span>
                            </button>
                          )}

                          {/* VIP Card */}
                          {store?.settings?.paymentSettings?.enableVip !== false && (
                            <button
                              onClick={() => setPaymentMethod('vip-card')}
                              className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${paymentMethod === 'vip-card'
                                ? 'bg-pink-500/20 border-pink-500 text-pink-300'
                                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                }`}
                            >
                              <CreditCard className="w-5 h-5" />
                              <span className="text-xs font-medium">VIP Card</span>
                            </button>
                          )}

                          {/* Crypto */}
                          {store?.settings?.paymentSettings?.enableCrypto && (
                            <button
                              onClick={() => setPaymentMethod('crypto')}
                              className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${paymentMethod === 'crypto'
                                ? 'bg-orange-500/20 border-orange-500 text-orange-300'
                                : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                                }`}
                            >
                              <Bitcoin className="w-5 h-5" />
                              <span className="text-xs font-medium">Crypto</span>
                            </button>
                          )}
                        </div>

                        {paymentMethod === 'crypto' && (

                          <div className="mt-3">

                            <select

                              value={selectedCrypto}

                              onChange={(e) => setSelectedCrypto(e.target.value)}

                              className="w-full p-2 bg-gray-800 border border-white/10 rounded-lg text-white text-sm"

                            >

                              <option value="btc">Bitcoin (BTC)</option>

                              <option value="eth">Ethereum (ETH)</option>

                              <option value="usdttrc20">Tether (USDT TRC20)</option>

                              <option value="ltc">Litecoin (LTC)</option>

                            </select>

                          </div>

                        )}

                      </div>

                    )}



                    {/* Checkout button */}

                    <div className="mt-4">

                      {checkoutStep === 1 ? (

                        <GlowButton

                          onClick={handleCheckout}

                          gradient={paymentMethod === 'crypto' ? "from-orange-500 to-yellow-500" : (paymentMethod === 'vip-card' ? "from-pink-500 to-rose-500" : "from-cyan-500 to-blue-500")}

                          className="w-full py-4 relative overflow-hidden group"

                        >

                          <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                          <div className="relative z-10 flex items-center justify-center gap-3">

                            {paymentMethod === 'crypto' ? <Bitcoin className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}

                            <span>

                              {paymentMethod === 'crypto' ? `Pay with ${selectedCrypto.toUpperCase()}` : (paymentMethod === 'vip-card' ? 'Pay with VIP Card' : 'Pay with Razorpay')}

                            </span>

                            <ArrowRight className="w-4 h-4" />

                          </div>

                        </GlowButton>

                      ) : checkoutStep === 4 && vipOrderData ? (

                        <div className="p-4 bg-gray-800/50 rounded-xl border border-white/10">

                          <h4 className="font-bold text-white mb-4">Pay with VIP Card</h4>

                          <VIPCardPayment

                            amount={vipOrderData.amount}

                            currency={vipOrderData.currency}

                            storeId={vipOrderData.storeId}

                            orderId={vipOrderData.orderId}

                            onSuccess={async () => {

                              toast.success('ðŸŽ‰ Payment successful! Delivering your items...');

                              try {

                                // 1. Mark as processing success

                                setCheckoutStep(3);



                                // 2. Clear cart locally (state only)

                                setCart([]);



                                // 3. Fetch items (this shows the DeliveryModal)

                                await fetchDeliveryDetails(vipOrderData.orderId);



                                // 4. Close cart and reset step after a short delay

                                setTimeout(() => {

                                  setCartOpen(false);

                                  setCheckoutStep(1);

                                  setShowDownloads(true);

                                }, 2000);

                              } catch (err) {

                                console.error('Error post-payment:', err);

                                toast.error('Payment succeeded but we had trouble retrieving your order. Please check your dashboard.');

                                window.location.href = `/order/${vipOrderData.orderId}/delivery`;

                              }

                            }}

                            onError={(msg) => toast.error(msg)}

                          />

                        </div>

                      ) : checkoutStep === 2 ? (

                        <button

                          disabled

                          className="w-full py-4 bg-cyan-600/50 text-cyan-300 rounded-xl font-bold cursor-not-allowed flex items-center justify-center gap-3"

                        >

                          <motion.div

                            animate={{ rotate: 360 }}

                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}

                            className="w-5 h-5 border-2 border-cyan-300 border-t-transparent rounded-full"

                          />

                          Opening Payment Gateway...

                        </button>

                      ) : (

                        <button

                          disabled

                          className="w-full py-4 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-xl font-bold cursor-not-allowed flex items-center justify-center gap-3"

                        >

                          <Check className="w-5 h-5" />

                          Payment Successful!

                        </button>

                      )}

                    </div>

                  </div>


                )}

              </div>

            </motion.div>

          </>

        )}

      </AnimatePresence>}



      {/* Orders Modal */}

      <OrdersModal

        isOpen={showDownloads}

        onClose={() => setShowDownloads(false)}

        purchasedItems={purchasedItems}

        onBrowseProducts={() => {

          setShowDownloads(false);

          window.scrollTo({ top: 0, behavior: 'smooth' });

        }}

        onRefresh={() => {/* Refresh logic if needed */ }}

      />



      {/* Delivery Details Modal */}

      {

        deliveryData.show && (

          <DeliveryModal

            isOpen={deliveryData.show}

            onClose={() => setDeliveryData({ show: false, details: [], orderId: '' })}

            deliveryDetails={deliveryData.details}

            orderId={deliveryData.orderId}

          />

        )

      }



      {/* Floating Action Button */}

      {isDigital && (
        <motion.button

          whileHover={{ scale: 1.1 }}

          whileTap={{ scale: 0.9 }}

          onClick={() => setCartOpen(true)}

          className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-500 text-white rounded-2xl shadow-2xl shadow-cyan-500/30 z-40 flex items-center justify-center"

        >

          <ShoppingCart className="w-6 h-6" />

          {cart.length > 0 && (

            <span className="absolute -top-2 -right-2 w-6 h-6 bg-white text-cyan-600 text-xs rounded-full flex items-center justify-center font-bold">

              {cart.length}

            </span>

          )}

        </motion.button>
      )}



      {/* Product Details Modal */}

      <AnimatePresence>

        {selectedProduct && (

          <>

            {/* Enhanced Backdrop */}

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setSelectedProduct(null)}

              className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-lg"

            >

              {/* Subtle gradient overlay */}

              <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/20 via-transparent to-orange-900/10" />

            </motion.div>



            {/* Main Modal - Mobile First Design */}

            <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center p-0 sm:p-4 pointer-events-none">

              <motion.div

                initial={{ opacity: 0, y: 100, scale: 0.95 }}

                animate={{ opacity: 1, y: 0, scale: 1 }}

                exit={{ opacity: 0, y: 100, scale: 0.95 }}

                transition={{

                  type: "spring",

                  damping: 25,

                  stiffness: 300,

                  mass: 0.8

                }}

                className="relative w-full max-w-2xl sm:max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-hidden pointer-events-auto rounded-t-3xl sm:rounded-3xl shadow-2xl"

              >

                {/* Container with proper scrolling */}

                <div className="flex flex-col h-full bg-white">

                  {/* Header - Mobile Only */}

                  <div className="sm:hidden sticky top-0 z-20 bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">

                    <button

                      onClick={() => setSelectedProduct(null)}

                      className="p-2 rounded-full bg-gray-100"

                    >

                      <ChevronDown className="w-5 h-5 text-gray-600" />

                    </button>

                    <span className="text-sm font-semibold text-gray-700">Product Details</span>

                    <button

                      onClick={() => setSelectedProduct(null)}

                      className="p-2 rounded-full bg-gray-100"

                    >

                      <X className="w-5 h-5 text-gray-600" />

                    </button>

                  </div>



                  {/* Scrollable Content */}

                  <div className="flex-1 overflow-y-auto">

                    {/* Image Gallery - Full width on mobile */}

                    <div className="relative aspect-square w-full sm:aspect-[4/3] bg-gray-100">

                      {/* Main Image */}

                      <img

                        src={getProductImages(selectedProduct.images)[0]}

                        alt={selectedProduct.name}

                        className="w-full h-full object-cover"

                      />



                      {/* Sale Badge */}

                      {selectedProduct.onSale && (

                        <div className="absolute top-4 left-4 z-10">

                          <div className="px-3 py-1.5 bg-gradient-to-r from-red-500 to-orange-500 text-white text-sm font-bold rounded-full shadow-lg flex items-center gap-1">

                            <Zap className="w-3 h-3" />

                            SALE

                          </div>

                        </div>

                      )}



                      {/* Image Navigation Dots */}

                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">

                        {[1, 2, 3].map((_, i) => (

                          <div

                            key={i}

                            className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-white' : 'bg-white/50'}`}

                          />

                        ))}

                      </div>

                    </div>



                    {/* Content Section */}

                    <div className="px-4 sm:px-8 py-6">

                      {/* Category & Rating */}

                      <div className="flex items-center justify-between mb-3">

                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">

                          <Tag className="w-3 h-3" />

                          {selectedProduct.category || "Product"}

                        </span>

                        <div className="flex items-center gap-1">

                          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />

                          <span className="text-sm font-medium text-gray-700">

                            {selectedProduct.rating?.toFixed(1)} ({selectedProduct.reviews || 0})

                          </span>

                        </div>

                      </div>



                      {/* Product Name */}

                      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">

                        {selectedProduct.name}

                      </h2>



                      {/* Price Section */}

                      <div className="flex items-center gap-3 mb-6">

                        <div className="flex items-baseline gap-2">

                          <span className="text-3xl font-bold text-gray-900">

                            {selectedProduct.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                            {selectedProduct.currencyPreference === 'USD'

                              ? (selectedProduct.priceUSD || selectedProduct.price || 0).toFixed(2)

                              : (selectedProduct.price || selectedProduct.priceUSD || 0).toFixed(2)}

                          </span>

                          {(selectedProduct.comparePrice > selectedProduct.price || selectedProduct.comparePriceUSD > selectedProduct.priceUSD) && (

                            <>

                              <span className="text-lg text-gray-400 line-through">

                                {selectedProduct.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                {selectedProduct.currencyPreference === 'USD'

                                  ? (selectedProduct.comparePriceUSD || selectedProduct.comparePrice || 0).toFixed(2)

                                  : (selectedProduct.comparePrice || selectedProduct.comparePriceUSD || 0).toFixed(2)}

                              </span>

                              <span className="px-2 py-0.5 bg-red-100 text-red-600 text-sm font-bold rounded">

                                Save {Math.round(((selectedProduct.comparePrice - selectedProduct.price) / selectedProduct.comparePrice) * 100)}%

                              </span>

                            </>

                          )}

                        </div>

                      </div>



                      {/* Quick Features */}

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">

                        {[

                          { icon: Truck, label: "Free Shipping" },

                          { icon: Shield, label: "Secure" },

                          { icon: RefreshCw, label: "30-Day Returns" },

                          { icon: Clock, label: "24/7 Support" }

                        ].map((feature, index) => (

                          <div key={index} className="flex flex-col items-center text-center p-3 bg-gray-50 rounded-xl">

                            <feature.icon className="w-5 h-5 text-gray-600 mb-2" />

                            <span className="text-xs text-gray-700 font-medium">{feature.label}</span>

                          </div>

                        ))}

                      </div>



                      {/* Description */}

                      <div className="mb-8">

                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>

                        <div className="text-gray-600 space-y-3">

                          <p>

                            {selectedProduct.shortDescription || "No description available."}

                          </p>

                          <div className="text-sm text-gray-500">

                            {selectedProduct.description ? (

                              <div dangerouslySetInnerHTML={{ __html: selectedProduct.description }} />

                            ) : (

                              <p>This premium product offers excellent quality and value.</p>

                            )}

                          </div>

                        </div>

                      </div>



                      {/* Specifications */}

                      <div className="mb-8">

                        <h3 className="text-lg font-semibold text-gray-900 mb-3">Specifications</h3>

                        <div className="space-y-2">

                          {[

                            { label: "Material", value: "Premium Quality" },

                            { label: "Weight", value: "1.2 kg" },

                            { label: "Dimensions", value: "10 x 15 x 5 cm" },

                            { label: "Warranty", value: "2 Years" }

                          ].map((spec, index) => (

                            <div key={index} className="flex justify-between py-2 border-b border-gray-100">

                              <span className="text-gray-500">{spec.label}</span>

                              <span className="text-gray-800 font-medium">{spec.value}</span>

                            </div>

                          ))}

                        </div>

                      </div>

                    </div>

                  </div>



                  {/* Sticky Bottom Action Bar */}

                  <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 sm:p-6 shadow-lg">

                    <div className="flex flex-col sm:flex-row gap-3">

                      {/* Quantity Selector - Mobile Only */}

                      <div className="sm:hidden mb-3">

                        <div className="flex items-center justify-between bg-gray-100 rounded-xl p-2">

                          <button className="p-2">

                            <Minus className="w-5 h-5 text-gray-600" />

                          </button>

                          <span className="font-semibold">1</span>

                          <button className="p-2">

                            <Plus className="w-5 h-5 text-gray-600" />

                          </button>

                        </div>

                      </div>



                      {/* Add to Cart */}

                      <button

                        onClick={() => addToCart(selectedProduct)}

                        className="flex-1 py-3.5 px-4 bg-white border-2 border-gray-900 text-gray-900 rounded-xl font-bold hover:bg-gray-900 hover:text-white transition-all duration-300 flex items-center justify-center gap-2"

                      >

                        <ShoppingBag className="w-5 h-5" />

                        Add to Cart

                      </button>



                      {/* Buy Now - Primary Action */}

                      <button

                        onClick={() => {

                          addToCart(selectedProduct);

                          setCartOpen(true);

                          setSelectedProduct(null);

                        }}

                        className="flex-1 py-3.5 px-4 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl font-bold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden group"

                      >

                        {/* Animated gradient overlay */}

                        <div className="absolute inset-0 bg-gradient-to-r from-gray-800 via-gray-900 to-black opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                        <span className="relative z-10 flex items-center gap-2">

                          <CreditCard className="w-5 h-5" />

                          Buy Now

                        </span>

                      </button>

                    </div>



                    {/* Trust Badges */}

                    <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-gray-100">

                      <div className="flex items-center gap-2">

                        <Lock className="w-4 h-4 text-green-600" />

                        <span className="text-xs text-gray-500">Secure Payment</span>

                      </div>

                      <div className="flex items-center gap-2">

                        <Shield className="w-4 h-4 text-blue-600" />

                        <span className="text-xs text-gray-500">1-Year Warranty</span>

                      </div>

                    </div>

                  </div>

                </div>

              </motion.div>

            </div>

          </>

        )}

      </AnimatePresence>



      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={handleLoginSuccess}
        theme="dark"
        storeSlug={store?.storeSlug || storeSlug}
      />

    </div >

  );

};



export default ElegantTheme;
