import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Bitcoin } from 'lucide-react';
import {

  ShoppingBag, Search, Menu, X, ChevronRight,

  Facebook, Twitter, Instagram, Mail, Phone,

  Truck, Shield, Gift, Award, Heart, Star, Eye, Filter,

  Check, Plus, Minus, Trash2, User, LogOut, Globe,

  Lock, Unlock, Zap, Clock, ArrowRight, ArrowLeft,

  CreditCard, RefreshCw, Smartphone, Shirt, Home, Book,

  TrendingUp, Download, Package, Hash, CheckCircle,

  Key, Copy, ExternalLink, FileText, AlertTriangle,

  ShoppingCart, Linkedin,

  DownloadCloud, CalendarDays, ShieldAlert, Layout
} from 'lucide-react';
import BuilderSection from '../builder/BuilderSection';

import { getImageUrl, getProductImages } from '../../utils/imageHelpers';

import apiService from '../../services/api';
import VIPCardPayment from '../checkout/VIPCardPayment';
import DeliveryModal from '../DeliveryModal';
import OrdersModal from '../OrdersModal';
import AuthModal from '../AuthModal';
import { buildOrdersUrl } from '../../utils/orderWindowUtils';
import OrdersNavbarItem from '../store/OrdersNavbarItem';
import CartNavbarItem from '../store/CartNavbarItem';

