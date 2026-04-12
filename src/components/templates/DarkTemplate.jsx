import React, { useState, useEffect, useRef } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import { toast } from 'react-hot-toast';

import DeliveryModal from '../DeliveryModal';

import AuthModal from '../AuthModal';

import { getImageUrl, getProductImages } from '../../utils/imageHelpers';

import apiService from '../../services/api';

import VIPCardPayment from '../checkout/VIPCardPayment';
import OrdersModal from '../OrdersModal';
import BuilderSection from '../builder/BuilderSection';

import { buildOrdersUrl } from '../../utils/orderWindowUtils';
import OrdersNavbarItem from '../store/OrdersNavbarItem';
import CartNavbarItem from '../store/CartNavbarItem';
import { useEcommerceSettings } from '../../hooks/useEcommerceSettings';
import OrderActionButtons from '../store/OrderActionButtons';
import MaintenancePage from '../../pages/MaintenancePage';

// Premium Icons

import {

  Search, ShoppingCart, Heart, Star, Filter,

  Menu, X, ChevronRight, ChevronLeft, ChevronDown, Download, Eye,

  User, LogOut, Plus, Minus, Trash2, CreditCard,

  Shield, Clock, Users, Zap, Sparkles, Award,

  TrendingUp, ArrowRight, ArrowLeft, Check, Play,

  Volume2, Share2, Bookmark, Copy, Maximize, Minimize,

  Settings, Gift, Tag, Bell, MessageCircle, Grid, List,

  Camera, Music, Palette, Cpu, Smartphone, Headphones,

  Gamepad, Battery, FileText, Database, Server, Terminal,

  Cloud, Wifi, Target, PieChart, LineChart, Activity,

  Crown, MoreVertical, Upload, Image, Type,

  Mail, Phone, Instagram, Facebook, Twitter, Linkedin,

  Youtube, Figma, Slack, Discord, Chrome, Apple,

  Windows, Linux, Android, Bitcoin, Wallet,

  Lock, Unlock, ShoppingBag, Package, Truck, Box,

  ExternalLink, HelpCircle, ShieldAlert, RefreshCw, Layout
} from 'lucide-react';



// Particle Background Component