const StorefrontTemplate = ({
  store: initialStore,
  storeData,
  products: initialProducts = [],
  categories: initialCategories = [],
  storeLogo,
  cart = [],
  setCart,

  cartOpen,
  setCartOpen,
  currency,
  setCurrency,
  isBuilder = false,
  overrides = {},
  globalStyles = {},
  ...props
}) => {
  // Use storeData as fallback for store (needed for CreateStore preview)
  const store = initialStore || storeData || {};
  const isDigital = store?.storeType === 'digital';

  // Helpers
  const getCurrencySymbol = (code) => {
    switch (code) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '₹';
    }
  };

  // ========== STATE MANAGEMENT ==========

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('all');

  const [sortBy, setSortBy] = useState('featured');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);

  const [user, setUser] = useState(null);

  const [cartTotal, setCartTotal] = useState(0);

  const [checkoutStep, setCheckoutStep] = useState(1);

  const [saleEndTime] = useState(Date.now() + 3 * 24 * 60 * 60 * 1000);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  const [vipOrderData, setVipOrderData] = useState(null);

  const [selectedProduct, setSelectedProduct] = useState(null);



  // ========== COUPON STATES ==========



  const [couponCode, setCouponCode] = useState('');

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [couponDiscount, setCouponDiscount] = useState(0);

  const [finalTotal, setFinalTotal] = useState(0);

  const [couponError, setCouponError] = useState('');

  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);



  // ========== INVENTORY STATES ==========

  const [purchasedItems, setPurchasedItems] = useState([]);

  const [deliveryData, setDeliveryData] = useState({

    show: false,

    details: [],

    orderId: ''

  });

  const [showDownloads, setShowDownloads] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [showLoginModal, setShowLoginModal] = useState(false);

  const [loginForm, setLoginForm] = useState({

    username: '',

    email: '',

    password: ''

  });

  const [loginErrors, setLoginErrors] = useState({});



  // ========== UI & PRODUCT STATES ==========

  const navItems = React.useMemo(() => {

    const base = ['HOME', 'SHOP', 'CATEGORIES', 'NEW', 'SALE', 'ABOUT', 'ORDERS'];

    return base;

  }, []);



  // Scroll to section function

  const scrollToSection = (section) => {

    const sectionMap = {

      'HOME': 'home',

      'SHOP': 'shop',

      'CATEGORIES': 'categories',

      'NEW': 'shop',

      'SALE': 'shop',

      'ABOUT': 'about',

      'DOWNLOADS': null // Downloads is handled separately

    };



    const sectionId = sectionMap[section];

    if (sectionId) {

      const element = document.getElementById(sectionId);

      if (element) {

        element.scrollIntoView({ behavior: 'smooth', block: 'start' });

      }

    }

  };

  const [categoryColors] = useState({

    Fashion: 'from-pink-500 to-rose-500',

    Electronics: 'from-blue-500 to-cyan-500',

    Home: 'from-green-500 to-emerald-500',

    Books: 'from-yellow-500 to-amber-500',

    Kitchen: 'from-orange-500 to-red-500',

    Tech: 'from-purple-500 to-pink-500',

    Audio: 'from-indigo-500 to-blue-500',

    All: 'from-gray-500 to-gray-700'

  });

  const [filteredProducts, setFilteredProducts] = useState([]);

  const [products, setProducts] = useState(initialProducts);

  const [categories, setCategories] = useState(initialCategories);

  const [isProcessing, setIsProcessing] = useState(false);



  const searchInputRef = useRef(null);



  // ========== INITIALIZATION ==========

  useEffect(() => {

    // Initialize products and categories

    if (initialProducts.length > 0) {
      setProducts(initialProducts);
      setFilteredProducts(initialProducts);
    }

    // Sync and normalize categories from props
    if (initialCategories && initialCategories.length > 0) {
      const normalized = initialCategories.map(cat => {
        if (typeof cat === 'string') {
          return {
            name: cat,
            icon: <ShoppingBag className="w-5 h-5" />,
            count: initialProducts.filter(p => p.category === cat).length
          };
        }
        return cat;
      });
      setCategories(normalized);
    } else if (initialCategories.length === 0) {

      setCategories([

        { name: 'All', icon: <Package className="w-5 h-5" />, count: initialProducts.length },

        { name: 'Electronics', icon: <Smartphone className="w-5 h-5" />, count: 0 },

        { name: 'Fashion', icon: <Shirt className="w-5 h-5" />, count: 0 },

        { name: 'Home', icon: <Home className="w-5 h-5" />, count: 0 },

        { name: 'Books', icon: <Book className="w-5 h-5" />, count: 0 },

        { name: 'Tech', icon: <Zap className="w-5 h-5" />, count: 0 }

      ]);

    }



    // Load user from localStorage if available

    const savedUser = localStorage.getItem('storefront_user') || localStorage.getItem('user');
    const savedAuth = localStorage.getItem('isAuthenticated');

    if (savedUser && savedAuth === 'true') {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (e) {
        // ignore parse errors
      }
    }



    // Load purchased items from localStorage

    const savedPurchases = localStorage.getItem('storefront_purchases');

    if (savedPurchases) {

      setPurchasedItems(JSON.parse(savedPurchases));

    }



    // Cart is now managed by CartContext with store-scoped localStorage
  }, [initialProducts, initialCategories, setCart, props.isPreview]);



  // Cart persistence is now handled by CartContext with store-scoped localStorage



  // ========== COUNTDOWN TIMER ==========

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



  // ========== CART TOTAL CALCULATION ==========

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

        : Math.min(appliedCoupon.discountValue, total);



      const finalDiscount = appliedCoupon.maxDiscount

        ? Math.min(discount, appliedCoupon.maxDiscount)

        : discount;



      setCouponDiscount(Math.min(finalDiscount, total));

      setFinalTotal(Math.max(total - finalDiscount, 0));

    } else {

      setFinalTotal(total);

    }

  }, [cart, appliedCoupon]);



  // ========== COUPON FUNCTIONS ==========

  const applyCoupon = async () => {

    if (!couponCode.trim()) {

      setCouponError('Please enter a coupon code');

      return;

    }



    if (cart.length === 0) {

      setCouponError('Add items to cart first');

      return;

    }



    setIsApplyingCoupon(true);

    setCouponError('');



    try {

      const response = await apiService.post('/api/coupons/validate', {

        storeId: store?._id,

        code: couponCode.trim().toUpperCase(),

        cartTotal: cartTotal

      });



      const result = response.data;



      if (result.success) {



        setAppliedCoupon(result.data.coupon);

        setCouponDiscount(result.data.discountAmount);

        setFinalTotal(result.data.finalAmount);

        toast.success(`Coupon applied! Saved ${result.data.discountAmount.toFixed(2)}`);

      } else {

        setCouponError(result.error || 'Invalid coupon code');

        toast.error(result.error || 'Invalid coupon code');

      }

    } catch (error) {

      console.error('Coupon validation error:', error);

      setCouponError('Failed to validate coupon');

      toast.error('Failed to validate coupon');

    } finally {

      setIsApplyingCoupon(false);

    }

  };

  // In your Downloads modal useEffect

  useEffect(() => {

    if (showDownloads && user) {

      // Load purchases from localStorage initially

      const savedPurchases = localStorage.getItem('storefront_purchases');

      if (savedPurchases) {

        setPurchasedItems(JSON.parse(savedPurchases));

      }



      // Then try to fetch fresh data from backend

      const loadFreshData = async () => {

        await fetchUserDownloads();

      };

      loadFreshData();

    }

  }, [showDownloads, user]);

  const removeCoupon = () => {

    setAppliedCoupon(null);

    setCouponCode('');

    setCouponDiscount(0);

    setFinalTotal(cartTotal);

    setCouponError('');

    toast.success('Coupon removed');

  };

  // Add this function (make sure it's defined before use)

  const fetchUserDownloads = async () => {

    try {

      const token = localStorage.getItem('token') || user?.token;





      // Try to get real downloads from backend

      const response = await apiService.get('/api/orders/user/downloads');



      if (response.status === 200) {

        const result = response.data;

        if (result.success && result.data) {



          setPurchasedItems(result.data);

          toast.success('Downloads refreshed');

        }

      } else {

        // Fallback to localStorage

        const savedDownloads = localStorage.getItem('storefront_purchases');

        if (savedDownloads) {

          setPurchasedItems(JSON.parse(savedDownloads));

        }

      }

    } catch (error) {

      console.error('Error fetching downloads:', error);

      // Fallback to localStorage

      const savedDownloads = localStorage.getItem('storefront_purchases');

      if (savedDownloads) {

        setPurchasedItems(JSON.parse(savedDownloads));

      }

    }

  };

  // ========== INVENTORY DELIVERY FUNCTION ==========

  const fetchDeliveryDetails = async (orderId) => {

    try {



      const response = await apiService.get(`/api/orders/${orderId}/deliver`);

      const result = response.data;





      if (result.success && result.deliveryDetails) {

        // Process real delivery data

        processDeliveryData(result.deliveryDetails, orderId);

        return;

      }



      // Fallback - show temporary credentials

      toast.info('Inventory will be available shortly. Showing temporary credentials.');



      // Create temporary data structure like in BoldTemplate

      const mockData = cart.map(item => ({

        productId: item._id,

        productName: item.name,

        credentials: {

          username: `user_${Math.random().toString(36).substr(2, 8)}`,

          password: `pass_${Math.random().toString(36).substr(2, 10)}`,

          license_key: `LIC-${Math.random().toString(36).substr(2, 12).toUpperCase()}`,

          note: 'Real inventory credentials will be available soon'

        },

        deliveredAt: new Date().toISOString()

      }));



      processDeliveryData(mockData, orderId);

    } catch (error) {

      console.error('Delivery error:', error);

      // Show delivery modal with fallback message

      const fallbackData = cart.map(item => ({

        productId: item._id,

        productName: item.name,

        credentials: {

          note: 'Credentials will be available in your Orders section shortly. Please check back later.'

        },

        deliveredAt: new Date().toISOString()

      }));

      processDeliveryData(fallbackData, orderId);

    }

  };



  // Helper function to process delivery data

  const processDeliveryData = (deliveryDetails, orderId) => {

    const newPurchases = deliveryDetails.map(detail => ({

      _id: detail.productId || Math.random().toString(36),

      name: detail.productName || 'Digital Product',

      purchaseDate: new Date(),

      credentials: typeof detail.credentials === 'string'

        ? JSON.parse(detail.credentials)

        : detail.credentials || {},

      deliveredAt: detail.deliveredAt || new Date(),

      orderId: orderId,

      downloadUrl: detail.downloadUrl || '#'

    }));



    setPurchasedItems(prev => {

      const updated = [...prev, ...newPurchases];

      localStorage.setItem('storefront_purchases', JSON.stringify(updated));

      return updated;

    });



    setDeliveryData({

      show: true,

      details: deliveryDetails,

      orderId: orderId

    });



    setShowDownloads(true);

    toast.success('ðŸŽ‰ Your inventory credentials are ready!');

  };



  // ========== WISHLIST FUNCTIONS ==========

  const [wishlist, setWishlist] = useState([]);



  useEffect(() => {

    if (user && user.token) {

      fetchWishlist();

    }

  }, [user]);



  const fetchWishlist = async () => {

    try {

      const response = await apiService.get('/api/profile/wishlist');

      if (response.data.success) {

        setWishlist(response.data.wishlist.map(p => p._id));

      }

    } catch (error) {

      console.error('Failed to fetch wishlist:', error);

    }

  };



  const toggleWishlist = async (product) => {

    // Optimistic UI update

    const isLiked = wishlist.includes(product._id);

    let newWishlist;

    if (isLiked) {

      newWishlist = wishlist.filter(id => id !== product._id);

    } else {

      newWishlist = [...wishlist, product._id];

    }

    setWishlist(newWishlist);



    try {

      await apiService.post('/api/profile/wishlist/toggle', { productId: product._id });

      // Background re-fetch to ensure sync

      fetchWishlist();

    } catch (error) {

      console.error('Wishlist toggle error:', error);

      // Revert on error

      if (isLiked) {

        setWishlist([...wishlist, product._id]);

      } else {

        setWishlist(wishlist.filter(id => id !== product._id));

      }

      toast.error('Failed to update wishlist');

    }

  };



  const handleLike = (productId, e) => {

    e.stopPropagation();

    const product = products.find(p => p._id === productId);

    if (product) {

      toggleWishlist(product);

    }

  };

  const addToCart = (product) => {

    setCart(prev => {

      const existing = prev.find(item => item._id === product._id);

      if (existing) {

        return prev.map(item =>

          item._id === product._id

            ? { ...item, quantity: item.quantity + 1 }

            : item

        );

      }

      return [...prev, {

        ...product,

        quantity: 1,

        isDigital: product.isDigital !== false,

        hasInventory: product.hasInventory || false

      }];

    });

    toast.success(`${product.name} added to cart!`);

  };



  const removeFromCart = (productId) => {

    setCart(prev => prev.filter(item => item._id !== productId));

    toast.success('Item removed from cart');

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

  // ========== CHECKOUT FUNCTION ==========





  const handleCheckout = async () => {

    setIsProcessing(true);



    // 1. VIP Card Payment (handled by component, but safety check)

    if (paymentMethod === 'vip-card') {

      // This is handled by the VIPCardPayment component directly

      // But if we clicked the main button by mistake, redirect

      setIsProcessing(false);

      return;

    }



    setCheckoutStep(2);



    try {

      // Prepare Order Data

      const platformFeePercentage = 5;

      const platformFee = (finalTotal * platformFeePercentage) / 100;

      const storeEarnings = finalTotal - platformFee;



      const orderData = {

        storeId: store?._id || store?.id || props.storeId || localStorage.getItem('currentStoreId'),

        items: cart.map(item => ({

          productId: item._id,

          name: item.name,

          price: item.price,

          quantity: item.quantity,

          subtotal: item.price * item.quantity,

          isDigital: item.isDigital !== false,

          requiresInventory: item.hasInventory || false

        })),

        total: finalTotal,

        currency: paymentMethod === 'crypto' ? 'USD' : 'INR',

        customer: user ? {

          name: user.name,

          email: user.email

        } : {

          name: 'Guest Customer',

          email: 'guest@example.com'

        },

        coupon: appliedCoupon ? {

          code: appliedCoupon.code,

          discountAmount: couponDiscount,

          couponId: appliedCoupon._id

        } : null,

        revenueBreakdown: {

          grossAmount: finalTotal,

          platformFee: platformFee,

          storeEarnings: storeEarnings,

          netAmount: storeEarnings,

          currency: 'INR',

          platformFeePercentage: platformFeePercentage

        }

      };



      // Create Order

      const orderRes = await apiService.post('/api/orders/create', orderData);

      if (!orderRes.data.success) {

        throw new Error(orderRes.data.error || 'Order creation failed');

      }



      const orderId = orderRes.data.data.orderId || orderRes.data.data._id;



      // --- CRYPTO PAYMENT ---

      if (paymentMethod === 'crypto') {

        const npResponse = await apiService.post('/api/crypto/nowpayments/create', {

          orderId: orderId,

          pay_currency: 'btc'

        });



        if (npResponse.data.success && npResponse.data.data.invoice_url) {

          toast.success('Redirecting to NOWPayments...');

          setTimeout(() => {

            window.location.href = npResponse.data.data.invoice_url;

          }, 1000);

        } else {

          throw new Error('Failed to initialize crypto payment');

        }

        return;

      }



      // --- RAZORPAY PAYMENT ---

      if (paymentMethod === 'razorpay') {

        // Load Script

        const loadRazorpay = () => {

          return new Promise((resolve) => {

            if (window.Razorpay) return resolve(true);

            const script = document.createElement('script');

            script.src = 'https://checkout.razorpay.com/v1/checkout.js';

            script.onload = () => resolve(true);

            script.onerror = () => resolve(false);

            document.body.appendChild(script);

          });

        };



        const scriptLoaded = await loadRazorpay();

        if (!scriptLoaded) throw new Error('Razorpay SDK failed to load');



        // Create Razorpay Invoice

        const rpOrderRes = await apiService.post('/api/payments/razorpay/create', {

          orderId: orderId,

          storeId: store?._id || store?.id || props.storeId || localStorage.getItem('currentStoreId'),

          amount: finalTotal,

          currency: 'INR'

        });



        if (!rpOrderRes.data.success) throw new Error(rpOrderRes.data.error);



        const { order: rpOrder, key } = rpOrderRes.data;



        // Open Modal

        const options = {

          key: key,

          amount: rpOrder.amount,

          currency: rpOrder.currency,

          name: store.storeName,

          description: `Order #${orderId}`,

          image: store.branding?.logo ? getImageUrl(store.branding.logo) : 'http://localhost:5000/logo.png',

          order_id: rpOrder.id,

          handler: async function (response) {

            try {

              const verifyRes = await apiService.post('/api/payments/razorpay/verify', {

                razorpay_order_id: response.razorpay_order_id,

                razorpay_payment_id: response.razorpay_payment_id,

                razorpay_signature: response.razorpay_signature

              });



              if (verifyRes.data.success) {

                setCheckoutStep(3);

                toast.success('Payment successful!');

                setCart([]);

                setAppliedCoupon(null);

                setDeliveryData({ show: true, orderId: orderId, details: [] });

                fetchUserDownloads();

              } else {

                toast.error('Payment verification failed');

              }

            } catch (err) {

              console.error(err);

              toast.error('Payment verification failed');

            }

          },

          prefill: {

            name: user?.name || '',

            email: user?.email || '',

            contact: user?.phone || ''

          },

          theme: { color: '#EF4444' }

        };



        const rzp1 = new window.Razorpay(options);

        rzp1.on('payment.failed', function (response) {

          toast.error(response.error.description || 'Payment failed');

        });

        rzp1.open();

        setIsProcessing(false);

        return;

      }







      // --- PAY WITH RAZORPAY ---

      if (paymentMethod === 'razorpay') {

        const loadRazorpay = () => {

          return new Promise((resolve) => {

            const script = document.createElement('script');

            script.src = 'https://checkout.razorpay.com/v1/checkout.js';

            script.onload = () => resolve(true);

            script.onerror = () => resolve(false);

            document.body.appendChild(script);

          });

        };



        const res = await loadRazorpay();

        if (!res) {

          throw new Error('Razorpay SDK failed to load');

        }



        // Create Razorpay Order

        const rpOrderRes = await apiService.post('/api/payments/razorpay/create', {

          orderId: orderId,

          storeId: store?._id || store?.id || props.storeId || localStorage.getItem('currentStoreId'),

          amount: finalTotal,

          currency: 'INR'

        });

        if (!rpOrderRes.data.success) {

          throw new Error(rpOrderRes.data.error || 'Failed to create Razorpay order');

        }



        const { order: rpOrder, key } = rpOrderRes.data;



        const options = {

          key: key,

          amount: rpOrder.amount,

          currency: rpOrder.currency,

          name: store.storeName,

          description: `Order #${orderId}`,

          image: store.branding?.logo ? getImageUrl(store.branding.logo) : 'http://localhost:5000/logo.png',

          order_id: rpOrder.id,

          handler: async function (response) {

            try {

              // Verify Payment

              const verifyRes = await apiService.post('/api/payments/razorpay/verify', {

                razorpay_order_id: response.razorpay_order_id,

                razorpay_payment_id: response.razorpay_payment_id,

                razorpay_signature: response.razorpay_signature

              });



              if (verifyRes.data.success) {

                setCheckoutStep(3);

                toast.success('Payment successful!');

                setCart([]);

                setAppliedCoupon(null);

                setDeliveryData({

                  show: true,

                  orderId: orderId,

                  details: []

                });

                fetchUserDownloads();

              } else {

                toast.error('Payment verification failed');

              }

            } catch (err) {

              console.error('Payment verification error:', err);

              toast.error('Payment verification failed');

            }

          },

          prefill: {

            name: user?.name || '',

            email: user?.email || '',

            contact: user?.phone || ''

          },

          theme: {

            color: '#EF4444'

          }

        };



        const rzp1 = new window.Razorpay(options);

        rzp1.on('payment.failed', function (response) {

          toast.error(response.error.description || 'Payment failed');

        });

        rzp1.open();

        return;

      }



      // Should not reach here for vip-card as it is handled in component

      if (paymentMethod === 'vip-card') {

        // Handled by component

        return;

      }









    } catch (err) {

      console.error('Checkout error:', err);

      toast.error(err.message || 'Checkout failed');

      setCheckoutStep(1);

      setIsProcessing(false);

    }

  };



  // ========== USER FUNCTIONS ==========

  const handleLogin = () => {
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('storefront_user');
    localStorage.removeItem('isAuthenticated');
    toast.success('Logged out successfully');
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
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userToSave));
    localStorage.setItem('storefront_user', JSON.stringify(userToSave));
    localStorage.setItem('isAuthenticated', 'true');
  };

  // ========== PRODUCT FILTERING ==========


  useEffect(() => {

    let filtered = [...products];



    if (selectedCategory !== 'all') {

      filtered = filtered.filter(p =>

        p.category === selectedCategory ||

        p.category?.toLowerCase() === selectedCategory.toLowerCase()

      );

    }



    if (searchQuery) {

      const query = searchQuery.toLowerCase();

      filtered = filtered.filter(p =>

        p.name.toLowerCase().includes(query) ||

        (p.description && p.description.toLowerCase().includes(query)) ||

        (p.shortDescription && p.shortDescription.toLowerCase().includes(query))

      );

    }



    // Apply sorting

    switch (sortBy) {

      case 'price-low':

        filtered.sort((a, b) => a.price - b.price);

        break;

      case 'price-high':

        filtered.sort((a, b) => b.price - a.price);

        break;

      case 'rating':

        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));

        break;

      case 'sale':

        filtered = filtered.filter(p => p.onSale || p.comparePrice > p.price);

        break;

      default:

        break;

    }



    setFilteredProducts(filtered);

  }, [products, selectedCategory, searchQuery, sortBy]);



  // ========== COMPONENTS (Moved to return statement) ==========





  // ========== MAIN RENDER ==========

  // ========== DYNAMIC RENDERER ==========
  const renderBlock = (block) => {
    if (!block.isVisible) return null;

    switch (block.type) {
      case 'hero':
        return (
          <div key={block.id} className="relative min-h-[500px] bg-gradient-to-r from-red-500 via-orange-500 to-pink-500 overflow-hidden">
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
              {store?.banner || block.settings?.imageUrl ? (
                <img src={getImageUrl(block.settings?.imageUrl || store.banner)} className="w-full h-full object-cover opacity-30" />
              ) : (
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8')] bg-cover bg-center opacity-10"></div>
              )}
            </div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-white max-w-3xl mx-auto">
                <h1 className="text-5xl md:text-6xl font-black mb-6">{block.settings?.heading || store.storeName}</h1>
                <p className="text-xl font-medium mb-8">{block.settings?.subheading || store.shortDescription}</p>
                <button onClick={() => scrollToSection('SHOP')} className="px-8 py-4 bg-white text-red-600 rounded-full font-black hover:scale-105 transition-transform">{block.settings?.buttonText || 'BROWSE PRODUCTS'}</button>
              </motion.div>
            </div>
          </div>
        );

      case 'text':
        return (
          <div key={block.id} className="py-16 bg-white">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <div className="prose prose-lg mx-auto" dangerouslySetInnerHTML={{ __html: block.settings?.content || '' }} />
            </div>
          </div>
        );

      case 'products':
        return (
          <div key={block.id} id="shop" className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4">
              <h2 className="text-4xl font-black mb-10 text-center">{block.settings?.heading || 'Featured Products'}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {filteredProducts.slice(0, 8).map(product => (
                  <motion.div key={product._id} layout className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all group overflow-hidden border border-gray-100">
                    {/* Simplified Product Card for Dynamic View */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                      <img src={getImageUrl(product.images?.[0])} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      {product.stock <= 0 && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><span className="px-4 py-2 bg-red-600 text-white font-black rounded-lg">SOLD OUT</span></div>}
                    </div>
                    <div className="p-5">
                      <h3 className="font-black text-lg line-clamp-1">{product.name}</h3>
                      <div className="flex justify-between items-center mt-4">
                        <span className="text-xl font-black">{getCurrencySymbol(currency)}{(product.price || 0).toFixed(2)}</span>
                        <button onClick={() => addToCart(product)} className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700"><ShoppingCart className="w-5 h-5" /></button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'features':
        return (
          <div key={block.id} className="py-20 bg-gradient-to-r from-gray-900 to-black text-white">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <h2 className="text-4xl font-black mb-12">Why Choose Us</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Placeholder features since we don't have dynamic list in settings yet */}
                <div className="p-8 bg-gray-800 rounded-2xl"><Shield className="w-12 h-12 mx-auto mb-4 text-red-500" /><h3 className="text-xl font-bold">Secure</h3><p className="text-gray-400">100% Protected</p></div>
                <div className="p-8 bg-gray-800 rounded-2xl"><Truck className="w-12 h-12 mx-auto mb-4 text-red-500" /><h3 className="text-xl font-bold">Fast</h3><p className="text-gray-400">Instant Delivery</p></div>
                <div className="p-8 bg-gray-800 rounded-2xl"><Gift className="w-12 h-12 mx-auto mb-4 text-red-500" /><h3 className="text-xl font-bold">Quality</h3><p className="text-gray-400">Premium Products</p></div>
              </div>
            </div>
          </div>
        );

      case 'image':
        return (
          <div key={block.id} className="py-8 bg-white">
            <div className="max-w-7xl mx-auto px-4">
              <img src={getImageUrl(block.settings?.imageUrl)} alt="Banner" className="w-full h-auto rounded-2xl shadow-lg" />
            </div>
          </div>
        );

      case 'testimonial':
        return (
          <div key={block.id} className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <h2 className="text-3xl font-black mb-12">What Our Customers Say</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex gap-1 justify-center mb-4"><Star className="w-5 h-5 text-yellow-400 fill-yellow-400" /><Star className="w-5 h-5 text-yellow-400 fill-yellow-400" /><Star className="w-5 h-5 text-yellow-400 fill-yellow-400" /><Star className="w-5 h-5 text-yellow-400 fill-yellow-400" /><Star className="w-5 h-5 text-yellow-400 fill-yellow-400" /></div>
                    <p className="text-gray-600 mb-6">"Amazing service! Instant delivery and the product works perfectly. Highly recommended."</p>
                    <div className="font-bold">Verified Customer</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getSectionData = (sectionId, type, fallback) => {
    const override = overrides[sectionId];
    return {
      settings: override?.settings || fallback,
      isVisible: override?.isVisible !== false
    };
  };

  const dbGlobalStyles = store.storeDesign?.globalStyles || {};
  const globalStyle = {
    '--primary': globalStyles?.primaryColor || dbGlobalStyles.primaryColor || '#dc2626',
    '--secondary': globalStyles?.secondaryColor || dbGlobalStyles.secondaryColor || '#4f46e5',
    '--font-main': globalStyles?.fontFamily || dbGlobalStyles.fontFamily || 'Inter',
  };

  return (

    <div className="min-h-screen bg-gray-50 text-gray-900" style={globalStyle}>
      <style>{`
        :root {
          --primary-color: ${globalStyle['--primary']};
        }
        h1, h2, h3, h4, buttons { font-family: ${globalStyle['--font-main']}, sans-serif; }
        .text-red-600 { color: var(--primary-color) !important; }
        .bg-red-600 { background-color: var(--primary-color) !important; }
        .border-red-600 { border-color: var(--primary-color) !important; }
        .from-red-500 { --tw-gradient-from: var(--primary-color) !important; }
        .to-pink-500 { --tw-gradient-to: ${globalStyle['--secondary']} !important; }
      `}</style>

      {/* Header */}

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-lg border-b border-red-100 shadow-xl">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="h-20 flex items-center justify-between">

            {/* Logo */}

            <div className="flex items-center gap-3">

              <button

                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}

                className="lg:hidden p-2 hover:bg-red-50 rounded-lg transition-colors"

              >

                <Menu className="w-6 h-6 text-gray-900" />

              </button>



              <div

                className="flex items-center gap-3 cursor-pointer group"

                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}

              >

                <motion.div

                  whileHover={{ rotate: 360 }}

                  className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-2xl overflow-hidden"

                >

                  {(storeLogo || store?.logoUrl || store?.logo) ? (

                    <img

                      src={getImageUrl(storeLogo || store?.logoUrl || store?.logo)}

                      alt="Store Logo"

                      className="w-full h-full object-cover"

                    />

                  ) : (

                    <ShoppingBag className="w-7 h-7 text-white" />

                  )}

                </motion.div>

                <div>

                  <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">

                    {store?.storeName || 'ELEGANT STORE'}

                  </h1>

                  <p className="text-xs font-bold text-gray-500 tracking-wider">PREMIUM SHOPPING</p>

                </div>

              </div>

            </div>



            {/* Desktop Navigation */}

            <nav className="hidden lg:flex items-center gap-8">

              {navItems.map((item) => (

                <motion.button

                  key={item}

                  onClick={(e) => {

                    e.preventDefault();

                    if (item === 'ORDERS') {

                      if (user) {
                        if (isDigital) {
                          setShowDownloads(true);
                        } else {
                          const ordersUrl = buildOrdersUrl(store?.storeSlug || initialStore?.storeSlug, store?.storeType || 'physical');
                          window.location.href = ordersUrl;
                        }

                      } else {

                        toast.error('Please login to view orders');

                        handleLogin();

                      }

                    } else {

                      scrollToSection(item);

                    }

                  }}

                  whileHover={{ scale: 1.05 }}

                  className="text-sm font-black tracking-wider text-gray-900 hover:text-red-600 transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-1 after:w-0 after:bg-red-600 after:transition-all hover:after:w-full"

                >

                  {item}

                </motion.button>

              ))}

            </nav>



            {/* Actions */}

            <div className="flex items-center gap-4">

              {/* Search */}

              <div className="relative">

                <AnimatePresence>

                  {searchOpen && (

                    <motion.div

                      initial={{ opacity: 0, width: 0 }}

                      animate={{ opacity: 1, width: '250px' }}

                      exit={{ opacity: 0, width: 0 }}

                      className="absolute right-0 top-0"

                    >

                      <form

                        onSubmit={(e) => {

                          e.preventDefault();

                          setSearchOpen(false);

                        }}

                        className="flex"

                      >

                        <input

                          ref={searchInputRef}

                          type="text"

                          value={searchQuery}

                          onChange={(e) => setSearchQuery(e.target.value)}

                          placeholder="Search products..."

                          className="w-full px-4 py-2 border-2 border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-red-500 font-medium"

                          autoFocus

                        />

                        <button type="submit" className="px-4 bg-gray-900 text-white rounded-r-lg hover:bg-black transition-colors">

                          <Search className="w-5 h-5" />

                        </button>

                      </form>

                    </motion.div>

                  )}

                </AnimatePresence>



                <button
                  onClick={() => {
                    setSearchOpen(!searchOpen);
                    if (!searchOpen && searchInputRef.current) {
                      setTimeout(() => searchInputRef.current?.focus(), 100);
                    }
                  }}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Search className="w-5 h-5 text-gray-900" />
                </button>

                {isDigital && (
                  <button
                    onClick={() => setCartOpen(true)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors relative group"
                  >
                    <ShoppingCart className="w-6 h-6 text-gray-900 group-hover:text-red-600 transition-colors" />
                    {cart.length > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white animate-bounce">
                        {cart.length}
                      </span>
                    )}
                  </button>
                )}

              </div>



              {/* User */}

              {user ? (

                <div className="relative group">

                  <button className="flex items-center gap-2 p-2 hover:bg-red-50 rounded-lg transition-colors">

                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border-2 border-red-500" />

                  </button>

                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">

                    <div className="p-4 border-b">

                      <p className="font-bold">{user.name}</p>

                      <p className="text-sm text-gray-600">{user.email}</p>

                    </div>

                    <div className="p-2">

                      {!isDigital && (
                        <CartNavbarItem
                          storeSlug={store?.storeSlug || initialStore?.storeSlug}
                          storeType={store?.storeType}
                          variant="storefront"
                        />
                      )}
                      <OrdersNavbarItem
                        user={user}
                        storeSlug={store?.storeSlug || initialStore?.storeSlug}
                        storeType={store?.storeType}
                        variant="storefront"
                      />

                      <button
                        onClick={handleLogout}
                        className="w-full p-3 text-left hover:bg-red-50 flex items-center gap-2 text-red-600 font-medium transition-colors"
                      >
                        <LogOut className="w-4 h-4" /> Logout
                      </button>

                    </div>
                  </div>
                </div>

              ) : (

                <button

                  onClick={handleLogin}

                  className="p-2 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"

                >

                  <User className="w-5 h-5 text-gray-900" />

                  <span className="hidden sm:inline text-sm font-medium">Login</span>

                </button>

              )}



              {/* Cart */}

              <button

                onClick={() => setCartOpen(true)}

                className="relative p-2 hover:bg-red-50 rounded-lg transition-colors"

              >

                <ShoppingCart className="w-5 h-5 text-gray-900" />

                {cart.length > 0 && (

                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">

                    {cart.length}

                  </span>

                )}

              </button>

            </div>

          </div>

        </div>

      </header>



      {/* Mobile Menu */}

      <AnimatePresence>

        {mobileMenuOpen && (

          <motion.div

            initial={{ opacity: 0, height: 0 }}

            animate={{ opacity: 1, height: 'auto' }}

            exit={{ opacity: 0, height: 0 }}

            className="lg:hidden bg-white border-b border-gray-200 shadow-lg"

          >

            <div className="px-4 py-3 space-y-1">

              {navItems.map((item) => (

                <button

                  key={item}

                  onClick={() => {

                    setMobileMenuOpen(false);

                    if (item === 'ORDERS') {

                      if (user) {
                        if (isDigital) {
                          setShowDownloads(true);
                        } else {
                          const ordersUrl = buildOrdersUrl(store?.storeSlug || initialStore?.storeSlug, store?.storeType || 'physical');
                          window.location.href = ordersUrl;
                        }

                      } else {

                        toast.error('Please login to view orders');

                        handleLogin();

                      }

                    } else {

                      scrollToSection(item);

                    }

                  }}

                  className="block w-full py-3 px-4 font-black text-gray-900 hover:bg-red-50 rounded-lg text-left transition-colors"

                >

                  {item}

                </button>

              ))}

            </div>

          </motion.div>

        )}

      </AnimatePresence>



      {/* Hero Banner */}

      {store.storeDesign?.layout && store.storeDesign.layout.length > 0 ? (
        <div className="animate-fade-in w-full">
          {store.storeDesign.layout.map(renderBlock)}
        </div>
      ) : (
        <>
          {(() => {
            const { settings, isVisible } = getSectionData('hero', 'hero', {
              title: store?.storeName?.toUpperCase() || 'ELEGANT STORE',
              subtitle: store?.shortDescription || store?.description || 'Discover premium products with excellent service and secure delivery.',
              buttonText: 'BROWSE PRODUCTS'
            });
            if (!isVisible && !isBuilder) return null;
            return (
              <BuilderSection id="hero" type="hero" isBuilder={isBuilder}>
                <div id="home" className={`relative min-h-[500px] bg-gradient-to-r from-red-500 via-orange-500 to-pink-500 overflow-hidden ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                  <div className="absolute inset-0">

                    <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>

                    {store?.banner ? (

                      <img

                        src={getImageUrl(store.banner)}

                        alt="Store Banner"

                        className="w-full h-full object-cover opacity-30"

                      />

                    ) : (

                      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-10"></div>

                    )}

                  </div>



                  <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">

                    <motion.div

                      initial={{ opacity: 0, scale: 0.9 }}

                      animate={{ opacity: 1, scale: 1 }}

                      className="text-white text-center max-w-3xl mx-auto"

                    >

                      <motion.h1

                        initial={{ opacity: 0, y: 20 }}

                        animate={{ opacity: 1, y: 0 }}

                        transition={{ delay: 0.2 }}

                        className="text-5xl md:text-6xl font-black mb-6 leading-tight tracking-tight"
                      >
                        {settings.title}
                      </motion.h1>

                      <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-xl font-medium mb-8 max-w-xl mx-auto"
                      >
                        {settings.subtitle}
                      </motion.p>

                      <motion.div

                        initial={{ opacity: 0, y: 20 }}

                        animate={{ opacity: 1, y: 0 }}

                        transition={{ delay: 0.6 }}

                        className="flex flex-wrap gap-4 justify-center"

                      >

                        <button

                          onClick={() => setSelectedCategory('All')}

                          className="px-8 py-4 bg-white text-red-600 rounded-full font-black text-lg hover:scale-105 transform transition-all shadow-2xl"
                        >
                          {settings.buttonText}
                        </button>

                        <button

                          onClick={() => setSortBy('sale')}

                          className="px-8 py-4 border-2 border-white text-white rounded-full font-black text-lg hover:bg-white/10 backdrop-blur-sm transition-colors"

                        >

                          VIEW DEALS

                        </button>

                      </motion.div>

                    </motion.div>

                  </div>

                </div>
              </BuilderSection>
            );
          })()}

          {/* Long Description Section */}

          {(() => {
            const { settings, isVisible } = getSectionData('about', 'text', {
              content: store?.description || 'About Our Store'
            });
            if (!isVisible && !isBuilder) return null;
            return (
              <BuilderSection id="about" type="text" isBuilder={isBuilder}>
                <div id="about" className={`py-16 bg-white ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="text-center">

                      <h2 className="text-3xl font-black mb-6 text-gray-900">ABOUT OUR STORE</h2>

                      <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">

                        {settings.content}
                      </p>
                    </div>
                  </div>
                </div>
              </BuilderSection>
            );
          })()}



          {/* Countdown Banner */}

          <div className="py-12 bg-gradient-to-r from-gray-900 to-black text-white">

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

              <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-2xl p-8 shadow-2xl">

                <div className="flex flex-col md:flex-row items-center justify-between gap-8">

                  <div className="text-center md:text-left">

                    <div className="flex items-center gap-4 mb-4">

                      <div className="w-16 h-16 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">

                        <Zap className="w-8 h-8" />

                      </div>

                      <div>

                        <h3 className="text-3xl font-black">FLASH SALE</h3>

                        <p className="text-lg">Limited time offers ending soon!</p>

                      </div>

                    </div>

                  </div>



                  <div className="text-center">

                    <div className="text-4xl font-black mb-2">

                      {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s

                    </div>

                    <button

                      onClick={() => setSortBy('sale')}

                      className="px-8 py-3 bg-white text-red-600 rounded-full font-black hover:scale-105 transform transition-all"

                    >

                      SHOP SALE

                    </button>

                  </div>

                </div>

              </div>

            </div>

          </div>

          {/* Categories */}

          {(() => {
            const { settings, isVisible } = getSectionData('categories', 'categories', {});
            if (!isVisible && !isBuilder) return null;
            return (
              <BuilderSection id="categories" type="categories" isBuilder={isBuilder}>
                <div id="categories" className={`py-16 bg-white ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="flex justify-between items-center mb-10">

                      <div>

                        <h2 className="text-4xl font-black mb-2">SHOP CATEGORIES</h2>

                        <p className="text-gray-600 text-lg">Find what you need</p>

                      </div>

                      <button

                        onClick={() => setSelectedCategory('all')}

                        className="text-red-600 hover:text-red-700 font-black text-lg flex items-center gap-2 transition-colors"

                      >

                        VIEW ALL <ChevronRight className="w-5 h-5" />

                      </button>

                    </div>



                    <div className="flex flex-wrap gap-3 mb-8">

                      {categories.map((category, index) => (

                        <motion.button

                          key={category.name}

                          initial={{ opacity: 0, scale: 0.8 }}

                          animate={{ opacity: 1, scale: 1 }}

                          transition={{ delay: index * 0.05 }}

                          onClick={() => setSelectedCategory(category.name)}

                          className={`px-6 py-3 rounded-full font-bold transition-all flex items-center gap-2 ${selectedCategory === category.name

                            ? `bg-gradient-to-r ${categoryColors[category.name] || 'from-red-600 to-orange-600'} text-white shadow-lg`

                            : 'bg-white text-gray-700 hover:bg-red-50 shadow hover:shadow-md'

                            }`}

                        >

                          {category.icon}

                          <span>{category.name}</span>

                          <span className="text-sm opacity-75">({category.count})</span>

                        </motion.button>

                      ))}

                    </div>
                  </div>
                </div>
              </BuilderSection>
            );
          })()}



          {/* Products Grid */}

          {(() => {
            const { settings, isVisible } = getSectionData('products', 'product-grid', { title: 'FEATURED PRODUCTS' });
            if (!isVisible && !isBuilder) return null;
            return (
              <BuilderSection id="products" type="product-grid" isBuilder={isBuilder}>
                <div id="shop" className={`py-16 bg-gradient-to-b from-gray-50 to-white ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">

                      <div>

                        <h2 className="text-4xl font-black mb-2">{settings.title}</h2>
                        <p className="text-gray-600 text-lg">Top picks this week</p>

                      </div>



                      <div className="flex items-center gap-4">

                        <div className="flex items-center gap-2">

                          <Filter className="w-5 h-5 text-gray-600" />

                          <span className="font-black">SORT:</span>

                        </div>

                        <select

                          value={sortBy}

                          onChange={(e) => setSortBy(e.target.value)}

                          className="px-4 py-2 bg-white border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 font-medium transition-colors"

                        >

                          <option value="featured">Featured</option>

                          <option value="trending">Trending</option>

                          <option value="price-low">Price: Low to High</option>

                          <option value="price-high">Price: High to Low</option>

                          <option value="rating">Top Rated</option>

                          <option value="sale">On Sale</option>

                        </select>

                      </div>

                    </div>



                    {searchQuery && (

                      <div className="mb-6 p-4 bg-yellow-50 rounded-xl border-2 border-yellow-200">

                        <p className="font-bold">

                          Search results for: "{searchQuery}" ({filteredProducts.length} products found)

                        </p>

                        <button

                          onClick={() => setSearchQuery('')}

                          className="text-sm text-red-600 hover:underline mt-1 font-medium transition-colors"

                        >

                          Clear search

                        </button>

                      </div>

                    )}



                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

                      {filteredProducts.slice(0, 8).map((product, index) => (

                        <motion.div

                          key={product._id}

                          initial={{ opacity: 0, y: 30 }}

                          animate={{ opacity: 1, y: 0 }}

                          transition={{ delay: index * 0.05 }}

                          whileHover={{ y: -10, scale: 1.02 }}

                          className="group bg-white rounded-2xl overflow-hidden border-2 border-gray-200 hover:border-red-500 shadow-xl hover:shadow-2xl transition-all"

                        >

                          <div className="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">

                            {product.images?.[0] ? (

                              <img

                                src={getProductImages(product.images)[0]}

                                alt={product.name}

                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"

                                loading="lazy"

                              />

                            ) : (

                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-red-100 to-orange-100">

                                <ShoppingBag className="w-16 h-16 text-gray-400" />

                              </div>

                            )}



                            <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">

                              <button

                                onClick={(e) => handleLike(product._id, e)}

                                className="p-3 bg-white rounded-full shadow-lg hover:bg-red-50 transition-colors group/heart flex flex-col items-center gap-1 min-w-[3rem]"

                                title="Like this product"

                              >

                                <Heart className={`w-5 h-5 transition-colors ${product.likes > 0 ? 'text-red-500 fill-red-500' : 'text-gray-400 group-hover/heart:text-red-500'}`} />

                                <span className="text-xs font-bold text-gray-700">{product.likes || 0}</span>

                              </button>

                              <button

                                onClick={() => setSelectedProduct(product)}

                                className="p-3 bg-white rounded-full shadow-lg hover:bg-red-50 transition-colors group/eye"

                                title="Quick View"

                              >

                                <Eye className="w-5 h-5 text-gray-400 group-hover/eye:text-red-600" />

                              </button>

                            </div>



                            {product.comparePrice > product.price && (

                              <div className="absolute top-4 left-4 px-3 py-1 bg-red-600 text-white text-sm font-black rounded-full shadow-lg">

                                SALE

                              </div>

                            )}



                            {/* Inventory Badge */}

                            {product.isDigital && (

                              <div className="absolute bottom-4 left-4 px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full shadow-lg">

                                DIGITAL

                              </div>

                            )}

                          </div>



                          <div className="p-6">

                            <div className="flex justify-between items-start mb-2">

                              <h3 className="font-black text-lg text-gray-900 line-clamp-1">{product.name}</h3>

                              <div className="flex items-center gap-1">

                                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />

                                <span className="text-sm font-black">{(product.rating || 0).toFixed(1)} <span className="text-gray-500 text-[10px] ml-1">({product.likes || 1} reviews)</span></span>

                              </div>

                            </div>



                            <p className="text-gray-600 text-sm mb-2 line-clamp-2">

                              {product.shortDescription || product.description?.substring(0, 100) || 'Premium quality product'}

                            </p>



                            <div className="flex items-center justify-between mb-4">

                              <div className="flex items-center gap-2">

                                <div className="text-xl font-black text-gray-900">

                                  {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                  {product.currencyPreference === 'USD'

                                    ? (product.priceUSD || product.price || 0).toFixed(2)

                                    : (product.price || product.priceUSD || 0).toFixed(2)}

                                </div>

                                {(product.comparePrice > product.price || product.comparePriceUSD > product.priceUSD) && (

                                  <div className="text-sm text-gray-500 line-through">

                                    {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                    {product.currencyPreference === 'USD'

                                      ? (product.comparePriceUSD || product.comparePrice || 0).toFixed(2)

                                      : (product.comparePrice || product.comparePriceUSD || 0).toFixed(2)}

                                  </div>

                                )}

                              </div>

                              <div className="text-sm text-gray-500 font-medium">

                                {product.stock > 0 ? `${product.stock} in stock` : 'In stock'}

                              </div>

                            </div>



                            <div className="flex flex-col gap-2">

                              <div className="flex gap-2">

                                <button

                                  onClick={() => setSelectedProduct(product)}

                                  className="px-4 py-3 rounded-lg font-bold transition-colors bg-gray-100 text-gray-700 hover:bg-gray-200"

                                  title="View Details"

                                >

                                  <Eye className="w-5 h-5" />

                                </button>

                                <button

                                  onClick={() => addToCart(product)}

                                  className="flex-1 px-4 py-3 rounded-lg font-black transition-colors bg-red-600 text-white hover:bg-red-700 flex items-center justify-center gap-2"

                                >

                                  <ShoppingCart className="w-4 h-4" /> Add to Cart

                                </button>

                              </div>

                              <button

                                onClick={() => {

                                  addToCart(product);

                                  setCartOpen(true);

                                }}

                                className="w-full px-4 py-3 rounded-lg font-black transition-colors bg-gray-900 text-white hover:bg-black"

                              >

                                Buy Now

                              </button>

                            </div>

                          </div>

                        </motion.div>

                      ))}

                    </div>



                    {filteredProducts.length === 0 && (

                      <div className="text-center py-20">

                        <Search className="w-24 h-24 text-gray-400 mx-auto mb-6" />

                        <h3 className="text-2xl font-black mb-2">No products found</h3>

                        <p className="text-gray-600 mb-6">Try adjusting your search or filter criteria</p>

                        <button

                          onClick={() => {

                            setSelectedCategory('all');

                            setSearchQuery('');

                          }}

                          className="px-8 py-3 bg-red-600 text-white rounded-lg font-black hover:bg-red-700 transition-colors"

                        >

                          VIEW ALL PRODUCTS

                        </button>

                      </div>

                    )}



                    {filteredProducts.length > 8 && (

                      <div className="text-center mt-12">

                        <button className="px-10 py-4 border-2 border-red-600 text-red-600 rounded-full font-black hover:bg-red-50 transition-colors hover:scale-105 transform">

                          LOAD MORE PRODUCTS

                        </button>

                      </div>

                    )}

                  </div>
                </div>
              </BuilderSection>
            );
          })()}



          {/* Services */}

          {(() => {
            const { settings, isVisible } = getSectionData('features', 'features', {});
            if (!isVisible && !isBuilder) return null;
            return (
              <BuilderSection id="features" type="features" isBuilder={isBuilder}>
                <div className={`py-20 bg-gradient-to-r from-gray-900 to-black text-white ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <h2 className="text-4xl font-black text-center mb-12">{store.storeName || 'AURA DIGITAL'}</h2>



                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

                      {[

                        {

                          icon: <Truck className="w-10 h-10" />,

                          title: 'FAST DELIVERY',

                          description: 'Instant digital downloads',

                          highlight: 'NO WAITING'

                        },

                        {

                          icon: <Shield className="w-10 h-10" />,

                          title: 'SECURE PAYMENT',

                          description: '100% protected transactions',

                          highlight: 'SSL ENCRYPTED'

                        },

                        {

                          icon: <Gift className="w-10 h-10" />,

                          title: 'COUPONS & DEALS',

                          description: 'Regular discounts available',

                          highlight: 'SAVE MORE'

                        },

                        {

                          icon: <Award className="w-10 h-10" />,

                          title: 'INVENTORY SYSTEM',

                          description: 'Auto-delivered credentials',

                          highlight: 'INSTANT ACCESS'

                        }

                      ].map((service, index) => (

                        <motion.div

                          key={index}

                          initial={{ opacity: 0, y: 20 }}

                          animate={{ opacity: 1, y: 0 }}

                          transition={{ delay: index * 0.1 }}

                          whileHover={{ scale: 1.05 }}

                          className="text-center p-8 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl hover:shadow-2xl transition-all"

                        >

                          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center mx-auto mb-6">

                            <div className="text-white">{service.icon}</div>

                          </div>

                          <h3 className="text-2xl font-black mb-3">{service.title}</h3>

                          <p className="text-gray-300 mb-2">{service.description}</p>

                          <p className="text-sm font-bold text-red-400">{service.highlight}</p>

                        </motion.div>

                      ))}

                    </div>

                  </div>
                </div>
              </BuilderSection>
            );
          })()}
        </>
      )}

      {/* Footer */}
      {(() => {
        const { settings, isVisible } = getSectionData('footer', 'footer', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="footer" type="footer" isBuilder={isBuilder}>
            <footer className={`bg-black text-white py-16 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

                  <div>

                    <div className="flex items-center gap-3 mb-6">

                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center">

                        <ShoppingBag className="w-7 h-7" />

                      </div>

                      <span className="text-2xl font-black">{store?.storeName || 'ELEGANT STORE'}</span>

                    </div>

                    <p className="text-gray-400 mb-4">

                      Premium shopping experience with excellent service.

                    </p>

                  </div>



                  <div>

                    <h4 className="font-black text-lg mb-4">SHOP</h4>

                    <ul className="space-y-3 text-gray-400">

                      {['All Products', 'New Arrivals', 'Best Sellers', 'Sale', 'Categories'].map((item) => (

                        <li key={item}>

                          <button className="hover:text-white transition-colors font-medium text-left">

                            {item}

                          </button>

                        </li>

                      ))}

                    </ul>

                  </div>



                  <div>

                    <h4 className="font-black text-lg mb-4">HELP</h4>

                    <ul className="space-y-3 text-gray-400">

                      {['Contact Us', 'FAQ', 'Shipping Policy', 'Returns', 'Privacy Policy'].map((item) => (

                        <li key={item}>

                          <button className="hover:text-white transition-colors font-medium text-left">

                            {item}

                          </button>

                        </li>

                      ))}

                    </ul>

                  </div>



                  <div>

                    <h4 className="font-black text-lg mb-4">CONNECT</h4>

                    <div className="flex gap-4 mb-6">

                      {store?.socialLinks?.facebook && (

                        <a

                          href={store.socialLinks.facebook}

                          target="_blank"

                          rel="noopener noreferrer"

                          className="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center hover:bg-red-600 transition-colors"

                        >

                          <Facebook className="w-6 h-6" />

                        </a>

                      )}

                      {store?.socialLinks?.instagram && (

                        <a

                          href={store.socialLinks.instagram}

                          target="_blank"

                          rel="noopener noreferrer"

                          className="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center hover:bg-red-600 transition-colors"

                        >

                          <Instagram className="w-6 h-6" />

                        </a>

                      )}

                      {store?.socialLinks?.twitter && (

                        <a

                          href={store.socialLinks.twitter}

                          target="_blank"

                          rel="noopener noreferrer"

                          className="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center hover:bg-red-600 transition-colors"

                        >

                          <Twitter className="w-6 h-6" />

                        </a>

                      )}

                      {store?.socialLinks?.linkedin && (

                        <a

                          href={store.socialLinks.linkedin}

                          target="_blank"

                          rel="noopener noreferrer"

                          className="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center hover:bg-red-600 transition-colors"

                        >

                          <Linkedin className="w-6 h-6" />

                        </a>

                      )}

                    </div>

                    <p className="text-gray-400 text-sm mb-4">

                      Follow us on social media

                    </p>

                  </div>

                </div>



                <div className="border-t border-gray-800 mt-12 pt-8 text-center">

                  <p className="text-gray-400">© {new Date().getFullYear()} {store?.storeName || 'Elegant Store'}. All Rights Reserved.</p>

                </div>

              </div>

            </footer>
          </BuilderSection>
        );
      })()}



      {/* Modals */}

      {/* <CartSidebar /> */}

      <OrdersModal

        isOpen={showDownloads}

        onClose={() => setShowDownloads(false)}

        purchasedItems={purchasedItems}

        onBrowseProducts={() => {

          setShowDownloads(false);

          scrollToSection('SHOP');

        }}

        onRefresh={fetchUserDownloads}

      />

      <DeliveryModal

        isOpen={deliveryData.show}

        onClose={() => setDeliveryData({ show: false, details: [], orderId: '' })}

        deliveryDetails={deliveryData.details}

        orderId={deliveryData.orderId}

      />



      {/* Cart Sidebar */}

      <AnimatePresence>

        {cartOpen && (

          <>

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setCartOpen(false)}

              className="fixed inset-0 bg-black/50 z-50"

            />

            <motion.div

              initial={{ x: '100%' }}

              animate={{ x: 0 }}

              exit={{ x: '100%' }}

              transition={{ type: 'spring', damping: 30 }}

              className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl overflow-hidden"

            >

              <div className="h-full flex flex-col">

                <div className="p-6 border-b border-gray-200">

                  <div className="flex items-center justify-between">

                    <h2 className="text-2xl font-bold">Your Cart</h2>

                    <button onClick={() => setCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg">

                      <X className="w-6 h-6" />

                    </button>

                  </div>

                </div>

                <div className="flex-1 overflow-y-auto p-6">

                  {checkoutStep === 1 ? (

                    <>

                      {cart.length === 0 ? (

                        <div className="text-center py-12">

                          <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-6" />

                          <h3 className="text-xl font-bold mb-2">Cart is empty</h3>

                          <p className="text-gray-600 mb-6">Add products to get started</p>

                          <button

                            onClick={() => setCartOpen(false)}

                            className="px-6 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700"

                          >

                            Browse Products

                          </button>

                        </div>

                      ) : (

                        <div className="space-y-4">

                          {cart.map((item) => (

                            <div key={item._id} className="flex gap-4 p-4 border border-gray-200 rounded-lg">

                              <img

                                src={getImageUrl(item.images?.[0]) || 'https://via.placeholder.com/100'}

                                alt={item.name}

                                className="w-20 h-20 object-cover rounded-lg"

                              />

                              <div className="flex-1">

                                <h4 className="font-bold">{item.name}</h4>

                                <p className="text-gray-600 text-sm">

                                  {item.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                  {item.currencyPreference === 'USD' ? (item.priceUSD || item.price || 0).toFixed(2) : (item.price || item.priceUSD || 0).toFixed(2)} each

                                </p>

                                <div className="flex items-center gap-2 mt-2">

                                  <button

                                    onClick={() => updateQuantity(item._id, item.quantity - 1)}

                                    className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200"

                                  >

                                    <Minus className="w-4 h-4" />

                                  </button>

                                  <span className="w-8 text-center font-bold">{item.quantity}</span>

                                  <button

                                    onClick={() => updateQuantity(item._id, item.quantity + 1)}

                                    className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200"

                                  >

                                    <Plus className="w-4 h-4" />

                                  </button>

                                  <button

                                    onClick={() => removeFromCart(item._id)}

                                    className="ml-auto p-2 text-red-600 hover:bg-red-50 rounded-lg"

                                  >

                                    <Trash2 className="w-4 h-4" />

                                  </button>

                                </div>

                              </div>

                            </div>

                          ))}

                        </div>

                      )}

                      {cart.length > 0 && (

                        <div className="p-6 border-t border-gray-200 bg-gray-50 mt-auto sticky bottom-0">

                          <div className="flex justify-between mb-4">

                            <span className="font-bold">Total:</span>

                            <span className="text-2xl font-bold">{getCurrencySymbol(currency)}{cartTotal.toFixed(2)}</span>

                          </div>

                          <button

                            onClick={() => {

                              setCheckoutStep(2);

                            }}

                            className="w-full py-4 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-lg font-bold hover:shadow-lg transition-shadow"

                          >

                            Proceed to Checkout

                          </button>

                        </div>

                      )}

                    </>

                  ) : (

                    <div className="space-y-6">

                      <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">

                        <h3 className="font-bold text-lg mb-4">Checkout Details</h3>



                        {/* Coupon Section */}

                        <div className="mb-6">

                          <label className="block text-sm font-bold text-gray-700 mb-2">Coupon Code</label>

                          <div className="flex gap-2">

                            <input

                              type="text"

                              value={couponCode}

                              onChange={(e) => setCouponCode(e.target.value)}

                              placeholder="Enter code"

                              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500"

                            />

                            {appliedCoupon ? (

                              <button

                                onClick={removeCoupon}

                                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300"

                              >

                                Remove

                              </button>

                            ) : (

                              <button

                                onClick={applyCoupon}

                                disabled={isApplyingCoupon || !couponCode}

                                className="px-4 py-2 bg-gray-900 text-white rounded-lg font-bold hover:bg-black disabled:opacity-50"

                              >

                                {isApplyingCoupon ? '...' : 'Apply'}

                              </button>

                            )}

                          </div>

                          {couponError && <p className="text-red-500 text-sm mt-1">{couponError}</p>}

                          {appliedCoupon && (

                            <div className="mt-2 text-sm text-green-600 font-bold flex items-center gap-1">

                              <CheckCircle className="w-4 h-4" />

                              Coupon applied! -{getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}

                            </div>

                          )}

                        </div>



                        {/* Order Summary */}

                        <div className="space-y-2 mb-6 pb-6 border-b border-gray-200">

                          <div className="flex justify-between text-gray-600">

                            <span>Subtotal</span>

                            <span>{getCurrencySymbol(currency)}{cartTotal.toFixed(2)}</span>

                          </div>

                          {appliedCoupon && (

                            <div className="flex justify-between text-green-600 font-medium">

                              <span>Discount</span>

                              <span>-{getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}</span>

                            </div>

                          )}

                          <div className="flex justify-between text-xl font-black text-gray-900 pt-2">

                            <span>Total</span>

                            <span>{getCurrencySymbol(currency)}{finalTotal.toFixed(2)}</span>

                          </div>

                        </div>



                        {/* Payment Method */}

                        <div className="mb-6">

                          <label className="block text-sm font-bold text-gray-700 mb-2">Payment Method</label>

                          <div className="space-y-2">

                            <button

                              onClick={() => setPaymentMethod('razorpay')}

                              className={`w-full p-3 rounded-lg border-2 flex items-center gap-3 transition-colors ${paymentMethod === 'razorpay'

                                ? 'border-red-600 bg-red-50'

                                : 'border-gray-200 hover:border-gray-300'

                                }`}

                            >

                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'razorpay' ? 'border-red-600' : 'border-gray-400'

                                }`}>

                                {paymentMethod === 'razorpay' && <div className="w-2.5 h-2.5 rounded-full bg-red-600" />}

                              </div>

                              <span className="font-bold">Pay with UPI / Card</span>

                            </button>

                            <button

                              onClick={() => setPaymentMethod('crypto')}

                              className={`w-full p-3 rounded-lg border-2 flex items-center gap-3 transition-colors ${paymentMethod === 'crypto'

                                ? 'border-red-600 bg-red-50'

                                : 'border-gray-200 hover:border-gray-300'

                                }`}

                            >

                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'crypto' ? 'border-red-600' : 'border-gray-400'

                                }`}>

                                {paymentMethod === 'crypto' && <div className="w-2.5 h-2.5 rounded-full bg-red-600" />}

                              </div>

                              <span className="font-bold">Pay with Crypto</span>

                            </button>

                            <button

                              onClick={() => setPaymentMethod('vip-card')}

                              className={`w-full p-3 rounded-lg border-2 flex items-center gap-3 transition-colors ${paymentMethod === 'vip-card'

                                ? 'border-red-600 bg-red-50'

                                : 'border-gray-200 hover:border-gray-300'

                                }`}

                            >

                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'vip-card' ? 'border-red-600' : 'border-gray-400'

                                }`}>

                                {paymentMethod === 'vip-card' && <div className="w-2.5 h-2.5 rounded-full bg-red-600" />}

                              </div>

                              <span className="font-bold">Pay with VIP Card</span>

                            </button>

                          </div>

                        </div>



                        {/* VIP Card Payment Component */}

                        {paymentMethod === 'vip-card' && (

                          <div className="mb-6">

                            <VIPCardPayment

                              amount={finalTotal}

                              storeId={store?._id}

                              createOrder={async () => {

                                // Create order first to get ID for payment

                                const orderData = {

                                  storeId: store._id,

                                  items: cart.map(item => ({

                                    productId: item._id,

                                    quantity: item.quantity,

                                    price: item.price,

                                    name: item.name

                                  })),

                                  total: finalTotal,

                                  subtotal: cartTotal,

                                  currency: 'INR',

                                  customer: {

                                    name: user?.name || 'Guest',

                                    email: user?.email || 'guest@example.com'

                                  },

                                  paymentMethod: 'vip-card',

                                  coupon: appliedCoupon ? {

                                    code: appliedCoupon.code,

                                    discountAmount: couponDiscount,

                                    couponId: appliedCoupon._id

                                  } : null

                                };



                                const orderRes = await apiService.post('/api/orders/create', orderData);

                                if (!orderRes.data.success) {

                                  throw new Error(orderRes.data.error || 'Failed to create order');

                                }

                                return orderRes.data.data.orderId || orderRes.data.data._id;

                              }}

                              onSuccess={(transaction) => {

                                setCheckoutStep(3);

                                toast.success('Payment successful! Processing your order...');

                                // Clear cart and show success

                                setCart([]);

                                setAppliedCoupon(null);

                                setDeliveryData({

                                  show: true,

                                  orderId: transaction.orderId,

                                  details: [] // Will be populated by delivery modal fetching

                                });

                                fetchUserDownloads();

                              }}

                            />

                          </div>

                        )}



                        {/* Standard Checkout Button (Razorpay / Crypto) */}

                        {paymentMethod !== 'vip-card' && (

                          <button

                            onClick={handleCheckout}

                            disabled={isProcessing}

                            className="w-full py-4 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-lg font-bold hover:shadow-lg transition-shadow disabled:opacity-50 flex items-center justify-center gap-2"

                          >

                            {isProcessing ? (

                              <>Processing...</>

                            ) : (

                              <>Complete Purchase <ArrowRight className="w-5 h-5" /></>

                            )}

                          </button>

                        )}



                        <button

                          onClick={() => setCheckoutStep(1)}

                          className="w-full mt-3 py-3 text-gray-600 font-bold hover:bg-gray-100 rounded-lg transition-colors"

                        >

                          Back to Cart

                        </button>

                      </div>

                    </div>

                  )}

                </div>

              </div>

            </motion.div>

          </>

        )}

      </AnimatePresence>



      {/* Auth Modal - Using custom LoginModal for now */}

      {showLoginModal && (

        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">

          <motion.div

            initial={{ scale: 0.9, opacity: 0 }}

            animate={{ scale: 1, opacity: 1 }}

            className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl"

          >

            <div className="flex items-center justify-between mb-6">

              <h3 className="text-2xl font-bold">Welcome Back</h3>

              <button onClick={() => setShowLoginModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">

                <X className="w-6 h-6" />

              </button>

            </div>

            <form onSubmit={(e) => {

              e.preventDefault();

              if (loginForm.username && loginForm.email) {

                const userData = {

                  name: loginForm.username,

                  email: loginForm.email,

                  avatar: `https://ui-avatars.com/api/?name=${loginForm.username}&background=EF4444&color=fff`

                };

                handleLoginSuccess(userData);

              }

            }}>

              <div className="space-y-4">

                <div>

                  <label className="block text-sm font-medium mb-2">Username</label>

                  <input

                    type="text"

                    value={loginForm.username}

                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}

                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500"

                    placeholder="Enter your username"

                    required

                  />

                </div>

                <div>

                  <label className="block text-sm font-medium mb-2">Email</label>

                  <input

                    type="email"

                    value={loginForm.email}

                    onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}

                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-red-500"

                    placeholder="Enter your email"

                    required

                  />

                </div>

                <button

                  type="submit"

                  className="w-full py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-lg font-bold hover:shadow-lg transition-shadow"

                >

                  Sign In

                </button>

              </div>

            </form>

          </motion.div>

        </div>

      )}



      {/* Floating Cart Button */}

      {isDigital && cart.length > 0 && !cartOpen && (

        <motion.button

          initial={{ scale: 0 }}

          animate={{ scale: 1 }}

          onClick={() => setCartOpen(true)}

          className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-red-600 to-orange-600 text-white rounded-full shadow-2xl z-40 flex items-center justify-center hover:scale-110 transition-transform"

        >

          <ShoppingCart className="w-6 h-6" />

          <span className="absolute -top-2 -right-2 w-6 h-6 bg-white text-red-600 text-xs rounded-full flex items-center justify-center font-bold">

            {cart.length}

          </span>

        </motion.button>

      )}

      <AnimatePresence>

        {selectedProduct && (

          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setSelectedProduct(null)}

              className="absolute inset-0 bg-black/60 backdrop-blur-md"

            />



            <motion.div

              initial={{ scale: 0.95, opacity: 0, y: 20 }}

              animate={{ scale: 1, opacity: 1, y: 0 }}

              exit={{ scale: 0.95, opacity: 0, y: 20 }}

              className="relative bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[85vh] overflow-hidden flex flex-col md:flex-row"

            >

              {/* Close Button - Floating */}

              <button

                onClick={() => setSelectedProduct(null)}

                className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-gray-100 rounded-full z-20 transition-colors shadow-sm backdrop-blur-sm"

              >

                <X className="w-5 h-5 text-gray-500" />

              </button>



              {/* Image Section - Scrollable/Contained on Desktop, Fixed height on Mobile */}

              <div className="w-full md:w-1/2 bg-gray-50 relative h-64 md:h-auto overflow-hidden">

                {selectedProduct.images?.[0] ? (

                  <img

                    src={getProductImages(selectedProduct.images)[0]}

                    alt={selectedProduct.name}

                    className="w-full h-full object-cover"

                  />

                ) : (

                  <div className="w-full h-full flex items-center justify-center text-gray-300">

                    <ShoppingBag className="w-20 h-20" />

                  </div>

                )}



                <div className="absolute top-4 left-4 flex gap-2">

                  {selectedProduct.comparePrice > selectedProduct.price && (

                    <div className="px-3 py-1 bg-red-600 text-white text-xs font-black rounded-full shadow-lg">

                      SALE

                    </div>

                  )}

                  {selectedProduct.isDigital && (

                    <div className="px-3 py-1 bg-blue-600 text-white text-xs font-black rounded-full shadow-lg">

                      DIGITAL

                    </div>

                  )}

                </div>

              </div>



              {/* Content Section - Scrollable */}

              <div className="w-full md:w-1/2 flex flex-col h-full max-h-[calc(85vh-16rem)] md:max-h-[85vh] bg-white">

                <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1">



                  <div className="mb-4">

                    <div className="flex items-center gap-2 mb-2">

                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full font-bold text-[10px] uppercase tracking-wider">

                        {selectedProduct.category || 'Product'}

                      </span>

                      <div className="flex items-center gap-1 text-yellow-400">

                        <Star className="w-3.5 h-3.5 fill-current" />

                        <span className="text-sm font-bold text-gray-700">{(selectedProduct.rating || 5).toFixed(1)}</span>

                      </div>

                    </div>

                    <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight mb-2">

                      {selectedProduct.name}

                    </h2>

                  </div>



                  <div className="flex items-baseline gap-3 mb-6 pb-6 border-b border-gray-100">

                    <span className="text-3xl font-black text-gray-900">

                      {selectedProduct.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                      {selectedProduct.currencyPreference === 'USD'

                        ? (selectedProduct.priceUSD || selectedProduct.price || 0).toFixed(2)

                        : (selectedProduct.price || selectedProduct.priceUSD || 0).toFixed(2)}

                    </span>

                    {(selectedProduct.comparePrice > selectedProduct.price || selectedProduct.comparePriceUSD > selectedProduct.priceUSD) && (

                      <span className="text-lg text-gray-400 line-through font-medium">

                        {selectedProduct.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                        {selectedProduct.currencyPreference === 'USD'

                          ? (selectedProduct.comparePriceUSD || selectedProduct.comparePrice || 0).toFixed(2)

                          : (selectedProduct.comparePrice || selectedProduct.comparePriceUSD || 0).toFixed(2)}

                      </span>

                    )}

                  </div>



                  <div className="prose prose-sm prose-gray max-w-none text-gray-600">

                    {selectedProduct.description ? (

                      <div dangerouslySetInnerHTML={{ __html: selectedProduct.description }} />

                    ) : (

                      <p className="whitespace-pre-wrap">{selectedProduct.shortDescription || 'No description available.'}</p>

                    )}



                    {/* Features list if available (mock) */}

                    {(!selectedProduct.description || selectedProduct.description.length < 50) && (

                      <ul className="mt-4 space-y-2">

                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Instant Delivery</li>

                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> Secure Payment</li>

                        <li className="flex items-center gap-2"><Check className="w-4 h-4 text-green-500" /> 24/7 Support</li>

                      </ul>

                    )}

                  </div>

                </div>



                {/* Footer Actions - Fixed at bottom of container */}

                <div className="p-6 border-t border-gray-100 bg-gray-50/50 backdrop-blur-sm z-10 sticky bottom-0">

                  <div className="flex gap-3">

                    <button

                      onClick={() => addToCart(selectedProduct)}

                      className="flex-1 py-3.5 bg-white border-2 border-gray-200 text-gray-900 font-bold rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all flex items-center justify-center gap-2"

                    >

                      <ShoppingCart className="w-5 h-5" />

                      <span className="hidden sm:inline">Add to Cart</span>

                    </button>

                    <button

                      onClick={() => {

                        addToCart(selectedProduct);

                        setCartOpen(true);

                        setSelectedProduct(null);

                      }}

                      className="flex-[2] py-3.5 bg-gradient-to-r from-red-600 to-orange-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all flex items-center justify-center gap-2"

                    >

                      Buy Now <ArrowRight className="w-5 h-5" />

                    </button>

                  </div>

                </div>

              </div>

            </motion.div >

          </div >

        )}

      </AnimatePresence >



      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={handleAuthSuccess}
        theme="light"
        storeSlug={store?.storeSlug || initialStore?.storeSlug}
      />

    </div >

  );

};



export default StorefrontTemplate;