const FloatingParticles = () => (

  <div className="absolute inset-0 pointer-events-none overflow-hidden">

    {[...Array(50)].map((_, i) => (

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



// Neon Glow Component

const NeonGlow = ({ className = "" }) => (

  <div className={`absolute inset-0 ${className}`}>

    <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl"></div>

    <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl"></div>

    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-purple-600/5 via-pink-600/5 to-blue-600/5 rounded-full blur-3xl"></div>

  </div>

);



// Product Card Skeleton

const ProductSkeleton = () => (

  <div className="relative group">

    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-gray-800 p-6">

      <div className="h-48 bg-gradient-to-br from-gray-800 to-gray-700 rounded-xl mb-4 animate-pulse"></div>

      <div className="h-4 bg-gray-800 rounded w-3/4 mb-2"></div>

      <div className="h-3 bg-gray-800 rounded w-1/2 mb-4"></div>

      <div className="flex justify-between">

        <div className="h-8 bg-gray-800 rounded w-20"></div>

        <div className="h-10 bg-gray-800 rounded w-24"></div>

      </div>

    </div>

  </div>

);



const DarkTheme = ({

  storeLogo,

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

  viewMode,
  setViewMode,
  isBuilder = false,
  overrides = {},
  globalStyles = {},
  user: initialUser,
  storeSlug,
  ...props
}) => {
  // State Management

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');

  const cart = propCart || [];

  const setCart = propSetCart || (() => {});

  const [cartOpen, setCartOpen] = useState(propCartOpen || false);

  const [products, setProducts] = useState([]);

  const [categories, setCategories] = useState([]);

  const [store, setStore] = useState({});
  const isDigital = store?.storeType === 'digital';

  const [filteredProducts, setFilteredProducts] = useState([]);

  const [isLoading, setIsLoading] = useState(true);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);

  const [user, setUser] = useState(initialUser || props.user || null);

  const [sortBy, setSortBy] = useState('featured');

  const [checkoutStep, setCheckoutStep] = useState(1);



  const [vipOrderData, setVipOrderData] = useState(null);

  const [purchasedItems, setPurchasedItems] = useState([]);

  const [showDownloads, setShowDownloads] = useState(false);

  const [priceRange, setPriceRange] = useState([0, 10000]); // Increased range for INR



  const getSectionData = (id, type, defaultSettings = {}) => {
    const sectionOverride = overrides?.[id] || {};
    return {
      settings: { ...defaultSettings, ...(sectionOverride.settings || {}) },
      isVisible: sectionOverride.isVisible !== false
    };
  };

  // Helper for currency symbol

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

  const [isScrolled, setIsScrolled] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // New states from BoldTemplate

  const [refreshingProducts, setRefreshingProducts] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [pagination, setPagination] = useState({ currentPage: 1, itemsPerPage: 12 });

  const [couponCode, setCouponCode] = useState('');

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [couponError, setCouponError] = useState('');

  const [couponDiscount, setCouponDiscount] = useState(0);

  const [cartTotal, setCartTotal] = useState(0);

  const [finalTotal, setFinalTotal] = useState(0);



  const [deliveryData, setDeliveryData] = useState({

    show: false,

    details: [],

    orderId: ''

  });

  const [showCryptoPayment, setShowCryptoPayment] = useState(false);

  const [selectedCrypto, setSelectedCrypto] = useState('btc');

  const [cryptoInvoiceUrl, setCryptoInvoiceUrl] = useState('');

  const [cryptoPaymentDetails, setCryptoPaymentDetails] = useState(null);

  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const [activeHeroSlide, setActiveHeroSlide] = useState(0);

  const [showPreview, setShowPreview] = useState(false);

  const [previewProduct, setPreviewProduct] = useState(null);

  const [saleEndTime, setSaleEndTime] = useState(Date.now() + 3 * 24 * 60 * 60 * 1000);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [showContactModal, setShowContactModal] = useState(false);



  // Refs

  const searchInputRef = useRef(null);

  const headerRef = useRef(null);



  // Scroll to section function

  const scrollToSection = (section) => {

    const sectionMap = {

      'Home': 'home',

      'Products': 'products',

      'Premium': 'premium',

      'Collections': 'collections',

      'Creators': 'creators',

      'Support': 'support',

      'Downloads': null // Downloads is handled separately

    };



    const sectionId = sectionMap[section];

    if (sectionId) {

      const element = document.getElementById(sectionId);

      if (element) {

        element.scrollIntoView({ behavior: 'smooth', block: 'start' });

      }

    }

  };



  // Mock Data

  const heroSlides = [

    {

      title: "Digital Assets",

      subtitle: "Premium Collection",

      description: "Curated digital assets for the modern creator",

      image: "https://images.unsplash.com/photo-1558655146-364adaf1fcc9?w=1600&h=900&fit=crop&q=80",

      color: "from-purple-600 via-pink-600 to-blue-600"

    },

    {

      title: "UI Kits",

      subtitle: "Design Systems",

      description: "Complete design systems for professional projects",

      image: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=1600&h=900&fit=crop&q=80",

      color: "from-blue-600 via-cyan-600 to-purple-600"

    },

    {

      title: "3D Assets",

      subtitle: "Premium Models",

      description: "High-quality 3D models and animations",

      image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1600&h=900&fit=crop&q=80",

      color: "from-pink-600 via-rose-600 to-orange-600"

    }

  ];



  const categoriesData = [

    { name: 'All', icon: <Sparkles className="w-5 h-5" />, count: 156, color: 'from-purple-500 to-pink-500' },

    { name: 'UI Kits', icon: <Figma className="w-5 h-5" />, count: 42, color: 'from-blue-500 to-cyan-500' },

    { name: '3D Models', icon: <Box className="w-5 h-5" />, count: 28, color: 'from-green-500 to-emerald-500' },

    { name: 'Fonts', icon: <Type className="w-5 h-5" />, count: 56, color: 'from-yellow-500 to-amber-500' },

    { name: 'Templates', icon: <FileText className="w-5 h-5" />, count: 89, color: 'from-red-500 to-orange-500' },

    { name: 'Plugins', icon: <Cpu className="w-5 h-5" />, count: 34, color: 'from-indigo-500 to-purple-500' },

    { name: 'Audio', icon: <Music className="w-5 h-5" />, count: 47, color: 'from-pink-500 to-rose-500' },

    { name: 'Stock', icon: <Camera className="w-5 h-5" />, count: 127, color: 'from-teal-500 to-green-500' }

  ];



  // Razorpay script loader (from BoldTemplate)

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



  // Payment verification (Updated)

  const verifyRazorpayPayment = async (paymentData, orderId) => {

    try {

      const token = localStorage.getItem('token');

      const response = await apiService.post('/api/payments/razorpay/verify', { ...paymentData });

      const result = response.data;



      if (result.success) {

        setCheckoutStep(3);

        toast.success('Payment successful! Order confirmed.');



        // Try to assign inventory

        try {

          await apiService.post(`/api/orders/${orderId}/assign-inventory`, {

            storeId: store._id,

            products: cart.map(item => ({ productId: item._id, quantity: item.quantity }))

          });

        } catch (e) {

          console.error('Inventory assignment error:', e);

        }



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



  // Fetch delivery details (from BoldTemplate)

  const fetchDeliveryDetails = async (orderId) => {

    try {



      const token = localStorage.getItem('token');



      toast.loading('Retrieving your delivery...');



      const response = await apiService.get(`/api/orders/${orderId}/deliver`);

      if (response.status === 200) {

        const result = response.data;



        if (result.success && result.deliveryDetails && result.deliveryDetails.length > 0) {

          setDeliveryData({

            show: true,

            details: result.deliveryDetails,

            orderId: orderId

          });



          result.deliveryDetails.forEach(detail => {

            setPurchasedItems(prev => [...prev, {

              _id: detail.productId,

              name: detail.productName,

              purchaseDate: new Date(),

              credentials: detail.credentials,

              deliveredAt: detail.deliveredAt

            }]);

          });

        } else {

          toast.error(result.error || 'Delivery not ready yet');

        }

      } else {

        const error = response.data;

        toast.error(error.error || 'Failed to fetch delivery');

      }

    } catch (error) {

      console.error('âŒ Network error:', error);

      toast.error('Unable to fetch delivery. Please try again.');

    }

  };



  // Apply coupon (from BoldTemplate)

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



      setProducts(prev => prev.map(updateProduct));

      setFilteredProducts(prev => prev.map(updateProduct));



      await apiService.post(`/api/products/${productId}/like`);

      toast.success('Thanks for the love! â¤ï¸');

    } catch (error) {

      console.error('Like error', error);

      toast.error('Failed to like product');

    }

  };







  // Crypto Payment Handlers

  const handleCryptoPayment = async () => {

    try {

      setCheckoutStep(2);



      const storeId = store._id || store.id || props.storeId;

      const orderItems = cart.map(item => ({

        productId: item._id,

        quantity: item.quantity,

        price: item.currencyPreference === 'USD' ? (item.priceUSD || 0) : (item.price || 0)

      }));



      const orderData = {

        storeId,

        items: orderItems,

        total: finalTotal,

        paymentMethod: 'crypto',

        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR'),

        customer: {

          name: user?.name || user?.username || 'Guest',

          email: user?.email || 'guest@example.com'

        }

      };



      const orderResponse = await apiService.post('/api/orders/create', orderData);

      const orderResult = orderResponse.data;



      if (!orderResult.success) throw new Error(orderResult.message || 'Order creation failed');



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

      console.error('Crypto error:', error);

      toast.error('Failed to start crypto payment');

      setCheckoutStep(1);

    }

  };



  // createCryptoInvoice and checkCryptoPaymentStatus removed as we redirect to NOWPayments invoice



  // Main checkout handler (Updated)

  const handleCheckout = async () => {

    if (cart.length === 0) {

      toast.error('Cart is empty');

      return;

    }



    if (!requireAuth('proceed to checkout')) return;



    if (paymentMethod === 'crypto') {

      await handleCryptoPayment();

      return;

    }



    // Razorpay flow

    setCheckoutStep(2);



    try {

      const token = localStorage.getItem('token');

      // Prepare customer data

      const customerData = user ? {

        name: user.name,

        email: user.email,

        phone: user.phone || '',

        address: user.address || ''

      } : {

        name: 'Guest Customer',

        email: 'guest@example.com'

      };



      // Prepare order items

      const orderItems = cart.map(item => {

        const price = item.currencyPreference === 'USD' ? (item.priceUSD || 0) : (item.price || 0);

        return {

          productId: item._id,

          name: item.name,

          price: price,

          quantity: item.quantity,

          subtotal: price * item.quantity,

          image: item.images?.[0] || '',

          isDigital: true

        };

      });



      const orderData = {

        storeId: store._id || store.id || props.storeId,

        items: orderItems,

        customer: customerData,

        total: finalTotal,

        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR'),

        paymentMethod: paymentMethod,

        notes: `Order from ${store.storeName || 'Store'}`

      };



      if (appliedCoupon) {

        orderData.coupon = {

          code: appliedCoupon.code,

          discountAmount: couponDiscount,

          couponId: appliedCoupon._id

        };

      }



      const orderResponse = await apiService.post('/api/orders/create', orderData);

      const orderResult = orderResponse.data;



      if (!orderResult.success) {

        throw new Error(orderResult.error || 'Order creation failed');

      }



      if (paymentMethod === 'vip-card') {

        const orderId = orderResult.data.orderId;

        console.log('VIP Order Created:', orderId);



        setVipOrderData({

          orderId: orderId,

          amount: Math.round(finalTotal),

          storeId: store._id || store.id || props.storeId,

          currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR')

        });

        setCheckoutStep(4);

        return;

      }



      if (paymentMethod === 'crypto') {

        setCart([]);

        // Cart is cleared by clearCart() below

        setCryptoPaymentDetails(orderResult.data);

        setCheckoutStep(3);

        return;

      }



      const paymentResponse = await apiService.post('/api/payments/razorpay/create', {

        orderId: orderResult.data.orderId,

        amount: Math.round(finalTotal),

        storeId: store._id || store.id || props.storeId,

        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR')

      });



      const paymentResult = paymentResponse.data;



      if (!paymentResult.success) {

        throw new Error(paymentResult.error || 'Payment initialization failed');

      }



      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {

        throw new Error('Payment SDK failed to load');

      }



      const options = {

        key: process.env.REACT_APP_RAZORPAY_KEY_ID || paymentResult.key, // Ensure Key is available

        amount: paymentResult.order.amount,

        currency: paymentResult.order.currency,

        name: store.storeName,

        description: `Order ${orderResult.data.orderId}`,

        order_id: paymentResult.order.id,

        handler: function (response) {

          verifyRazorpayPayment(response, orderResult.data.orderId);

        },

        prefill: {

          name: customerData.name,

          email: customerData.email,

          contact: customerData.phone

        },

        theme: {

          color: '#7C3AED'

        },

        modal: {

          ondismiss: function () {

            setCheckoutStep(1);

            toast.error('Payment cancelled');

          }

        }

      };



      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.open();



    } catch (error) {

      console.error('Checkout error:', error);

      toast.error(error.message || 'Checkout failed');

      setCheckoutStep(1);
    }
  };
  // Auth functions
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

  const requireAuth = (actionName) => {
    if (!isAuthenticated) {
      toast.error(`Please sign in to ${actionName}`);
      setShowAuthModal(true);
      return false;
    }
    return true;
  };

  // Cart functions - delegate to CartContext via props

  const addToCart = (product) => {
    if (!requireAuth('add items to cart')) return;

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



    toast.success(`${product.name} added to cart!`, {

      icon: '🛒',

      style: {

        background: 'linear-gradient(135deg, #7C3AED 0%, #A855F7 100%)',

        color: 'white',

        borderRadius: '12px',

        border: '1px solid rgba(255,255,255,0.1)'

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



  const clearCart = () => {

    setCart([]);

  };



  // Calculate cart total

  useEffect(() => {

    checkAuth();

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



  // Scroll detection

  useEffect(() => {

    const handleScroll = () => {

      setIsScrolled(window.scrollY > 50);

    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);

  }, []);



  // Hero slider

  useEffect(() => {

    const interval = setInterval(() => {

      setActiveHeroSlide((prev) => (prev + 1) % heroSlides.length);

    }, 5000);

    return () => clearInterval(interval);

  }, []);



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



  // Initialize data from props

  useEffect(() => {

    if (propStore) {

      setStore(propStore);



    }



    if (propProducts && propProducts.length > 0) {

      const formattedProducts = propProducts.map(product => ({

        ...product,

        images: getProductImages(product.images),

        price: product.price || 0,

        comparePrice: product.comparePrice || (product.price ? product.price * 1.5 : 0),

        category: product.category || 'General',

        rating: product.rating || 4.5,

        reviews: product.reviews || 0,

        stock: product.stock !== undefined ? product.stock : Infinity,

        isDigital: true

      }));

      setProducts(formattedProducts);

      setFilteredProducts(formattedProducts);



    } else if (propProducts) {

      setProducts([]);

      setFilteredProducts([]);

    }



    if (propCategories && propCategories.length > 0) {

      // Normalize categories (StoreFrontend passes strings, template expects objects)

      const normalized = propCategories.map(cat => {

        if (typeof cat === 'string') {

          const standard = categoriesData.find(c => c.name === cat);

          return standard || {

            name: cat,

            icon: <Layout className="w-5 h-5" />,

            count: 0,

            color: 'from-blue-500 to-indigo-500'

          };

        }

        return cat;

      });

      setCategories(normalized);

    } else {

      setCategories(categoriesData);

    }



    // Set loading false after a small delay for smooth transition

    const timer = setTimeout(() => setIsLoading(false), 500);

    return () => clearTimeout(timer);

  }, [propStore, propProducts, propCategories]);



  // Filter products

  useEffect(() => {

    let filtered = [...products];



    if (selectedCategory !== 'All') {

      filtered = filtered.filter(p => p.category === selectedCategory);

    }



    if (searchQuery) {

      filtered = filtered.filter(p =>

        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||

        (p.shortDescription && p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase())) ||

        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||

        (p.tags && p.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())))

      );

    }



    filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);



    switch (sortBy) {

      case 'price-low':

        filtered.sort((a, b) => a.price - b.price);

        break;

      case 'price-high':

        filtered.sort((a, b) => b.price - a.price);

        break;

      case 'rating':

        filtered.sort((a, b) => b.rating - a.rating);

        break;

      case 'trending':

        filtered = filtered.filter(p => p.trending);

        break;

      case 'sale':

        filtered = filtered.filter(p => p.onSale);

        break;

      case 'newest':

        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        break;

      default:

        break;

    }



    setFilteredProducts(filtered);

  }, [products, selectedCategory, searchQuery, sortBy, priceRange]);



  // Listen for refresh events

  useEffect(() => {

    const handleRefresh = () => {

      console.log('ðŸŽ¯ Refresh event received');

      // Full page refresh or re-fetch logic could go here if needed

      // But props will update automatically if StoreFrontend refreshes

    };



    window.addEventListener('product:created', handleRefresh);

    window.addEventListener('dashboard:refresh', handleRefresh);



    return () => {

      window.removeEventListener('product:created', handleRefresh);

      window.removeEventListener('dashboard:refresh', handleRefresh);

    };

  }, []);



  // User functions

  const handleLogin = () => {

    setShowAuthModal(true);

  };



  const handleAuthSuccess = (userData, token) => {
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
    setUser(userToSave);
    setShowAuthModal(false);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userToSave));
    localStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setUser(null);
    setPurchasedItems([]);
    setCart([]);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
    toast.success('Logged out successfully');
  };



  // Search functionality

  const handleSearch = (e) => {

    e.preventDefault();

    setSearchOpen(false);

    toast.success(`Searching for: ${searchQuery}`);

  };



  // Pagination

  const paginatedProducts = filteredProducts.slice(

    (pagination.currentPage - 1) * pagination.itemsPerPage,

    pagination.currentPage * pagination.itemsPerPage

  );



  const totalPages = Math.ceil(filteredProducts.length / pagination.itemsPerPage);



  // Loading state

  if (isLoading) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 flex items-center justify-center">

        <div className="text-center">

          <motion.div

            animate={{

              rotate: 360,

              scale: [1, 1.1, 1]

            }}

            transition={{

              rotate: { duration: 3, repeat: Infinity, ease: "linear" },

              scale: { duration: 2, repeat: Infinity }

            }}

            className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-purple-500/30"

          >

            <Sparkles className="w-12 h-12 text-white" />

          </motion.div>

          <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-4">

            Loading {store.storeName || 'NOIR'}

          </h3>

          <p className="text-gray-400">Crafting your premium experience...</p>

        </div>

      </div>

    );

  }



  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 text-white overflow-hidden">

      <FloatingParticles />



      {/* Glass Morphism Header */}

      <motion.header

        ref={headerRef}

        initial={{ y: -100 }}

        animate={{ y: 0 }}

        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled

          ? 'bg-gray-900/80 backdrop-blur-xl border-b border-white/5 shadow-2xl shadow-black/50'

          : 'bg-transparent'

          }`}

      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            {/* Logo */}

            <motion.div

              className="flex items-center gap-3 cursor-pointer group"

              whileHover={{ scale: 1.02 }}

            >

              <div className="relative">

                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/30 overflow-hidden">

                  {(storeLogo || propStore?.logoUrl || propStore?.logo) ? (

                    <img

                      src={getImageUrl(storeLogo || propStore?.logoUrl || propStore?.logo)}

                      alt="Store Logo"

                      className="w-full h-full object-cover"

                    />

                  ) : (

                    <Crown className="w-5 h-5" />

                  )}

                </div>

                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl blur opacity-30 group-hover:opacity-50"></div>

              </div>

              <div>

                <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">

                  {store.storeName || 'NOIR'}

                </h1>

                <p className="text-xs text-gray-400 font-medium">DIGITAL</p>

              </div>

            </motion.div>



            {/* Desktop Navigation */}

            <nav className="hidden lg:flex items-center gap-8">

              {(isDigital
                ? ['Home', 'Products', 'Premium', 'Collections', 'Creators', 'Support', 'Orders']
                : ['Home', 'Products', 'Collections', 'Support', 'Orders']
              ).map((item) => (

                <motion.button

                  key={item}

                  whileHover={{ y: -2 }}

                  onClick={(e) => {

                    e.preventDefault();

                    if (item === 'Orders') {

                      if (user) {
                        const ordersUrl = buildOrdersUrl(store?.storeSlug || storeSlug, store?.storeType || 'physical');
                        window.location.href = ordersUrl;
                      } else {
                        toast.error('Please login to view your orders');
                        setShowAuthModal(true);
                      }

                    } else {

                      scrollToSection(item);

                    }

                  }}

                  className="text-sm font-medium text-gray-400 hover:text-white relative group"

                >

                  {item}

                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all duration-300"></span>

                </motion.button>

              ))}

            </nav>



            {/* Actions */}

            <div className="flex items-center gap-3">

              {/* Search */}

              <motion.div className="relative">

                <AnimatePresence>

                  {searchOpen && (

                    <motion.div

                      initial={{ opacity: 0, width: 0 }}

                      animate={{ opacity: 1, width: 280 }}

                      exit={{ opacity: 0, width: 0 }}

                      className="absolute right-0 top-12 bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/5 overflow-hidden"

                    >

                      <div className="p-2">

                        <form onSubmit={handleSearch} className="flex items-center gap-2">

                          <Search className="w-5 h-5 text-gray-400 ml-3" />

                          <input

                            ref={searchInputRef}

                            type="text"

                            value={searchQuery}

                            onChange={(e) => setSearchQuery(e.target.value)}

                            placeholder="Search premium assets..."

                            className="flex-1 px-2 py-3 bg-transparent outline-none text-white placeholder-gray-400"

                            autoFocus

                          />

                          <button type="submit" className="px-3">

                            <ArrowRight className="w-4 h-4 text-purple-400" />

                          </button>

                        </form>

                      </div>

                    </motion.div>

                  )}

                </AnimatePresence>



                <motion.button

                  whileHover={{ scale: 1.05 }}

                  onClick={() => {

                    setSearchOpen(!searchOpen);

                    if (!searchOpen) setTimeout(() => searchInputRef.current?.focus(), 100);

                  }}

                  className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"

                >

                  <Search className="w-5 h-5 text-gray-300" />

                </motion.button>

              </motion.div>



              {/* User */}

              {user ? (

                <motion.div className="relative group" whileHover={{ scale: 1.05 }}>

                  <button className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/5 transition-all">

                    <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-xl border border-white/10" />

                  </button>

                  <div className="absolute right-0 mt-2 w-56 bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">

                    <div className="p-4 border-b border-white/5">

                      <p className="font-bold">{user.username || user.name}</p>

                      <p className="text-sm text-gray-400">{user.email}</p>

                    </div>

                    <div className="p-2">

                    {!isDigital && (
                      <CartNavbarItem
                        storeSlug={store?.storeSlug || storeSlug}
                        storeType={store?.storeType}
                        variant="dark"
                      />
                    )}
                    <OrdersNavbarItem
                      user={user}
                      storeSlug={store?.storeSlug || storeSlug}
                      storeType={store?.storeType}
                      variant="dark"
                    />

                      <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-500/10 text-red-400">

                        <LogOut className="w-4 h-4" />

                        Logout

                      </button>

                    </div>

                  </div>

                </motion.div>

              ) : (

                <motion.button

                  onClick={() => setShowAuthModal(true)}

                  whileHover={{ scale: 1.05 }}

                  whileTap={{ scale: 0.95 }}

                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all"

                >

                  Sign In

                </motion.button>

              )}



              {/* Cart - Only for Digital Stores (Drawer Flow) */}
              {isDigital && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setCartOpen(true)}
                  className="relative p-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:shadow-lg transition-all"
                >
                  <ShoppingCart className="w-5 h-5 text-white" />
                  {cart.length > 0 && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-white text-gray-900 text-xs rounded-full flex items-center justify-center font-bold border-2 border-gray-900">
                      {cart.length}
                    </span>
                  )}
                </motion.button>
              )}



              {/* Mobile Menu */}

              <button

                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}

                className="lg:hidden p-2.5 rounded-xl bg-white/5 border border-white/10"

              >

                <Menu className="w-5 h-5 text-gray-300" />

              </button>

            </div>

          </div>

        </div>

      </motion.header>



      {/* Hero Section with Banner */}
      {(() => {
        const { settings, isVisible } = getSectionData('hero', 'hero', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="hero" type="hero" isBuilder={isBuilder}>
            <div id="home" className="relative">
              <div className="relative min-h-screen overflow-hidden">
                <NeonGlow />

                {/* Banner Background */}
                <div className="absolute inset-0">
                  {settings.backgroundImage || store?.banner ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 1.1 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 1.5 }}
                      className="absolute inset-0"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-pink-900/40 to-blue-900/40"></div>
                      <img
                        src={settings.backgroundImage || getImageUrl(store.banner)}
                        alt="Store Banner"
                        className="w-full h-full object-cover opacity-30"
                      />
                    </motion.div>
                  ) : (
                    <div className="absolute inset-0">
                      {heroSlides.map((slide, index) => (
                        <motion.div
                          key={index}
                          className="absolute inset-0"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: activeHeroSlide === index ? 1 : 0 }}
                          transition={{ duration: 1.5 }}
                        >
                          <div className="absolute inset-0">
                            <div className={`absolute inset-0 bg-gradient-to-br ${slide.color} opacity-20`}></div>
                            <img
                              src={slide.image}
                              alt={slide.title}
                              className="w-full h-full object-cover opacity-20"
                            />
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Hero Content */}
                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
                  <div className="text-center max-w-4xl mx-auto">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8 }}
                    >
                      {!store?.banner && (
                        <div className="flex justify-center gap-2 mb-8">
                          {heroSlides.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setActiveHeroSlide(index)}
                              className={`w-2 h-2 rounded-full transition-all ${activeHeroSlide === index
                                ? 'w-8 bg-gradient-to-r from-purple-500 to-pink-500'
                                : 'bg-white/20 hover:bg-white/40'
                                }`}
                            />
                          ))}
                        </div>
                      )}

                      <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm rounded-full border border-white/10 mb-6">
                        <Sparkles className="w-4 h-4 text-purple-400" />
                        <span className="text-sm font-semibold text-white">PREMIUM DIGITAL</span>
                      </div>

                      <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight">
                        <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
                          {settings.title || store?.storeName?.toUpperCase() || heroSlides[activeHeroSlide]?.title || 'DIGITAL ASSETS'}
                        </span>
                      </h1>

                      <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
                        {settings.subtitle || store?.shortDescription || store?.description || heroSlides[activeHeroSlide]?.description || 'Curated digital assets for the modern creator'}
                      </p>

                      {/* CTA Buttons */}
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center"
                      >
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setSelectedCategory('All')}
                          className="group px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/30 transition-all"
                        >
                          {settings.buttonText || 'Explore Collection'}
                          <ArrowRight className="inline ml-3 w-5 h-5 group-hover:translate-x-2 transition-transform" />
                        </motion.button>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-8 py-4 bg-white/5 backdrop-blur-sm text-white rounded-2xl font-bold text-lg border border-white/10 hover:bg-white/10 transition-all"
                        >
                          <Play className="inline mr-3 w-5 h-5" />
                          Watch Showcase
                        </motion.button>
                      </motion.div>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.8 }}
                      className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6"
                    >
                      {[
                        { value: `${products.length}+`, label: 'Premium Assets', icon: <Sparkles className="w-6 h-6" /> },
                        { value: '4.9â˜…', label: 'Avg Rating', icon: <Star className="w-6 h-6" /> },
                        { value: '10K+', label: 'Creators', icon: <Users className="w-6 h-6" /> },
                        { value: 'Instant', label: 'Downloads', icon: <Download className="w-6 h-6" /> }
                      ].map((stat, index) => (
                        <motion.div
                          key={index}
                          whileHover={{ y: -5 }}
                          className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
                        >
                          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 mb-4">
                            <div className="text-purple-400">{stat.icon}</div>
                          </div>
                          <div className="text-2xl font-bold text-white mb-2">{stat.value}</div>
                          <div className="text-sm text-gray-400">{stat.label}</div>
                        </motion.div>
                      ))}
                    </motion.div>
                  </div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute bottom-8 left-1/2 -translate-x-1/2"
                >
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.div>
              </div>
            </div>
          </BuilderSection>
        );
      })()}

      {/* Sale Banner */}
      {(() => {
        const { settings, isVisible } = getSectionData('banner', 'banner', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="banner" type="banner" isBuilder={isBuilder}>
            <div className={`py-20 bg-gradient-to-r from-purple-900/30 via-pink-900/30 to-blue-900/30 backdrop-blur-sm border-y border-white/10 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                <motion.div

                  initial={{ scale: 0.9, opacity: 0 }}

                  animate={{ scale: 1, opacity: 1 }}

                  className="relative"

                >

                  <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">

                    FLASH SALE

                    <br />

                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">UP TO 60% OFF</span>

                  </h2>

                  <p className="text-xl mb-8 max-w-2xl mx-auto text-gray-300">

                    Limited time offer on premium digital assets. Instant downloads!

                  </p>



                  <div className="flex justify-center gap-4 mb-8">

                    {[

                      { label: 'DAYS', value: timeLeft.days },

                      { label: 'HOURS', value: timeLeft.hours },

                      { label: 'MINUTES', value: timeLeft.minutes },

                      { label: 'SECONDS', value: timeLeft.seconds }

                    ].map((unit, index) => (

                      <div key={index} className="text-center">

                        <div className="w-16 h-16 rounded-xl bg-white/5 backdrop-blur-sm flex items-center justify-center mb-2 border border-white/10">

                          <span className="text-2xl font-black">{unit.value.toString().padStart(2, '0')}</span>

                        </div>

                        <div className="text-sm font-medium text-gray-400">{unit.label}</div>

                      </div>

                    ))}

                  </div>



                  <button

                    onClick={() => setSortBy('sale')}

                    className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg hover:scale-105 transform transition-all shadow-2xl shadow-purple-500/30"

                  >

                    SHOP SALE ITEMS

                  </button>

                </motion.div>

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
            <div className="py-20 relative">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-4xl lg:text-5xl font-bold mb-4"
                  >
                    <span className="text-white">Browse</span>
                    <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"> Categories</span>
                  </motion.h2>
                  <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                    Handpicked collections organized for creative workflows
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                  {categories.map((category, index) => (
                    <motion.button
                      key={category.name}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -5, scale: 1.05 }}
                      onClick={() => setSelectedCategory(category.name)}
                      className={`relative p-4 rounded-2xl text-center transition-all duration-300 ${selectedCategory === category.name
                        ? 'ring-2 ring-purple-500 bg-white/5'
                        : 'hover:bg-white/5'
                        }`}
                    >
                      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${category.color} opacity-10`}></div>
                      <div className="relative z-10">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mx-auto mb-3 shadow-lg`}>
                          {category.icon}
                        </div>
                        <h3 className="font-bold text-sm text-white mb-1">{category.name}</h3>
                        <p className="text-xs text-gray-400">
                          {filteredProducts.filter(p => category.name === 'All' || p.category === category.name).length} items
                        </p>
                      </div>
                    </motion.button>
                  ))}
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
            <div className="py-20 bg-gradient-to-b from-transparent via-black/20 to-transparent">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                  <div>
                    <h2 className="text-4xl font-bold text-white mb-3">
                      <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                        {settings.title || 'Featured Products'}
                      </span>
                    </h2>
                    <p className="text-gray-400">Curated selection of premium digital assets</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex bg-white/5 rounded-xl p-1">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-400'}`}
                      >
                        <Grid className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-purple-500/20 text-purple-400' : 'text-gray-400'}`}
                      >
                        <List className="w-5 h-5" />
                      </button>
                    </div>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="featured">Featured</option>
                      <option value="trending">Trending</option>
                      <option value="newest">Newest</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                      <option value="sale">On Sale</option>
                    </select>
                  </div>
                </div>



                {/* Products Grid */}

                <div id="products">

                  {viewMode === 'grid' ? (

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                      {paginatedProducts.map((product, index) => (

                        <motion.div

                          key={product._id}

                          initial={{ opacity: 0, y: 30 }}

                          whileInView={{ opacity: 1, y: 0 }}

                          viewport={{ once: true }}

                          transition={{ delay: index * 0.1 }}

                          whileHover={{ y: -10, scale: 1.02 }}

                          className="group relative"

                        >

                          {/* Card Background Glow */}

                          <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-0 group-hover:opacity-30 transition duration-500"></div>



                          <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl overflow-hidden border border-white/10 group-hover:border-purple-500/30 transition-all duration-300">

                            {/* Product Image */}

                            <div className="relative h-56 overflow-hidden">

                              <img

                                src={product.images[0]}

                                alt={product.name}

                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"

                              />



                              {/* Overlay */}

                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">

                                <div className="absolute bottom-4 left-4 right-4">

                                  <button

                                    onClick={() => {

                                      if (!requireAuth('add items to cart')) return;

                                      addToCart(product);

                                    }}

                                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300"

                                  >

                                    Add to Cart

                                  </button>

                                </div>

                              </div>



                              {/* Badges */}

                              <div className="absolute top-4 left-4 flex gap-2">

                                {product.onSale && (

                                  <span className="px-3 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full">

                                    SALE

                                  </span>

                                )}

                                {product.featured && (

                                  <span className="px-3 py-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-xs font-bold rounded-full">

                                    FEATURED

                                  </span>

                                )}

                              </div>



                              {/* Quick Actions */}

                              <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">

                                <button

                                  onClick={(e) => handleLike(product._id, e)}

                                  className="p-2.5 bg-black/50 backdrop-blur-sm rounded-xl hover:bg-pink-500/20 transition-colors group/heart flex flex-col items-center gap-1 min-w-[34px]"

                                  title="Like this product"

                                >

                                  <Heart className={`w-4 h-4 transition-colors ${product.likes > 0 ? 'text-pink-500 fill-pink-500' : 'text-white group-hover/heart:text-pink-500'}`} />

                                  <span className="text-[10px] font-bold text-white/90">{product.likes || 0}</span>

                                </button>

                                <button

                                  onClick={() => {

                                    setSelectedProduct(product);

                                  }}

                                  className="p-2.5 bg-black/50 backdrop-blur-sm rounded-xl hover:bg-blue-500/20 transition-colors"

                                >

                                  <Eye className="w-4 h-4 text-white" />

                                </button>

                              </div>

                            </div>



                            {/* Product Info */}

                            <div className="p-6">

                              <div className="flex items-start justify-between mb-4">

                                <div>

                                  <h3 className="font-bold text-lg text-white mb-1">{product.name}</h3>

                                  <p className="text-sm text-gray-400">{product.category}</p>

                                </div>

                                <div className="flex items-center gap-1">

                                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />

                                  <span className="text-sm font-medium text-white">{(product.rating || 0).toFixed(1)}</span>

                                </div>

                              </div>



                              <p className="text-gray-300 text-sm mb-4 line-clamp-2">{product.shortDescription}</p>



                              {/* File Info */}

                              <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">

                                <span>{product.fileType}</span>

                                <span>â€¢</span>

                                <span>{product.fileSize}</span>

                                <span>â€¢</span>

                                <span>{product.likes || 1} Reviews</span>

                              </div>



                              {/* Price & Action */}

                              <div className="flex items-center justify-between">

                                <div>

                                  <div className="text-2xl font-bold text-white">

                                    {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                    {product.currencyPreference === 'USD' ? (product.priceUSD || (product.price / 82)).toFixed(2) : product.price.toFixed(2)}

                                  </div>

                                  {(product.comparePrice > product.price || product.comparePriceUSD > product.priceUSD) && (

                                    <div className="text-sm text-gray-400 line-through">

                                      {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                      {product.currencyPreference === 'USD'

                                        ? (product.comparePriceUSD || (product.comparePrice / 82) || 0).toFixed(2)

                                        : (product.comparePrice || (product.priceUSD * 82) || 0).toFixed(2)}

                                    </div>

                                  )}

                                </div>

                                <button

                                  onClick={() => {

                                    if (!requireAuth('add items to cart')) return;

                                    addToCart(product);

                                  }}

                                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all"

                                >

                                  Add to Cart

                                </button>

                              </div>

                            </div>

                          </div>

                        </motion.div>

                      ))}

                    </div>

                  ) : (

                    // List View

                    <div className="space-y-4">

                      {paginatedProducts.map((product, index) => (

                        <motion.div

                          key={product._id}

                          initial={{ opacity: 0, x: -20 }}

                          whileInView={{ opacity: 1, x: 0 }}

                          viewport={{ once: true }}

                          transition={{ delay: index * 0.1 }}

                          className="group bg-gradient-to-br from-gray-900 to-gray-800 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-purple-500/30 transition-all duration-300"

                        >

                          <div className="flex gap-6">

                            {/* Image */}

                            <div className="relative w-40 h-32 rounded-xl overflow-hidden flex-shrink-0">

                              <img

                                src={getProductImages(product.images)[0]}

                                alt={product.name}

                                className="w-full h-full object-cover"

                              />

                              <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent"></div>

                            </div>



                            {/* Info */}

                            <div className="flex-1">

                              <div className="flex items-start justify-between mb-4">

                                <div>

                                  <h3 className="font-bold text-xl text-white mb-2">{product.name}</h3>

                                  <p className="text-gray-300">{product.shortDescription}</p>

                                </div>

                                <div className="flex items-center gap-4">

                                  <div className="flex items-center gap-2 mb-4">

                                    <span className="text-xl font-bold text-white">

                                      {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                      {product.currencyPreference === 'USD'

                                        ? (product.priceUSD || product.price || 0).toFixed(2)

                                        : (product.price || product.priceUSD || 0).toFixed(2)}

                                    </span>

                                    {(product.comparePrice > product.price || product.comparePriceUSD > product.priceUSD) && (

                                      <span className="text-sm text-gray-500 line-through">

                                        {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                        {product.currencyPreference === 'USD'

                                          ? (product.comparePriceUSD || product.comparePrice || 0).toFixed(2)

                                          : (product.comparePrice || product.comparePriceUSD || 0).toFixed(2)}

                                      </span>

                                    )}

                                  </div>

                                  <button

                                    onClick={() => addToCart(product)}

                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg"

                                  >

                                    Add to Cart

                                  </button>

                                </div>

                              </div>



                              {/* Meta */}

                              <div className="flex items-center gap-6 text-sm text-gray-400">

                                <span className="flex items-center gap-2">

                                  <Star className="w-4 h-4 text-yellow-400" />

                                  {(product.rating || 0).toFixed(1)} ({product.reviews || 0} reviews)

                                </span>

                                <span>â€¢</span>

                                <span>{product.fileType}</span>

                                <span>â€¢</span>

                                <span>{product.fileSize}</span>

                                <span>â€¢</span>

                                <span>{product.downloads} downloads</span>

                              </div>

                            </div>

                          </div>

                        </motion.div>

                      ))}

                    </div>

                  )}



                  {/* Pagination */}

                  {totalPages > 1 && (

                    <div className="flex justify-center gap-2 mt-8">

                      <button

                        disabled={pagination.currentPage === 1}

                        onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}

                        className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl disabled:opacity-50 hover:bg-white/10"

                      >

                        Previous

                      </button>

                      <span className="px-4 py-2 text-gray-400">Page {pagination.currentPage} of {totalPages}</span>

                      <button

                        disabled={pagination.currentPage === totalPages}

                        onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}

                        className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl disabled:opacity-50 hover:bg-white/10"

                      >

                        Next

                      </button>

                    </div>

                  )}



                  {/* No Results */}

                  {filteredProducts.length === 0 && (

                    <div className="text-center py-20">

                      <Search className="w-24 h-24 text-gray-400 mx-auto mb-6" />

                      <h3 className="text-2xl font-bold mb-2">No products found</h3>

                      <p className="text-gray-600 mb-6">Try adjusting your search or filter criteria</p>

                      <button

                        onClick={() => {

                          setSelectedCategory('All');

                          setSearchQuery('');

                        }}

                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:opacity-90"

                      >

                        View All Products

                      </button>

                    </div>

                  )}

                </div>

              </div>

            </div>
          </BuilderSection>
        );
      })()}



      {/* Features Section */}
      {(() => {
        const { settings, isVisible } = getSectionData('trust-badges', 'features', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="trust-badges" type="features" isBuilder={isBuilder}>
            <div className={`py-20 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="grid md:grid-cols-3 gap-8">

                  {[

                    {

                      icon: <Download className="w-10 h-10" />,

                      title: 'Instant Downloads',

                      description: 'Access your files immediately after purchase',

                      details: 'Secure download links'

                    },

                    {

                      icon: <Shield className="w-10 h-10" />,

                      title: 'Secure Payments',

                      description: '100% secure payment processing',

                      details: 'SSL encrypted'

                    },

                    {

                      icon: <Clock className="w-10 h-10" />,

                      title: '24/7 Support',

                      description: 'Help whenever you need it',

                      details: 'Email & chat support'

                    }

                  ].map((feature, index) => (

                    <motion.div

                      key={index}

                      initial={{ opacity: 0, y: 20 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: index * 0.1 }}

                      whileHover={{ scale: 1.05 }}

                      className="text-center p-8 bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl transition-all border border-white/10"

                    >

                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-6">

                        <div className="text-purple-400">{feature.icon}</div>

                      </div>

                      <h3 className="text-xl font-bold mb-3 text-white">{feature.title}</h3>

                      <p className="text-gray-300 mb-2">{feature.description}</p>

                      <p className="text-sm text-gray-500">{feature.details}</p>

                    </motion.div>

                  ))}

                </div>

              </div>

            </div>
          </BuilderSection>
        );
      })()}



      {/* Newsletter */}
      {(() => {
        const { settings, isVisible } = getSectionData('newsletter', 'newsletter', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="newsletter" type="newsletter" isBuilder={isBuilder}>
            <div className={`py-20 bg-gradient-to-r from-gray-900/50 via-black/50 to-gray-900/50 border-y border-white/10 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center mx-auto mb-6">

                  <Sparkles className="w-10 h-10" />

                </div>

                <h2 className="text-4xl font-black mb-4 text-white">STAY UPDATED</h2>

                <p className="text-xl text-gray-300 mb-8">

                  Get news on new digital releases and exclusive deals.

                </p>

                <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">

                  <input

                    type="email"

                    required

                    placeholder="ENTER YOUR EMAIL"

                    className="flex-1 px-6 py-4 bg-white/5 backdrop-blur-sm border-2 border-white/10 rounded-2xl text-white placeholder-gray-300 focus:outline-none focus:border-purple-500 font-medium"

                  />

                  <button

                    type="submit"

                    className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-bold hover:opacity-90 transition-all"

                  >

                    SUBSCRIBE

                  </button>

                </form>

                <p className="text-sm text-gray-500 mt-4">We respect your privacy</p>

              </div>

            </div>
          </BuilderSection>
        );
      })()}




      {/* Footer */}
      {(() => {
        const { settings, isVisible } = getSectionData('footer', 'footer', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="footer" type="footer" isBuilder={isBuilder}>
            <footer className="py-16 border-t border-white/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
                        <Crown className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-2xl font-bold text-white">{store.storeName || 'NOIR'}</span>
                    </div>
                    <p className="text-gray-400 mb-4">
                      Premium digital products for creators and professionals.
                    </p>
                    <div className="space-y-2">
                      <p className="text-sm text-gray-400">
                        <Mail className="w-4 h-4 inline mr-2" />
                        {store.contactEmail || 'support@noirdigital.com'}
                      </p>
                      <p className="text-sm text-gray-400">
                        <Phone className="w-4 h-4 inline mr-2" />
                        {store.phone || '+1 (555) 123-4567'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold mb-4 text-lg text-white">QUICK LINKS</h4>
                    <ul className="space-y-3 text-gray-400">
                      <li><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="hover:text-white transition-colors font-medium">HOME</button></li>
                      <li><button onClick={() => setSelectedCategory('All')} className="hover:text-white transition-colors font-medium">SHOP</button></li>
                      <li><button className="hover:text-white transition-colors font-medium">NEW RELEASES</button></li>
                      <li><button onClick={() => setSortBy('sale')} className="hover:text-white transition-colors font-medium">SALE</button></li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold mb-4 text-lg text-white">SUPPORT</h4>
                    <ul className="space-y-3 text-gray-400">
                      <li><button className="hover:text-white transition-colors font-medium">CONTACT</button></li>
                      <li><button className="hover:text-white transition-colors font-medium">FAQS</button></li>
                      <li><button className="hover:text-white transition-colors font-medium">TERMS</button></li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold mb-4 text-lg text-white">CONNECT</h4>
                    <div className="flex gap-4 mb-6">
                      {store?.socialLinks?.facebook && (
                        <a
                          href={store.socialLinks.facebook}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-purple-600 transition-colors"
                        >
                          <Facebook className="w-6 h-6" />
                        </a>
                      )}
                      {store?.socialLinks?.instagram && (
                        <a
                          href={store.socialLinks.instagram}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-purple-600 transition-colors"
                        >
                          <Instagram className="w-6 h-6" />
                        </a>
                      )}
                      {store?.socialLinks?.twitter && (
                        <a
                          href={store.socialLinks.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-purple-600 transition-colors"
                        >
                          <Twitter className="w-6 h-6" />
                        </a>
                      )}
                      {store?.socialLinks?.linkedin && (
                        <a
                          href={store.socialLinks.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-purple-600 transition-colors"
                        >
                          <Linkedin className="w-6 h-6" />
                        </a>
                      )}
                    </div>
                    <p className="text-sm text-gray-400">
                      Join our digital community
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/10 mt-12 pt-8 text-center"> {/* debug 3283 */}
                  <p className="text-gray-400">Â© {new Date().getFullYear()} {store.storeName || 'Noir Digital'}. All Rights Reserved.</p>
                  <p className="text-sm text-gray-500 mt-2">Premium Digital Experience</p>
                </div>
              </div>
            </footer>
          </BuilderSection>
        );
      })()}



      {/* Mobile Menu */}

      <AnimatePresence>

        {mobileMenuOpen && (

          <motion.div

            initial={{ opacity: 0, height: 0 }}

            animate={{ opacity: 1, height: 'auto' }}

            exit={{ opacity: 0, height: 0 }}

            className="lg:hidden bg-gray-900/95 backdrop-blur-xl border-b border-white/5"

          >

            <div className="px-4 py-3 space-y-2">

              {(isDigital
                ? ['Home', 'Products', 'Premium', 'Collections', 'Creators', 'Support', 'Orders']
                : ['Home', 'Products', 'Collections', 'Support', 'Orders']
              ).map((item) => (

                <button

                  key={item}

                  onClick={() => {

                    setMobileMenuOpen(false);

                    if (item === 'Orders') {

                      if (user) {
                        const ordersUrl = buildOrdersUrl(store?.storeSlug || storeSlug, store?.storeType || 'physical');
                        window.location.href = ordersUrl;
                      } else {
                        toast.error('Please login to view your orders');
                        setShowAuthModal(true);
                      }

                    } else {

                      scrollToSection(item);

                    }

                  }}

                  className="block w-full text-left py-2 px-4 font-bold text-gray-300 hover:bg-white/5 rounded-xl"

                >

                  {item}

                </button>

              ))}

            </div>

          </motion.div>

        )}

      </AnimatePresence>



      {/* Floating Cart Button — Digital stores only */}

      {isDigital && (
        <motion.button

          initial={{ scale: 0 }}

          animate={{ scale: 1 }}

          whileHover={{ scale: 1.1 }}

          whileTap={{ scale: 0.9 }}

          onClick={() => setCartOpen(true)}

          className="fixed bottom-8 right-8 w-14 h-14 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-2xl shadow-2xl z-40 flex items-center justify-center"

        >

          <ShoppingCart className="w-6 h-6" />

          {cart.length > 0 && (

            <span className="absolute -top-2 -right-2 w-6 h-6 bg-white text-gray-900 text-xs rounded-full flex items-center justify-center font-bold">

              {cart.length}

            </span>

          )}

        </motion.button>
      )}



      {/* Cart Drawer — Digital stores only */}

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

              className="fixed top-0 right-0 h-full w-full max-w-md bg-gradient-to-b from-gray-900 to-black z-50 border-l border-white/10 shadow-2xl"

            >

              <div className="h-full flex flex-col">

                {/* Cart Header */}

                <div className="p-6 border-b border-white/10">

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-2xl font-bold text-white">Your Cart</h2>

                      <p className="text-gray-400 mt-1">

                        {cart.length} premium item{cart.length !== 1 ? 's' : ''}

                      </p>

                    </div>

                    <button

                      onClick={() => setCartOpen(false)}

                      className="p-2 hover:bg-white/5 rounded-xl transition-colors"

                    >

                      <X className="w-6 h-6 text-gray-300" />

                    </button>

                  </div>

                </div>



                {/* Cart Content */}

                <div className="flex-1 overflow-y-auto p-6">

                  {checkoutStep === 4 && vipOrderData ? (

                    <div className="space-y-6 pb-20">

                      <button

                        onClick={() => setCheckoutStep(1)}

                        className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"

                      >

                        <ArrowLeft className="w-4 h-4" /> Back to Cart

                      </button>

                      <div className="bg-gray-800/50 p-6 rounded-2xl border border-white/10">

                        <div className="flex items-center justify-between mb-6">

                          <h3 className="text-xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">

                            Pay with VIP Card

                          </h3>

                          <div className="text-right">

                            <p className="text-sm text-gray-400">Total Amount</p>

                            <p className="text-lg font-bold text-white">

                              {vipOrderData.currency === 'USD' ? '$' : getCurrencySymbol(vipOrderData.currency)}

                              {vipOrderData.amount.toFixed(2)}

                            </p>

                          </div>

                        </div>



                        <VIPCardPayment

                          amount={vipOrderData.amount}

                          currency={vipOrderData.currency}

                          storeId={vipOrderData.storeId}

                          orderId={vipOrderData.orderId}

                          onSuccess={async () => {

                            toast.success('ðŸŽ‰ Payment successful! Delivering your items...');

                            try {

                              setCheckoutStep(3);

                              setCart([]);

                              await fetchDeliveryDetails(vipOrderData.orderId);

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

                    </div>

                  ) : cart.length === 0 ? (

                    <div className="text-center py-12">

                      <ShoppingCart className="w-24 h-24 text-gray-600 mx-auto mb-6" />

                      <h3 className="text-xl font-bold text-white mb-2">Your cart is empty</h3>

                      <p className="text-gray-400 mb-6">Add premium assets to get started</p>

                      <button

                        onClick={() => setCartOpen(false)}

                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg"

                      >

                        Browse Collection

                      </button>

                    </div>

                  ) : (

                    <div className="space-y-4">

                      {cart.map((item) => (

                        <div key={item._id} className="flex gap-4 p-4 bg-white/5 rounded-xl">

                          <img

                            src={getProductImages(item.images)[0]}

                            alt={item.name}

                            className="w-20 h-20 rounded-xl object-cover"

                          />

                          <div className="flex-1">

                            <h4 className="font-bold text-white">{item.name}</h4>

                            <p className="text-sm text-gray-400">

                              {item.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                              {(item.currencyPreference === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0)).toFixed(2)} each

                            </p>

                            <div className="flex items-center justify-between mt-3">

                              <div className="flex items-center gap-2">

                                <button

                                  onClick={() => updateQuantity(item._id, item.quantity - 1)}

                                  className="w-8 h-8 flex items-center justify-center bg-white/10 rounded-lg hover:bg-white/20 transition-colors"

                                >

                                  <Minus className="w-4 h-4 text-gray-300" />

                                </button>

                                <span className="w-8 text-center font-bold text-white">{item.quantity}</span>

                                <button

                                  onClick={() => updateQuantity(item._id, item.quantity + 1)}

                                  className="w-8 h-8 flex items-center justify-center bg-white/10 rounded-lg hover:bg-white/20 transition-colors"

                                >

                                  <Plus className="w-4 h-4 text-gray-300" />

                                </button>

                              </div>

                              <div className="text-white font-bold font-mono">

                                {item.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                {((item.currencyPreference === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0)) * item.quantity).toFixed(2)}

                              </div>

                              <button

                                onClick={() => removeFromCart(item._id)}

                                className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors"

                              >

                                <Trash2 className="w-4 h-4 text-red-400" />

                              </button>

                            </div>

                          </div>

                        </div>

                      ))}

                    </div>

                  )}

                </div>



                {/* Cart Footer with Checkout */}

                {cart.length > 0 && checkoutStep !== 4 && (

                  <div className="p-6 border-t border-white/10 space-y-4">

                    <div className="space-y-2">

                      <div className="flex justify-between text-gray-400">

                        <span>Subtotal:</span>

                        <span>{getCurrencySymbol(currency)}{cartTotal.toFixed(2)}</span>

                      </div>



                      {appliedCoupon && (

                        <div className="flex justify-between text-green-400">

                          <span>

                            Coupon ({appliedCoupon.code}):

                            {appliedCoupon.discountType === 'percentage'

                              ? ` ${appliedCoupon.discountValue}% off`

                              : ` ${getCurrencySymbol(currency)}${appliedCoupon.discountValue} off`

                            }

                          </span>

                          <span>-{getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}</span>

                        </div>

                      )}



                      <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10">

                        <span className="text-white">Total:</span>

                        <span className="text-white">{getCurrencySymbol(currency)}{finalTotal.toFixed(2)}</span>

                      </div>

                    </div>



                    {/* Payment method selector */}

                    <div className="mb-4">

                      <label className="block text-sm font-medium mb-2 text-gray-300">Payment Method</label>

                      <div className="flex gap-2">

                        <button

                          onClick={() => setPaymentMethod('razorpay')}

                          className={`flex-1 py-3 rounded-xl border ${paymentMethod === 'razorpay'

                            ? 'bg-purple-500/20 border-purple-500 text-purple-400'

                            : 'border-gray-700 bg-gray-800/30'

                            }`}

                        >

                          Credit/Debit Card

                        </button>

                        <button

                          onClick={() => setPaymentMethod('crypto')}

                          className={`flex-1 py-3 rounded-xl border ${paymentMethod === 'crypto'

                            ? 'bg-orange-500/20 border-orange-500 text-orange-400'

                            : 'border-gray-700 bg-gray-800/30'

                            }`}

                        >

                          Cryptocurrency

                        </button>

                        <button

                          onClick={() => setPaymentMethod('vip-card')}

                          className={`flex-1 py-3 rounded-xl border ${paymentMethod === 'vip-card'

                            ? 'bg-pink-500/20 border-pink-500 text-pink-400'

                            : 'border-gray-700 bg-gray-800/30'

                            }`}

                        >

                          VIP Card

                        </button>

                      </div>

                    </div>



                    {/* Coupon Section */}

                    <div className="mb-4">

                      <label className="block text-sm font-medium mb-2 text-gray-300">Apply Coupon</label>

                      <div className="flex gap-2">

                        <input

                          type="text"

                          value={couponCode}

                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}

                          placeholder="Enter coupon code"

                          className="flex-1 px-3 py-2 bg-gray-800/30 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"

                          disabled={!!appliedCoupon}

                        />

                        {appliedCoupon ? (

                          <button

                            onClick={removeCoupon}

                            className="px-4 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700"

                          >

                            Remove

                          </button>

                        ) : (

                          <button

                            onClick={applyCoupon}

                            className="px-4 py-2 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700"

                          >

                            Apply

                          </button>

                        )}

                      </div>

                      {couponError && (

                        <p className="text-red-400 text-sm mt-1">{couponError}</p>

                      )}

                      {appliedCoupon && (

                        <div className="mt-2 p-2 bg-green-500/10 rounded-xl">

                          <p className="text-green-400 text-sm">

                            <span className="font-bold">{appliedCoupon.code}</span> applied!

                            {getCurrencySymbol(currency)}{couponDiscount.toFixed(2)} discount

                          </p>

                        </div>

                      )}

                    </div>



                    {/* Checkout Button */}

                    {checkoutStep === 1 ? (

                      <button

                        onClick={handleCheckout}

                        disabled={cart.length === 0}

                        className="w-full py-4 bg-gradient-to-r from-orange-500 via-purple-600 to-pink-600 text-white rounded-xl font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"

                      >

                        {paymentMethod === 'crypto' ? 'ðŸ” Pay with Crypto' :

                          paymentMethod === 'vip-card' ? 'ðŸ’³ Pay with VIP Card' :

                            'ðŸ’° Proceed to Checkout'}

                      </button>

                    ) : checkoutStep === 2 ? (

                      <div className="mt-6 p-6 bg-gray-800/50 rounded-2xl border border-white/10 text-center">

                        <motion.div

                          animate={{ rotate: 360 }}

                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}

                          className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"

                        />

                        <p className="text-gray-300 font-bold">Redirecting to Payment Gateway...</p>

                        <p className="text-gray-500 text-sm mt-2">Please do not close this window.</p>

                      </div>

                    ) : checkoutStep === 3 ? (

                      <div className="p-4 bg-green-500/20 rounded-xl mt-6 border border-green-500/30">

                        <p className="text-green-400 text-sm text-center font-bold">âœ“ Payment Successful!</p>

                      </div>

                    ) : null}

                  </div>

                )}

              </div>

            </motion.div>

          </>

        )}

      </AnimatePresence>}



      {/* Downloads Modal */}

      {/* Orders Modal */}

      <OrdersModal

        isOpen={showDownloads}

        onClose={() => setShowDownloads(false)}

        purchasedItems={purchasedItems}

        onBrowseProducts={() => {

          setShowDownloads(false);

        }}

      />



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

      {/* Crypto Payment Modal */}

      <AnimatePresence>

        {/* Old Crypto Modal Removed */}

      </AnimatePresence>



      {/* Delivery Details Modal */}

      {
        deliveryData.show && (

          <DeliveryModal

            isOpen={deliveryData.show}

            onClose={() =>

              setDeliveryData({ show: false, details: [], orderId: '' })

            }

            deliveryDetails={deliveryData.details}

            orderId={deliveryData.orderId}

          />

        )
      }



      {/* Crypto status removed */}

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={handleAuthSuccess}
        theme="dark"
        storeSlug={store?.storeSlug || storeSlug}
      />

    </div>

  );

};



export default DarkTheme;
