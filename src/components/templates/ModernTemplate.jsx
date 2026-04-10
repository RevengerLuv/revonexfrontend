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

import MaintenancePage from '../../pages/MaintenancePage';
import { buildOrdersUrl } from '../../utils/orderWindowUtils';
import OrdersNavbarItem from '../store/OrdersNavbarItem';
import CartNavbarItem from '../store/CartNavbarItem';
import { useEcommerceSettings } from '../../hooks/useEcommerceSettings';
import OrderActionButtons from '../store/OrderActionButtons';



import {

  Search, ShoppingCart, Heart, Star, Filter, Menu, X,

  ChevronRight, ChevronLeft, ChevronDown, Mail, Phone, Download, Eye,

  Sparkles, Zap, Shield, Clock, Users, TrendingUp,

  ShoppingBag, ArrowRight, ArrowLeft, Check, Play,

  Music, Camera, Video, Palette, Type, Layout, FileText,

  Cpu, Headphones, Smartphone, Gamepad, Plus, Minus,

  Trash2, User, LogOut, Share2, Globe, Lock, Bookmark,

  ExternalLink, Maximize, Minimize, Pause, Volume2,

  Facebook, Instagram, Twitter, Linkedin, Github,

  Award, Target, Cloud, Database, Server, Wifi,

  BatteryCharging, Wind, Droplets, Moon, Sun,

  MapPin, Navigation, Calendar, Watch, Timer,

  Edit, Copy, Save, Upload, CloudUpload,

  BarChart, PieChart, LineChart, Activity,

  ShieldCheck, BadgeCheck, Rocket, Infinity as InfinityIcon,

  Box, ArrowUp, CreditCard, Bitcoin, Wallet, Hash,

  CheckCircle, XCircle, AlertTriangle, HelpCircle, Tag, List, Grid, Settings, ShieldAlert,

  Truck, RefreshCw

} from 'lucide-react';



// Premium data functions

const api = {

  fetchCategories: async () => {

    return [

      { name: 'All', icon: <Sparkles className="w-6 h-6" />, count: 256, color: 'from-cyan-500 to-blue-600' },

      { name: 'Design Systems', icon: <Layout className="w-6 h-6" />, count: 42, color: 'from-violet-600 to-purple-600' },

      { name: '3D Assets', icon: <Box className="w-6 h-6" />, count: 36, color: 'from-emerald-500 to-teal-600' },

      { name: 'Premium Fonts', icon: <Type className="w-6 h-6" />, count: 58, color: 'from-rose-500 to-pink-600' },

      { name: 'Stock Media', icon: <Camera className="w-6 h-6" />, count: 84, color: 'from-amber-500 to-orange-600' },

      { name: 'UI Templates', icon: <Palette className="w-6 h-6" />, count: 67, color: 'from-indigo-600 to-blue-700' },

      { name: 'Developer Tools', icon: <Cpu className="w-6 h-6" />, count: 39, color: 'from-slate-700 to-gray-800' },

      { name: 'Audio Production', icon: <Music className="w-6 h-6" />, count: 45, color: 'from-green-500 to-emerald-600' },

      { name: 'Motion Graphics', icon: <Video className="w-6 h-6" />, count: 31, color: 'from-fuchsia-600 to-purple-700' }

    ];

  },



  fetchStoreStats: async () => {

    return {

      totalProducts: 256,

      activeUsers: '25K+',

      downloads: '150K+',

      rating: 4.9,

      satisfaction: '98%'

    };

  }

};



// Floating particles background

const FloatingParticles = () => (

  <div className="absolute inset-0 pointer-events-none overflow-hidden">

    {[...Array(25)].map((_, i) => (

      <motion.div

        key={i}

        className="absolute w-[2px] h-[2px] bg-gradient-to-r from-cyan-400/50 to-blue-400/50 rounded-full"

        initial={{

          x: Math.random() * 100 + 'vw',

          y: Math.random() * 100 + 'vh',

          scale: 0,

          opacity: 0

        }}

        animate={{

          x: [null, Math.random() * 100 + 'vw'],

          y: [null, Math.random() * 100 + 'vh'],

          scale: [0, 1, 0],

          opacity: [0, 0.8, 0]

        }}

        transition={{

          duration: Math.random() * 15 + 15,

          repeat: Infinity,

          ease: "linear"

        }}

      />

    ))}

    {[...Array(8)].map((_, i) => (

      <motion.div

        key={`glow - ${i} `}

        className="absolute w-48 h-48 rounded-full bg-gradient-to-r from-cyan-500/5 to-blue-500/5 blur-3xl"

        animate={{

          x: [0, Math.random() * 100 - 50],

          y: [0, Math.random() * 100 - 50]

        }}

        transition={{

          duration: 20 + i * 3,

          repeat: Infinity,

          repeatType: "reverse",

          ease: "easeInOut"

        }}

      />

    ))}

  </div>

);



// Glass morphism card component

const GlassCard = ({ children, className = '' }) => (

  <div className={`backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl shadow-blue-500/10 ${className} `}>

    {children}

  </div>

);



const ModernTheme = ({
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
  viewMode: propViewMode,
  setViewMode: propSetViewMode,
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

  // Helpers

  const getCurrencySymbol = (code) => {
    switch (code) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '₹';
    }
  };

  // Premium State Management

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');

  const [showAllProducts, setShowAllProducts] = useState(false);

  const cart = props.cart || [];

  const setCart = props.setCart || (() => {});

  const [cartOpen, setCartOpen] = useState(false);



  // Use props for data

  const [products, setProducts] = useState(propProducts || []);

  const [categories, setCategories] = useState(propCategories || []);

  const [store, setStore] = useState(propStore || {});
  const isDigital = store?.storeType === 'digital';



  const [storeStats, setStoreStats] = useState({});

  const [filteredProducts, setFilteredProducts] = useState(propProducts || []);

  const [isLoading, setIsLoading] = useState(false); // No longer loading initial data

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);

  const [user, setUser] = useState(initialUser || props.user || null);

  const [sortBy, setSortBy] = useState('featured');

  const [cartTotal, setCartTotal] = useState(0);

  const [checkoutStep, setCheckoutStep] = useState(1);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [purchasedItems, setPurchasedItems] = useState([]);

  const [showDownloads, setShowDownloads] = useState(false);

  const [viewMode, setViewMode] = useState('grid');

  const [showFilters, setShowFilters] = useState(false);

  const [priceRange, setPriceRange] = useState([0, 2000]);

  const [selectedTags, setSelectedTags] = useState([]);

  const [isScrolled, setIsScrolled] = useState(false);

  const [activeTab, setActiveTab] = useState('trending');

  const [hoveredProduct, setHoveredProduct] = useState(null);

  const [showAuthModal, setShowAuthModal] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(!!props.user);

  const [deliveryData, setDeliveryData] = useState({

    show: false,

    details: [],

    orderId: ''

  });

  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const [refreshingProducts, setRefreshingProducts] = useState(false);

  const [couponCode, setCouponCode] = useState('');

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [couponError, setCouponError] = useState('');

  const [couponDiscount, setCouponDiscount] = useState(0);

  const [finalTotal, setFinalTotal] = useState(0);

  const [showCryptoPayment, setShowCryptoPayment] = useState(false);

  const [cryptoPaymentDetails, setCryptoPaymentDetails] = useState(null);

  const [selectedCrypto, setSelectedCrypto] = useState('BTC');

  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // Assuming a default payment method

  const [vipOrderData, setVipOrderData] = useState(null);



  // Scroll to section function

  const scrollToSection = (section) => {

    const sectionMap = {

      'Home': 'home',

      'Explore': 'explore',

      'Premium': 'premium',

      'New': 'new',

      'Collections': 'collections',

      'Creators': 'creators'

    };



    const sectionId = sectionMap[section];

    if (sectionId) {

      const element = document.getElementById(sectionId);

      if (element) {

        element.scrollIntoView({ behavior: 'smooth', block: 'start' });

      }

    }

  };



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



  // Scroll detection

  useEffect(() => {

    const handleScroll = () => {

      setIsScrolled(window.scrollY > 100);

    };

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);

  }, []);



  // Sync props to state if they change

  useEffect(() => {

    if (propStore) setStore(propStore);

    if (propProducts) {

      setProducts(propProducts);

      setFilteredProducts(propProducts);

    }

    if (propCategories && propCategories.length > 0) {
      // Normalize categories (StoreFrontend passes strings, template expects objects)
      const normalized = propCategories.map(cat => {
        if (typeof cat === 'string') {
          return {
            name: cat,
            icon: <Layout className="w-6 h-6" />,
            count: 0,
            color: 'from-cyan-500 to-blue-600'
          };
        }
        return cat;
      });
      setCategories(normalized);
    } else if (propCategories) {
      setCategories(propCategories);
    }

    if (props.user) {

      setUser(props.user);

      setIsAuthenticated(true);

    }

  }, [propStore, propProducts, propCategories, props.user]);



  // Load additional assets if needed

  useEffect(() => {

    // Load categories and stats if not provided or just mock stats

    // api.fetchCategories().then(setCategories); // Only if not passed

    api.fetchStoreStats().then(setStoreStats);

  }, []);



  // Listen for product creation events from dashboard

  useEffect(() => {

    const handleProductCreated = (event) => {



      toast.success('New product added! Refreshing...');



      // Refresh products

      if (store._id) {

        apiService.get(`/api/products/store/${store._id}`)

          .then(response => {

            const data = response.data;

            if (data.success && data.data) {

              const newProducts = data.data.map(product => ({

                _id: product._id,

                name: product.name,

                price: product.price,

                priceUSD: product.priceUSD, // Added support for USD pricing

                currencyPreference: product.currencyPreference || 'INR', // Added currency preference

                comparePrice: product.comparePrice,

                shortDescription: product.shortDescription || '',

                description: product.description || '',

                images: product.images && product.images.length > 0

                  ? product.images.map(img => getImageUrl(img))

                  : [`https://images.unsplash.com/photo-1558655146-364adaf1fcc9?w=800&h=600&fit=crop&q=80`],

                category: product.category || 'Design Systems',

                rating: product.rating || 4.5,

                reviews: product.reviews || 0,

                stock: product.stock || Infinity,

                featured: product.featured || false,

                trending: product.trending || false,

                onSale: product.onSale || false,

                isDigital: true,

                downloadUrl: product.downloadUrl || `/api/products/download/${product._id}`,

                previewUrl: product.previewUrl || `#`,

                tags: product.tags || ['premium'],

                fileSize: product.fileSize || '100 MB',

                fileType: product.fileType || 'Figma',

                inventory: product.inventory || { type: 'none' },

                creator: {

                  name: product.creator?.name || 'Studio Aura',

                  verified: true

                }

              }));



              setProducts(newProducts);

              setFilteredProducts(newProducts);

              setRefreshingProducts(true);

              setTimeout(() => setRefreshingProducts(false), 500);

            }

          })

          .catch(error => {

            console.error('Error refreshing products:', error);

            toast.error('Failed to refresh products');

          });

      }

    };



    window.addEventListener('product:created', handleProductCreated);

    window.addEventListener('dashboard:refresh', handleProductCreated);



    return () => {

      window.removeEventListener('product:created', handleProductCreated);

      window.removeEventListener('dashboard:refresh', handleProductCreated);

    };

  }, [store._id]);



  // Filter and sort products

  useEffect(() => {

    let filtered = [...products];



    if (selectedCategory !== 'All') {

      filtered = filtered.filter(p => p.category === selectedCategory);

    }



    if (searchQuery) {

      filtered = filtered.filter(p =>

        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||

        p.shortDescription?.toLowerCase().includes(searchQuery.toLowerCase())

      );

    }



    if (priceRange[0] > 0 || priceRange[1] < 2000) {

      filtered = filtered.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    }



    switch (sortBy) {

      case 'price-low': filtered.sort((a, b) => a.price - b.price); break;

      case 'price-high': filtered.sort((a, b) => b.price - a.price); break;

      case 'rating': filtered.sort((a, b) => b.rating - a.rating); break;

      case 'trending': filtered = filtered.filter(p => p.trending); break;

      case 'newest': filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)); break;

    }



    setFilteredProducts(filtered);

  }, [products, selectedCategory, searchQuery, sortBy, priceRange]);



  // Calculate cart total and final total with coupon

  useEffect(() => {

    const total = cart.reduce((sum, item) => {

      const price = currency === 'USD'

        ? (item.priceUSD || (item.price ? item.price / 82 : 0))

        : (item.price || (item.priceUSD ? item.priceUSD * 82 : 0));

      return sum + (price * item.quantity);

    }, 0);

    setCartTotal(total);



    // If there's an applied coupon, calculate final total with discount

    if (appliedCoupon) {

      const discount = appliedCoupon.discountType === 'percentage'

        ? (total * appliedCoupon.discountValue) / 100

        : appliedCoupon.discountValue;



      // Apply max discount limit if exists

      const finalDiscount = appliedCoupon.maxDiscount

        ? Math.min(discount, appliedCoupon.maxDiscount)

        : discount;



      // Don't discount more than cart total

      const actualDiscount = Math.min(finalDiscount, total);



      setCouponDiscount(actualDiscount);

      setFinalTotal(total - actualDiscount);

    } else {

      setFinalTotal(total);

    }

  }, [cart, appliedCoupon]);



  // Cart functions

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



  const addToCart = (product) => {

    if (!isAuthenticated) {

      toast.error('Please sign in to add items to cart');

      setShowAuthModal(true);

      return;

    }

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



    toast.success(`Added to cart`, {

      icon: 'ðŸŽ¯',

      style: {

        background: 'linear-gradient(135deg, #0ea5e9 0%, #3b82f6 100%)',

        color: 'white',

        borderRadius: '12px'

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





  const handleLogin = () => {

    setShowAuthModal(true);

  };



  // Add this new function after handleLogin:

  const handleLoginSuccess = (userData, token) => {
    // Save JWT token for API requests
    if (token) {
      localStorage.setItem('token', token);
    }

    const userToSave = {
      id: userData.id || userData._id,
      name: userData.name || userData.username,
      email: userData.email,
      avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name || 'User')}&background=random&color=fff`,
      role: userData.role || 'Member',
      joinDate: new Date().getFullYear().toString(),
      plan: userData.subscription?.planName || 'Basic'
    };

    setUser(userToSave);
    setIsAuthenticated(true);
    localStorage.setItem('user', JSON.stringify(userToSave));
    localStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {

    setUser(null);

    setIsAuthenticated(false);

    localStorage.removeItem('user');

    localStorage.removeItem('isAuthenticated');

    toast.success('Logged out successfully');

  };



  // Validate and apply coupon

  const applyCoupon = async () => {

    try {

      setCouponError('');



      if (!couponCode.trim() || cart.length === 0) {

        setCouponError('Please enter a coupon code');

        return;

      }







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

        toast.success(`Coupon applied! Saved ${getCurrencySymbol(currency)}${result.data.discountAmount.toFixed(2)}`, {

          icon: 'ðŸŽ‰',

          style: {

            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',

            color: 'white',

            borderRadius: '12px'

          }

        });

      } else {

        setCouponError(result.error);

        toast.error(result.error, { icon: 'âš ï¸' });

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

  // Add this function after your other cart functions (around line 1040)

  const openCart = () => {

    setCheckoutStep(1);

    setCartOpen(true);

  };

  const fetchDeliveryDetails = async (orderId, retryCount = 0) => {

    try {

      const token = localStorage.getItem('token');



      const response = await apiService.get(`/api/orders/${orderId}/deliver`);

      toast.dismiss();



      if (response.data.success) {

        const result = response.data;



        if (result.success && result.deliveryDetails && result.deliveryDetails.length > 0) {

          setDeliveryData({

            show: true,

            details: result.deliveryDetails,

            orderId: orderId

          });



          result.deliveryDetails.forEach(detail => {

            setPurchasedItems(prev => {

              if (prev.some(p => p._id === detail.productId)) return prev;

              return [...prev, {

                _id: detail.productId,

                name: detail.productName,

                purchaseDate: new Date(),

                credentials: detail.credentials,

                deliveredAt: detail.deliveredAt

              }];

            });

          });

        } else {

          // Retry if not ready

          if (retryCount < 3) {

            if (retryCount === 0) toast.loading('Verifying purchase & preparing delivery...');

            await new Promise(resolve => setTimeout(resolve, 1500));

            return fetchDeliveryDetails(orderId, retryCount + 1);

          }

          toast.error(result.error || 'Delivery processing. Please check "My Orders".');

        }

      } else {

        if (retryCount < 2) {

          await new Promise(resolve => setTimeout(resolve, 1000));

          return fetchDeliveryDetails(orderId, retryCount + 1);

        }

        toast.error(response.data.error || 'Failed to fetch delivery');

      }

    } catch (error) {

      console.error('âŒ Network error:', error);

      if (retryCount < 2) {

        await new Promise(resolve => setTimeout(resolve, 1000));

        return fetchDeliveryDetails(orderId, retryCount + 1);

      }

      toast.error('Unable to fetch delivery. Please try again.');

    }

  };



  const handleCheckout = async () => {

    if (!isAuthenticated) {

      toast.error('Please sign in to proceed');

      setShowAuthModal(true);

      return;

    }



    if (cart.length === 0) {

      toast.error('Cart is empty');

      return;

    }



    setCheckoutStep(2);



    try {

      const token = localStorage.getItem('token');



      let storeId = store._id;



      if (!storeId) {

        storeId = store.id || store.storeId;



        if (!storeId) {

          const savedStore = JSON.parse(localStorage.getItem('currentStore'));

          storeId = savedStore?._id || savedStore?.id;

        }

      }



      if (!storeId) {

        toast.error('Store information not found. Please refresh the page.');

        setCheckoutStep(1);

        return;

      }



      let customerData = {};



      if (user) {

        customerData = {

          name: user.name || 'Customer',

          email: user.email || 'customer@example.com',

          phone: user.phone || '',

          address: user.address || ''

        };

      } else {

        customerData = {

          name: 'Guest Customer',

          email: 'guest@example.com',

          phone: '',

          address: ''

        };

      }



      const orderItems = cart.map(item => {

        const price = currency === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0);

        return {

          productId: item._id || item.id,

          name: item.name || 'Product',

          price: price,

          quantity: item.quantity || 1,

          subtotal: price * (item.quantity || 1),

          image: item.images?.[0] || '',

          isDigital: item.isDigital !== false

        };

      });



      const orderData = {

        storeId: storeId,

        items: orderItems,

        customer: customerData,

        total: finalTotal > 0 ? finalTotal : cartTotal,

        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR'),

        paymentMethod: paymentMethod,

        coin: selectedCrypto || 'BTC',

        customer: customerData,

      };

      // setCurrency(orderData.currency); // Update currency state // This line was commented out in the original, keeping it commented.



      // Add coupon data if applicable

      if (appliedCoupon) {

        orderData.coupon = {

          code: appliedCoupon.code,

          discountAmount: couponDiscount,

          couponId: appliedCoupon._id || appliedCoupon.id

        };

      }







      const orderResponse = await apiService.post('/api/orders/create', orderData);



      const orderResult = orderResponse.data;





      if (!orderResult.success) {

        console.error('âŒ Order creation failed:', orderResult);

        toast.error('Failed to create order: ' + (orderResult.error || 'Unknown error'));

        setCheckoutStep(1);

        return;

      }



      if (paymentMethod === 'vip-card') {

        setVipOrderData({

          orderId: orderResult.data.orderId,

          amount: Math.round(finalTotal > 0 ? finalTotal : cartTotal),

          storeId: store._id || store.id || storeId,

          currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR')

        });

        setCheckoutStep(4);

        return;

      }



      if (paymentMethod === 'crypto') {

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

        return;

      }







      const paymentResponse = await apiService.post('/api/payments/razorpay/create', {

        orderId: orderResult.data.orderId || orderResult.orderId,

        amount: Math.round(finalTotal),

        storeId: storeId || store._id || store.id,

        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR')

      });



      const paymentResult = paymentResponse.data;





      if (!paymentResult.success) {

        console.error('âŒ Payment initialization failed:', paymentResult);

        toast.error('Payment initialization failed: ' + (paymentResult.error || 'Unknown error'));

        setCheckoutStep(1);

        return;

      }



      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {

        toast.error('Payment service unavailable');

        setCheckoutStep(1);

        return;

      }



      const options = {

        key: process.env.REACT_APP_RAZORPAY_KEY_ID || paymentResult.key || 'rzp_test_ROG7kfTcj6YdM3',

        amount: paymentResult.order.amount,

        currency: paymentResult.order.currency,

        name: store.storeName || 'AURA Digital Store',

        description: `Order ${orderResult.data.orderId || orderResult.orderId}`,

        order_id: paymentResult.order.id,

        handler: async function (paymentResponse) {





          toast.success('ðŸŽ‰ Payment successful! Processing your order...', {

            duration: 4000,

            icon: 'âœ…'

          });



          setCheckoutStep(3);



          // Verify payment

          try {

            const verifyResponse = await apiService.post('/api/payments/razorpay/verify', {

              razorpay_payment_id: paymentResponse.razorpay_payment_id,

              razorpay_order_id: paymentResponse.razorpay_order_id,

              razorpay_signature: paymentResponse.razorpay_signature

            });



            if (verifyResponse.status === 200) {



            }

          } catch (verifyError) {



          }



          // Update purchased items

          const newPurchases = cart.map(item => ({

            ...item,

            purchaseDate: new Date(),

            orderId: orderResult.data.orderId,

            paymentId: paymentResponse.razorpay_payment_id,

            downloadUrl: item.downloadUrl || `#`,

            status: 'completed'

          }));



          setPurchasedItems(prev => [...prev, ...newPurchases]);



          // Show success and fetch inventory

          toast.success('âœ… Payment successful! Fetching your inventory...', {

            icon: 'ðŸŽ‰',

            duration: 3000

          });



          // Wait a bit then fetch delivery
          setTimeout(() => {
            clearCart();
            setCartOpen(false);
            setCheckoutStep(1);
            // After successful payment, redirect to order history/downloads
            window.location.href = buildOrdersUrl(store?.storeSlug || storeSlug, store?.storeType || 'physical');
          }, 1000);

        },

        prefill: {

          name: customerData.name,

          email: customerData.email,

          contact: customerData.phone || '9999999999'

        },

        theme: {

          color: '#0ea5e9'

        },

        modal: {

          ondismiss: function () {



            toast.error('Payment cancelled');

            setCheckoutStep(1);

            setCheckoutStep(1);

          },

          escape: true,

          backdropclose: true

        },

        notes: {

          store: store.storeName || 'AURA Store',

          items: cart.length.toString()

        },

        readonly: {

          contact: false,

          email: false,

          name: false

        }

      };





      const razorpayInstance = new window.Razorpay(options);



      razorpayInstance.on('payment.failed', function (response) {

        console.error('âŒ Payment failed:', response.error);

        const errorMsg = response.error.description || 'Payment failed. Please try again.';

        toast.error(`Payment failed: ${errorMsg}`, {

          duration: 5000

        });

        setCheckoutStep(1);

      });



      razorpayInstance.open();



    } catch (error) {

      console.error('âŒ Checkout error:', error);

      toast.error('Checkout failed. Please try again.');

      setCheckoutStep(1);

    }

  };



  // Loading skeleton

  if (isLoading) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-blue-900/30 flex items-center justify-center">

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

            className="w-32 h-32 rounded-3xl bg-gradient-to-br from-cyan-500/20 via-blue-500/20 to-purple-500/20 backdrop-blur-xl border border-cyan-500/30 flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-cyan-500/20"

          >

            <Sparkles className="w-16 h-16 text-cyan-400" />

          </motion.div>

          <motion.h3

            animate={{ opacity: [0.5, 1, 0.5] }}

            transition={{ duration: 2, repeat: Infinity }}

            className="text-3xl font-light bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-4"

          >

            Loading AURA Experience

          </motion.h3>

          <p className="text-gray-400">Crafting your premium digital journey...</p>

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
    <div className={`min-h-screen bg-gray-950 text-white selection:bg-cyan-500/30 font-inter ${isBuilder ? 'builder-mode' : ''}`}>
      <FloatingParticles />

      {/* Premium Header */}

      <motion.header

        ref={headerRef}

        initial={{ y: -100 }}

        animate={{ y: 0 }}

        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled

          ? 'backdrop-blur-2xl bg-gray-900/80 border-b border-white/10 shadow-2xl'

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

                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-600 flex items-center justify-center shadow-2xl group-hover:shadow-cyan-500/30 transition-all duration-300 overflow-hidden">

                  {(storeLogo || propStore?.logoUrl || propStore?.logo) ? (

                    <img

                      src={getImageUrl(storeLogo || propStore?.logoUrl || propStore?.logo)}

                      alt="Store Logo"

                      className="w-full h-full object-cover"

                    />

                  ) : (

                    <Zap className="w-6 h-6 text-white" />

                  )}

                </div>

                <motion.div

                  className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-2xl blur opacity-0 group-hover:opacity-30 transition-opacity duration-500"

                  animate={{ rotate: 360 }}

                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}

                />

              </div>

              <div>

                <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">

                  {store.storeName || 'AURA DIGITAL'}

                </h1>

                <p className="text-xs text-gray-400 font-light">Premium Digital Assets</p>

              </div>

            </motion.div>



            {/* Navigation */}

            <nav className="hidden lg:flex items-center gap-8">

              {(isDigital
                ? ['Home', 'Explore', 'Premium', 'New', 'Collections', 'Creators', 'Orders']
                : ['Home', 'Explore', 'New', 'Collections', 'Creators', 'Orders']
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
                      }
                    } else {
                      scrollToSection(item);
                    }

                  }}

                  className="text-sm font-light text-gray-300 hover:text-cyan-300 relative group"

                  whileHover={{ y: -2 }}

                >

                  {item}

                  <span className="absolute -bottom-1 left-0 w-0 h-px bg-gradient-to-r from-cyan-400 to-blue-400 group-hover:w-full transition-all duration-300"></span>

                </motion.a>

              ))}

            </nav>



            {/* Actions */}

            <div className="flex items-center gap-3">

              {/* Search */}

              <motion.div whileHover={{ scale: 1.05 }} className="relative">

                <button

                  onClick={() => setSearchOpen(!searchOpen)}

                  className="p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-cyan-500/30 transition-all"

                >

                  <Search className="w-5 h-5" />

                </button>



                <AnimatePresence>

                  {searchOpen && (

                    <motion.div

                      initial={{ opacity: 0, y: 20, scale: 0.95 }}

                      animate={{ opacity: 1, y: 0, scale: 1 }}

                      exit={{ opacity: 0, y: 20, scale: 0.95 }}

                      className="absolute right-0 top-14 w-96 bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden"

                    >

                      <div className="p-3">

                        <input

                          ref={searchInputRef}

                          type="text"

                          value={searchQuery}

                          onChange={(e) => setSearchQuery(e.target.value)}

                          placeholder="Search premium assets..."

                          className="w-full px-4 py-3 bg-gray-800/50 border border-white/10 rounded-xl outline-none text-white placeholder-gray-400 focus:border-cyan-500/50"

                        />

                      </div>

                    </motion.div>

                  )}

                </AnimatePresence>

              </motion.div>



              {/* User */}

              {user ? (

                <motion.div whileHover={{ scale: 1.05 }} className="relative group">

                  <button className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all">

                    <div className="relative">

                      <img src={user.avatar} alt={user.name} className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-2 border-cyan-500/30 object-cover" />

                      <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-emerald-500 rounded-full border-2 border-gray-900"></div>

                    </div>

                    <div className="hidden lg:block text-left">

                      <p className="text-sm font-medium">{user.name.split(' ')[0]}</p>

                      <p className="text-xs text-cyan-400">{user.plan}</p>

                    </div>

                  </button>



                  <div className="absolute right-0 mt-2 w-64 bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">

                    <div className="p-4 border-b border-white/10">

                      <div className="flex items-center gap-3">

                        <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-xl" />

                        <div>

                          <p className="font-medium">{user.name}</p>

                          <p className="text-sm text-gray-400">{user.email}</p>

                        </div>

                      </div>

                    </div>

                    <div className="p-2">

                      <button className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 text-gray-300">

                        <Settings className="w-4 h-4" />

                        <span>Settings</span>

                      </button>

                    {!isDigital && (
                      <CartNavbarItem 
                        storeSlug={store?.storeSlug || storeSlug} 
                        storeType={store?.storeType}
                        variant="modern" 
                      />
                    )}
                    <OrdersNavbarItem 
                      user={user} 
                      storeSlug={store?.storeSlug || storeSlug} 
                      storeType={store?.storeType}
                      variant="dark" 
                    />

                      <button onClick={handleLogout} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-500/10 text-red-400">

                        <LogOut className="w-4 h-4" />

                        <span>Logout</span>

                      </button>

                    </div>

                  </div>

                </motion.div>

              ) : (

                <motion.button

                  onClick={() => setShowAuthModal(true)}

                  whileHover={{ scale: 1.05 }}

                  whileTap={{ scale: 0.95 }}

                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-medium hover:shadow-2xl hover:shadow-cyan-500/25 transition-all"

                >

                  Sign In

                </motion.button>

              )}



              {/* Cart - Only for Digital Stores (Drawer Flow) */}
              {isDigital && (
                <motion.button
                  onClick={() => setCartOpen(true)}
                  whileHover={{ scale: 1.05 }}
                  className="relative p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:border-cyan-500/30 transition-all"
                >
                  <ShoppingCart className="w-5 h-5" />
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

                <Menu className="w-5 h-5" />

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

              className="lg:hidden bg-gray-900/95 backdrop-blur-xl border-b border-white/10"

            >

              <div className="max-w-7xl mx-auto px-4 py-6">

                <div className="space-y-2">

                  {(isDigital
                    ? ['Home', 'Explore', 'Premium', 'New', 'Collections', 'Creators', 'Orders']
                    : ['Home', 'Explore', 'New', 'Collections', 'Creators', 'Orders']
                  ).map((item) => (

                    <a

                      key={item}

                      href="#"

                      className="block py-3 px-4 font-light text-gray-300 hover:text-cyan-300 hover:bg-white/5 rounded-xl transition-colors"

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

      </motion.header>

      {/* Hero Section */}

      {(() => {

        const { settings, isVisible } = getSectionData('hero', 'hero', {

          alignment: 'center',

          textColor: '#ffffff'

        });

        if (!isVisible && !isBuilder) return null;

        return (

          <BuilderSection id="hero" type="hero" isBuilder={isBuilder}>

            <div id="home" className={`relative min-h-screen pt-20 overflow-hidden ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="absolute inset-0">

                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-blue-500/5 to-purple-500/5"></div>

                {settings.backgroundImage || store?.banner ? (
                  <img
                    src={settings.backgroundImage || getImageUrl(store.banner)}
                    alt="Store Banner"
                    className="w-full h-full object-cover opacity-20"
                  />

                ) : (

                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent"></div>

                )}

              </div>



              <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 lg:py-48">

                <div className="grid lg:grid-cols-2 gap-16 items-center">

                  {/* Hero Content */}

                  <motion.div

                    initial={{ opacity: 0, x: -50 }}

                    animate={{ opacity: 1, x: 0 }}

                    transition={{ duration: 0.8 }}

                    className="text-center lg:text-left"

                  >

                    <motion.div

                      initial={{ opacity: 0, y: 20 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.2 }}

                      className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-sm rounded-full border border-cyan-500/20 mb-6"

                    >

                      <Sparkles className="w-4 h-4 text-cyan-400" />

                      <span className="text-sm font-medium text-cyan-300">{settings.subtitle || 'PREMIUM DIGITAL ECOSYSTEM'}</span>

                    </motion.div>



                    <motion.h1

                      initial={{ opacity: 0, y: 20 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.4 }}

                      className="text-6xl lg:text-8xl font-light mb-8 leading-tight"

                    >

                      <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">

                        {settings.title || store?.storeName?.toUpperCase() || 'AURA'}

                      </span>

                    </motion.h1>



                    <motion.p

                      initial={{ opacity: 0, y: 20 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.6 }}

                      className="text-xl text-gray-300 mb-12 max-w-2xl"

                    >

                      {settings.subtitle || store?.shortDescription || store?.description || 'Curated collection of premium digital assets for the modern creator. Experience unparalleled quality and seamless workflow integration.'}

                    </motion.p>



                    <motion.div

                      initial={{ opacity: 0, y: 20 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ delay: 0.8 }}

                      className="flex flex-col sm:flex-row gap-4"

                    >

                      <motion.button

                        whileHover={{ scale: 1.05 }}

                        whileTap={{ scale: 0.95 }}

                        onClick={() => setSelectedCategory('All')}

                        className="group px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-medium text-lg hover:shadow-2xl hover:shadow-cyan-500/30 transition-all duration-300"

                      >

                        <span className="flex items-center justify-center gap-3">

                          {settings.buttonText || 'Explore Collection'}

                          <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />

                        </span>

                      </motion.button>



                      <motion.button

                        whileHover={{ scale: 1.05 }}

                        whileTap={{ scale: 0.95 }}

                        className="px-8 py-4 bg-white/5 backdrop-blur-sm text-white rounded-2xl font-medium text-lg border border-white/10 hover:border-cyan-500/30 hover:bg-white/10 transition-all duration-300"

                      >

                        View Showcase

                      </motion.button>

                    </motion.div>



                    {/* Stats */}

                    <motion.div

                      initial={{ opacity: 0 }}

                      animate={{ opacity: 1 }}

                      transition={{ delay: 1 }}

                      className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-8"

                    >

                      {[

                        { value: '25K+', label: 'Creators', color: 'from-cyan-500 to-blue-500' },

                        { value: '4.9', label: 'Rating', color: 'from-emerald-500 to-green-500' },

                        { value: '98%', label: 'Satisfaction', color: 'from-violet-500 to-purple-500' },

                        { value: '150K+', label: 'Downloads', color: 'from-pink-500 to-rose-500' }

                      ].map((stat, index) => (

                        <div key={index} className="text-center">

                          <div className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-2`}>

                            {stat.value}

                          </div>

                          <div className="text-sm text-gray-400">{stat.label}</div>

                        </div>

                      ))}

                    </motion.div>

                  </motion.div>



                  {/* Hero Visual */}

                  <motion.div

                    initial={{ opacity: 0, x: 50, scale: 0.9 }}

                    animate={{ opacity: 1, x: 0, scale: 1 }}

                    transition={{ duration: 0.8, delay: 0.3 }}

                    className="relative"

                  >

                    <div className="relative">

                      {/* Main showcase */}

                      <div className="relative backdrop-blur-xl bg-white/5 rounded-3xl p-8 border border-white/10 shadow-2xl">

                        <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-xl">

                          <span className="text-white font-bold text-xs">TRENDING</span>

                        </div>



                        <div className="h-72 mb-6 rounded-2xl overflow-hidden relative group">

                          <img

                            src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSiozQi2eciP7nEurbXmJG2NToNFMjsEYC_lQ&s'

                            alt="Premium UI"

                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"

                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 to-transparent"></div>

                        </div>



                        <div className="flex items-start justify-between mb-4">

                          <div>

                            <h3 className="text-2xl font-medium mb-2">Welcome to {store?.storeName?.split(' ')[0]?.toUpperCase() || 'NEON'}</h3>

                            <p className="text-gray-400">Welcome To The Best Digital Store. The {store?.storeName?.split(' ')[0]?.toUpperCase() || 'NEON'} is a one-stop destination for all your digital needs.</p>

                          </div>

                          <div className="flex items-center gap-1">

                            <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />

                            <span className="font-medium">4.9</span>

                          </div>

                        </div>



                        <div className="flex items-center justify-between">

                          <div>

                            <span className="text-3xl font-bold">{getCurrencySymbol(currency)}249</span>

                            <span className="text-gray-400 line-through ml-2">{getCurrencySymbol(currency)}499</span>

                          </div>

                          <button className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg">

                            Preview

                          </button>

                        </div>

                      </div>



                      {/* Floating cards */}

                      <motion.div

                        animate={{ y: [0, -15, 0] }}

                        transition={{ duration: 3, repeat: Infinity }}

                        className="absolute -bottom-6 -left-6 w-40 h-40 backdrop-blur-xl bg-white/5 rounded-2xl p-4 border border-white/10 shadow-xl"

                      >

                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center mb-3">

                          <Palette className="w-5 h-5" />

                        </div>

                        <p className="text-white text-sm font-medium">UI Kits</p>

                        <p className="text-gray-400 text-xs">Premium assets</p>

                      </motion.div>



                      <motion.div

                        animate={{ y: [0, 15, 0] }}

                        transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}

                        className="absolute -top-6 -right-6 w-40 h-40 backdrop-blur-xl bg-white/5 rounded-2xl p-4 border border-white/10 shadow-xl"
                      >
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center mb-3">
                          <Box className="w-5 h-5" />
                        </div>
                        <p className="text-white text-sm font-medium">3D Assets</p>
                        <p className="text-gray-400 text-xs">Cool models</p>
                      </motion.div>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </BuilderSection>
        );
      })()}

      {/* Long Description Section */}
      {
        store?.description && (
          <div id="about" className="py-20 relative">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center backdrop-blur-xl bg-white/5 rounded-3xl p-12 border border-white/10"
              >
                <h2 className="text-4xl font-light mb-6 text-white">About {store.storeName || 'Our Store'}</h2>
                <p className="text-lg text-gray-300 leading-relaxed whitespace-pre-line">
                  {store.description}
                </p>
              </motion.div>
            </div>
          </div>
        )
      }

      {/* Categories */}
      {
        (() => {

          const { settings, isVisible } = getSectionData('features', 'features', {});

          if (!isVisible && !isBuilder) return null;

          return (

            <BuilderSection id="features" type="features" isBuilder={isBuilder}>

              <div id="explore" className={`py-32 relative ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <div className="text-center mb-16">

                    <motion.h2

                      initial={{ opacity: 0, y: 20 }}

                      whileInView={{ opacity: 1, y: 0 }}

                      viewport={{ once: true }}

                      className="text-5xl font-light mb-6"

                    >

                      <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">

                        Premium

                      </span>

                      <span className="text-white"> Collections</span>

                    </motion.h2>

                    <p className="text-xl text-gray-400 max-w-3xl mx-auto">

                      Handpicked digital assets organized for your creative workflow

                    </p>

                  </div>



                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">

                    {categories.slice(0, 5).map((category, index) => (

                      <motion.button

                        key={category.name}

                        initial={{ opacity: 0, y: 30 }}

                        whileInView={{ opacity: 1, y: 0 }}

                        viewport={{ once: true }}

                        transition={{ delay: index * 0.1 }}

                        whileHover={{ y: -10 }}

                        onClick={() => setSelectedCategory(category.name)}

                        className={`group relative p-6 rounded-2xl text-left transition-all duration-500 ${selectedCategory === category.name

                          ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30'

                          : 'bg-white/5 backdrop-blur-sm border border-white/10 hover:border-cyan-500/30'

                          }`}

                      >

                        <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}></div>

                        <div className="relative z-10">

                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-4 shadow-lg`}>

                            {category.icon}

                          </div>

                          <h3 className="font-medium text-white mb-2">{category.name}</h3>

                          <p className="text-sm text-gray-400">{category.count} assets</p>

                        </div>

                      </motion.button>

                    ))}

                  </div>



                  {/* View all button */}

                  <motion.div

                    initial={{ opacity: 0 }}

                    whileInView={{ opacity: 1 }}

                    viewport={{ once: true }}

                    className="text-center mt-12"

                  >

                    <button

                      onClick={() => setShowAllProducts(!showAllProducts)}

                      className="px-8 py-4 bg-white/5 backdrop-blur-sm text-white rounded-2xl font-medium border border-white/10 hover:border-cyan-500/30 transition-all duration-300 inline-flex items-center gap-3"

                    >

                      {showAllProducts ? 'Show Less' : `View All ${filteredProducts.length} Products`}

                      <ChevronRight className="w-5 h-5" />

                    </button>

                  </motion.div>

                </div>

              </div>

            </BuilderSection>

          );

        })()
      }



      {/* Products Section */}

      {
        (() => {

          const { settings, isVisible } = getSectionData('products', 'product-grid', {

            title: 'Featured Assets',

            columns: 4

          });

          if (!isVisible && !isBuilder) return null;

          return (

            <BuilderSection id="products" type="product-grid" isBuilder={isBuilder}>

              <div className={`py-32 relative ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  {/* Section Header */}

                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-16">

                    <div>

                      <h2 className="text-4xl font-light text-white mb-4">
                        {(() => {
                          const title = settings.title || 'Featured Assets';
                          const words = title.split(' ');
                          const firstWord = words[0];
                          const restWords = words.slice(1).join(' ');

                          return (
                            <>
                              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                                {firstWord}
                              </span>
                              {restWords && <span className="text-white"> {restWords}</span>}
                            </>
                          );
                        })()}
                      </h2>

                      <p className="text-gray-400">Premium digital assets curated for professionals</p>

                    </div>



                    <div className="flex flex-wrap items-center gap-4">

                      {/* View Toggle */}

                      <div className="flex bg-white/5 backdrop-blur-sm rounded-xl p-1 border border-white/10">

                        <button

                          onClick={() => setViewMode('grid')}

                          className={`p-2.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-cyan-500/20 text-cyan-300' : 'text-gray-400 hover:text-white'}`}

                        >

                          <Grid className="w-5 h-5" />

                        </button>

                        <button

                          onClick={() => setViewMode('list')}

                          className={`p-2.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-cyan-500/20 text-cyan-300' : 'text-gray-400 hover:text-white'}`}

                        >

                          <List className="w-5 h-5" />

                        </button>

                      </div>



                      {/* Sort */}

                      <select

                        value={sortBy}

                        onChange={(e) => setSortBy(e.target.value)}

                        className="px-4 py-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 text-white focus:outline-none focus:border-cyan-500/50"

                      >

                        <option value="featured">Featured</option>

                        <option value="trending">Trending</option>

                        <option value="newest">Newest</option>

                        <option value="price-low">Price: Low to High</option>

                        <option value="price-high">Price: High to Low</option>

                        <option value="rating">Highest Rated</option>

                      </select>



                      {/* Filter Button */}

                      <button

                        onClick={() => setShowFilters(!showFilters)}

                        className="px-4 py-3 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 text-white hover:border-cyan-500/30 transition-colors flex items-center gap-2"

                      >

                        <Filter className="w-5 h-5" />

                        <span className="font-medium">Filters</span>

                      </button>

                    </div>

                  </div>



                  {/* Products Grid */}

                  {viewMode === 'grid' && (

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                      {(showAllProducts ? filteredProducts : filteredProducts.slice(0, 8)).map((product, index) => (

                        <motion.div

                          key={product._id}

                          initial={{ opacity: 0, y: 30 }}

                          whileInView={{ opacity: 1, y: 0 }}

                          viewport={{ once: true }}

                          transition={{ delay: index * 0.1 }}

                          whileHover={{ y: -8 }}

                          onMouseEnter={() => setHoveredProduct(product._id)}

                          onMouseLeave={() => setHoveredProduct(null)}

                          className="group relative backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 overflow-hidden hover:border-cyan-500/30 transition-all duration-500"

                        >

                          {/* Product Image */}

                          <div className="relative h-48 overflow-hidden">

                            <img

                              src={getProductImages(product.images)[0]}

                              alt={product.name}

                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"

                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent"></div>



                            {/* Badges */}

                            <div className="absolute top-4 left-4 flex gap-2">

                              {product.onSale && (

                                <span className="px-3 py-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold rounded-full">

                                  SALE

                                </span>

                              )}

                              {product.featured && (

                                <span className="px-3 py-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-bold rounded-full">

                                  FEATURED

                                </span>

                              )}

                              {product.inventory?.type !== 'none' && (

                                <span className="px-3 py-1 bg-gradient-to-r from-emerald-500 to-green-500 text-white text-xs font-bold rounded-full">

                                  STOCK: {product.stock || 'âˆž'}

                                </span>

                              )}

                            </div>



                            {/* Quick Actions */}

                            <div className={`absolute top-4 right-4 flex flex-col gap-2 transition-all duration-300 ${hoveredProduct === product._id ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'

                              }`}>

                              <button

                                onClick={(e) => handleLike(product._id, e)}

                                className="p-2.5 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors group/heart flex items-center gap-1.5"

                                title="Like this product"

                              >

                                <Heart className={`w-4 h-4 transition-colors ${product.likes > 0 ? 'text-pink-500 fill-pink-500' : 'text-white group-hover/heart:text-pink-500'}`} />

                                <span className="text-xs font-bold text-white/90">{product.likes || 0}</span>

                              </button>

                              <button

                                onClick={() => setSelectedProduct(product)}

                                className="p-2.5 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-colors"

                              >

                                <Eye className="w-4 h-4 text-white" />

                              </button>

                            </div>

                          </div>



                          {/* Product Info */}

                          <div className="p-6">

                            <div className="flex items-start justify-between mb-3">

                              <div>

                                <h3 className="font-medium text-white mb-1">{product.name}</h3>

                                <p className="text-sm text-gray-400">{product.category}</p>

                              </div>

                              <div className="flex items-center gap-1">

                                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />

                                <span className="text-sm font-medium">{(product.rating || 0).toFixed(1)}</span>

                                <span className="text-xs text-gray-500 ml-1">({product.likes || 0} reviews)</span>

                              </div>

                            </div>



                            <p className="text-gray-300 text-sm mb-4 line-clamp-2">{product.shortDescription}</p>



                            {/* Creator */}

                            <div className="flex items-center gap-2 mb-4">

                              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-violet-500 to-purple-500"></div>

                              <span className="text-sm text-gray-400">{product.creator?.name || 'Store Owner'}</span>

                              {product.creator?.verified && (

                                <BadgeCheck className="w-4 h-4 text-cyan-400" />

                              )}

                            </div>



                            {/* Price & Actions */}

                            <div className="flex items-center justify-between">

                              <div>

                                <div className="text-2xl font-bold text-white mb-2">

                                  {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                  {product.currencyPreference === 'USD'

                                    ? (product.priceUSD || product.price || 0).toFixed(2)

                                    : (product.price || product.priceUSD || 0).toFixed(2)}

                                </div>

                              </div>

                              {(product.comparePrice || product.comparePriceUSD) && (

                                <div className="text-sm text-gray-400 line-through">

                                  {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                  {(product.currencyPreference === 'USD'

                                    ? (product.comparePriceUSD || product.comparePrice || 0)

                                    : (product.comparePrice || product.comparePriceUSD || 0)).toFixed(2)}

                                </div>

                              )}

                            </div>

                            <button

                              onClick={() => addToCart(product)}

                              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"

                            >

                              Add to Cart

                            </button>

                          </div>



                          {/* Hover Effect */}

                          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                        </motion.div>

                      ))}

                    </div>

                  )}



                  {viewMode === 'list' && (

                    <div className="flex flex-col gap-6">

                      {(showAllProducts ? filteredProducts : filteredProducts.slice(0, 8)).map((product, index) => (

                        <motion.div

                          key={product._id}

                          initial={{ opacity: 0, x: -30 }}

                          whileInView={{ opacity: 1, x: 0 }}

                          viewport={{ once: true }}

                          transition={{ delay: index * 0.1 }}

                          className="group relative flex flex-col md:flex-row backdrop-blur-xl bg-white/5 rounded-2xl border border-white/10 overflow-hidden hover:border-cyan-500/30 transition-all duration-500"

                        >

                          {/* Product Image */}

                          <div className="relative w-full md:w-64 h-48 md:h-64 overflow-hidden shrink-0">

                            <img

                              src={getProductImages(product.images)[0]}

                              alt={product.name}

                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"

                            />

                            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent"></div>

                          </div>



                          {/* Product Info */}

                          <div className="flex-1 p-8 flex flex-col">

                            <div className="flex items-start justify-between mb-4">

                              <div>

                                <h3 className="text-2xl font-medium text-white mb-2">{product.name}</h3>

                                <div className="flex items-center gap-4 text-sm text-gray-400">

                                  <span>{product.category}</span>

                                  <span className="flex items-center gap-1">

                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />

                                    <span className="text-white font-medium">{(product.rating || 0).toFixed(1)}</span>

                                    <span className="text-gray-500">({product.likes || 0} reviews)</span>

                                  </span>

                                </div>

                              </div>

                              <div className="text-3xl font-bold text-white">

                                {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                {product.currencyPreference === 'USD'

                                  ? (product.priceUSD || product.price || 0).toFixed(2)

                                  : (product.price || product.priceUSD || 0).toFixed(2)}

                              </div>

                            </div>



                            <p className="text-gray-400 text-lg mb-6 line-clamp-2 max-w-2xl">{product.shortDescription}</p>



                            <div className="flex items-center justify-between mt-auto">

                              <div className="flex items-center gap-6">

                                <div className="flex items-center gap-2">

                                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-violet-500 to-purple-500"></div>

                                  <span className="text-gray-300 font-medium">{product.creator?.name || 'Store Owner'}</span>

                                </div>

                              </div>



                              <div className="flex gap-4">

                                <button

                                  onClick={(e) => {

                                    e.stopPropagation();

                                    toggleWishlist(product);

                                  }}

                                  className="p-3.5 bg-white/5 rounded-2xl hover:bg-white/10 transition-all hover:scale-110 active:scale-95 group"

                                >

                                  <Heart className="w-6 h-6 text-white group-hover/heart:text-pink-500 group-hover:fill-pink-500 transition-colors" />

                                </button>

                                <button

                                  onClick={() => addToCart(product)}

                                  className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-medium hover:shadow-2xl hover:shadow-cyan-500/30 transition-all hover:scale-105 active:scale-95"

                                >

                                  Add to Cart

                                </button>

                              </div>

                            </div>

                          </div>

                          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>

                        </motion.div>

                      ))}

                    </div>
                  )}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="text-center mt-16"
                  >
                    <button
                      onClick={() => setSelectedCategory('All')}
                      className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-2xl font-medium hover:shadow-2xl hover:shadow-cyan-500/30 transition-all duration-300 inline-flex items-center gap-3 group"
                    >
                      View All Assets
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                    </button>
                  </motion.div>
                </div>
              </div>
            </BuilderSection>
          );
        })()
      }

      {/* Features */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('features-2', 'features', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="features-2" type="features" isBuilder={isBuilder}>
              <div className="py-32 relative">

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <div className="text-center mb-16">

                    <h2 className="text-5xl font-light text-white mb-6">

                      Why <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{store.storeName || 'AURA DIGITAL'}</span>

                    </h2>

                    <p className="text-xl text-gray-400 max-w-3xl mx-auto">

                      Premium experience for modern creators

                    </p>

                  </div>



                  <div className="grid md:grid-cols-3 gap-8">

                    {[

                      {

                        icon: <ShieldCheck className="w-12 h-12" />,

                        title: 'Verified Quality',

                        description: 'Every asset undergoes rigorous quality checks',

                        features: ['Industry standards', 'Source files', 'Regular updates']

                      },

                      {

                        icon: <Rocket className="w-12 h-12" />,

                        title: 'Instant Delivery',

                        description: 'Access your assets immediately after purchase',

                        features: ['Cloud storage', 'Multiple formats', 'Lifetime access']

                      },

                      {

                        icon: <Users className="w-12 h-12" />,

                        title: 'Expert Support',

                        description: '24/7 support from industry professionals',

                        features: ['Technical assistance', 'Community access', 'Priority support']

                      }

                    ].map((feature, index) => (

                      <motion.div

                        key={index}

                        initial={{ opacity: 0, y: 30 }}

                        whileInView={{ opacity: 1, y: 0 }}

                        viewport={{ once: true }}

                        transition={{ delay: index * 0.1 }}

                        whileHover={{ y: -10 }}

                        className="relative backdrop-blur-xl bg-white/5 rounded-3xl p-8 border border-white/10 hover:border-cyan-500/30 transition-all duration-500"

                      >

                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mb-6">

                          <div className="text-cyan-400">{feature.icon}</div>

                        </div>

                        <h3 className="text-xl font-medium text-white mb-3">{feature.title}</h3>

                        <p className="text-gray-400 mb-6">{feature.description}</p>

                        <ul className="space-y-3">

                          {feature.features.map((item, i) => (

                            <li key={i} className="flex items-center gap-3 text-sm text-gray-300">

                              <div className="w-2 h-2 rounded-full bg-cyan-500"></div>

                              {item}

                            </li>

                          ))}

                        </ul>

                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </BuilderSection >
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

              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"

            />



            <motion.div

              initial={{ x: '100%' }}

              animate={{ x: 0 }}

              exit={{ x: '100%' }}

              transition={{ type: 'spring', damping: 30, stiffness: 200 }}

              className="fixed top-0 right-0 h-full w-full max-w-md z-50"

            >

              <div className="h-full flex flex-col backdrop-blur-2xl bg-gray-900/95 border-l border-white/10 shadow-2xl">

                {/* Header */}

                <div className="p-6 border-b border-white/10">

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-2xl font-medium text-white">Your Cart</h2>

                      <p className="text-sm text-gray-400 mt-1">

                        {cart.length} premium item{cart.length !== 1 ? 's' : ''}

                      </p>

                    </div>

                    <button

                      onClick={() => setCartOpen(false)}

                      className="p-2 hover:bg-white/5 rounded-xl transition-colors"

                    >

                      <X className="w-6 h-6 text-gray-400" />

                    </button>

                  </div>

                </div>



                {/* Content */}

                <div className="flex-1 overflow-y-auto p-6">

                  {cart.length === 0 ? (

                    <div className="text-center py-12">

                      <ShoppingCart className="w-24 h-24 text-gray-600 mx-auto mb-6" />

                      <h3 className="text-xl font-medium text-white mb-2">Your cart is empty</h3>

                      <p className="text-gray-400 mb-6">Add premium assets to get started</p>

                      <button

                        onClick={() => setCartOpen(false)}

                        className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg"

                      >

                        Browse Collection

                      </button>

                    </div>

                  ) : (

                    <div className="space-y-4">

                      {cart.map((item) => (

                        <div key={item._id} className="flex gap-4 p-4 bg-white/5 rounded-xl border border-white/10">

                          <img

                            src={getProductImages(item.images)[0]}

                            alt={item.name}

                            className="w-24 h-24 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 shadow-lg"

                          />

                          <div className="flex-1">

                            <h4 className="font-medium text-white mb-1">{item.name}</h4>

                            <p className="text-sm text-gray-400">

                              {currency === 'USD' ? '$' : getCurrencySymbol(currency)}

                              {(currency === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0)).toFixed(2)} each

                            </p>

                            <div className="flex items-center justify-between mt-3">

                              <div className="flex items-center gap-2">

                                <button

                                  onClick={() => updateQuantity(item._id, item.quantity - 1)}

                                  className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center bg-white/5 rounded-lg hover:bg-white/10 transition-colors"

                                >

                                  <Minus className="w-4 h-4 text-gray-400" />

                                </button>

                                <span className="w-8 text-center font-medium text-white">{item.quantity}</span>

                                <button

                                  onClick={() => updateQuantity(item._id, item.quantity + 1)}

                                  className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center bg-white/5 rounded-lg hover:bg-white/10 transition-colors"

                                >

                                  <Plus className="w-4 h-4 text-gray-400" />

                                </button>

                              </div>

                              <div className="font-medium text-white">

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



                {/* Footer - WITH COUPON INPUT */}

                {cart.length > 0 && checkoutStep === 1 && (

                  <div className="p-6 border-t border-white/10 space-y-4">

                    {/* Total Balance info (not subtotal) */}





                    {/* COUPON SECTION */}

                    <div className="space-y-3">

                      <div className="text-sm text-gray-400">Have a coupon code?</div>

                      <div className="flex gap-2">

                        <input

                          type="text"

                          value={couponCode}

                          onChange={(e) => setCouponCode(e.target.value.toUpperCase())}

                          placeholder="Enter coupon code"

                          className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-500/50"

                          disabled={!!appliedCoupon}

                        />

                        {appliedCoupon ? (

                          <button

                            onClick={removeCoupon}

                            className="px-4 py-3 bg-red-500/20 text-red-300 rounded-xl font-medium hover:bg-red-500/30 transition-colors"

                          >

                            Remove

                          </button>

                        ) : (

                          <button

                            onClick={applyCoupon}

                            className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium hover:opacity-90 transition-opacity"

                          >

                            Apply

                          </button>

                        )}

                      </div>

                      {couponError && (

                        <p className="text-red-400 text-sm mt-1">{couponError}</p>

                      )}

                      {appliedCoupon && (

                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">

                          <p className="text-emerald-300 text-sm flex items-center gap-2">

                            <CheckCircle className="w-4 h-4" />

                            <span className="font-bold">{appliedCoupon.code}</span> applied!

                            Saved {getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}

                          </p>

                        </div>

                      )}

                    </div>



                    {/* Discount Display */}

                    {appliedCoupon && couponDiscount > 0 && (

                      <div className="flex justify-between text-emerald-300">

                        <span>Discount ({appliedCoupon.code})</span>

                        <span>{getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}</span>

                      </div>

                    )}



                    {/* Total */}

                    <div className="flex justify-between text-lg font-medium text-white pt-3 border-t border-white/10">

                      <span>Total</span>

                      <span>{getCurrencySymbol(currency)}{finalTotal.toFixed(2)}</span>

                    </div>



                    {/* Payment Method Selection */}

                    <div className="space-y-3 pt-3">

                      <p className="text-sm text-gray-400">Select Payment Method</p>

                      <div className="grid grid-cols-2 gap-3">

                        {/* Razorpay / UPI */}
                        {store?.settings?.paymentSettings?.enableUpi !== false && (
                          <button
                            onClick={() => setPaymentMethod('razorpay')}
                            className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${paymentMethod === 'razorpay'
                              ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                              }`}
                          >
                            <CreditCard className="w-5 h-5" />
                            <span className="text-xs font-medium">Razorpay (UPI/Cards)</span>
                          </button>
                        )}

                        {/* Crypto */}
                        {store?.settings?.paymentSettings?.enableCrypto && (
                          <button
                            onClick={() => setPaymentMethod('crypto')}
                            className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${paymentMethod === 'crypto'
                              ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                              }`}
                          >
                            <Bitcoin className="w-5 h-5" />
                            <span className="text-xs font-medium">Crypto</span>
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

                      </div>

                    </div>



                    {/* Checkout Button */}

                    <button

                      onClick={handleCheckout}

                      className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium hover:shadow-xl hover:shadow-cyan-500/25 transition-all"

                    >

                      Proceed to Checkout ({getCurrencySymbol(currency)}{finalTotal.toFixed(2)})

                    </button>



                    <p className="text-center text-sm text-gray-400">

                      ðŸ”’ Secure checkout â€¢ Instant digital delivery

                    </p>

                  </div>

                )}

                {checkoutStep === 2 ? (

                  <div className="mt-6 p-6 bg-gray-800/50 rounded-2xl border border-white/10 text-center">

                    <motion.div

                      animate={{ rotate: 360 }}

                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}

                      className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4"

                    />

                    <p className="text-gray-300 font-bold">Redirecting to Payment Gateway...</p>

                    <p className="text-gray-500 text-sm mt-2">Please do not close this window.</p>

                  </div>

                ) : checkoutStep === 4 && vipOrderData ? (

                  <div className="p-4 bg-gray-800/50 rounded-xl border border-white/10">

                    <h3 className="text-lg font-bold mb-4 text-white">

                      Pay with VIP Card

                    </h3>

                    <VIPCardPayment

                      amount={vipOrderData.amount}

                      currency={vipOrderData.currency}

                      storeId={vipOrderData.storeId}

                      orderId={vipOrderData.orderId}

                      onSuccess={async () => {

                        console.log('ðŸŽ‰ VIP Payment Success Handler Triggered');

                        toast.success('Payment successful! Processing...');



                        try {

                          // 1. Mark as processing success (Load "Processing" view)

                          setCheckoutStep(3);



                          // 2. Clear cart locally

                          setCart([]);



                          // 3. Fetch items (with retry logic)

                          console.log('Calling fetchDeliveryDetails for order:', vipOrderData.orderId);

                          await fetchDeliveryDetails(vipOrderData.orderId);



                          // 4. Close cart and reset step after a short delay

                          setTimeout(() => {

                            setCartOpen(false);

                            setCheckoutStep(1);

                            setShowDownloads(true);

                          }, 1500);

                        } catch (err) {

                          console.error('âŒ Error in VIP onSuccess handler:', err);

                          toast.error('Payment verified but display failed. Check "My Orders".');

                        }

                      }}

                      onError={(msg) => toast.error(msg)}

                    />

                  </div>

                ) : (

                  <div className="text-center py-8">

                    <p className="text-gray-400">Order processing...</p>

                  </div>

                )}

              </div>

            </motion.div>

          </>

        )}

      </AnimatePresence>}



      {/* Floating Action Buttons */}

      <div className="fixed bottom-8 right-8 z-40 flex flex-col gap-3">

        {isDigital && (

          <motion.button

            whileHover={{ scale: 1.1 }}

            whileTap={{ scale: 0.9 }}

            onClick={() => setCartOpen(true)}

            className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-500 text-white rounded-2xl shadow-2xl flex items-center justify-center relative backdrop-blur-sm"

          >

            <ShoppingCart className="w-6 h-6" />

            {cart.length > 0 && (

              <span className="absolute -top-2 -right-2 w-6 h-6 bg-white text-cyan-600 text-xs rounded-full flex items-center justify-center font-bold border-2 border-cyan-600">

                {cart.length}

              </span>

            )}

          </motion.button>

        )}



        <motion.button

          whileHover={{ scale: 1.1 }}

          whileTap={{ scale: 0.9 }}

          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}

          className="w-14 h-14 bg-white/5 backdrop-blur-sm text-white rounded-2xl shadow-2xl flex items-center justify-center border border-white/10"

        >

          <ArrowUp className="w-6 h-6" />

        </motion.button>

      </div>



      {/* Downloads Modal */}

      {/* Orders Modal for Modern Theme */}

      <OrdersModal

        isOpen={showDownloads}

        onClose={() => setShowDownloads(false)}

        purchasedItems={purchasedItems}

        onBrowseProducts={() => {

          setShowDownloads(false);

          window.scrollTo({ top: 0, behavior: 'smooth' });

        }}

        onRefresh={() => {/* Refresh logic if applicable */ }}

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



      {/* Footer */}

      {
        (() => {

          const { settings, isVisible } = getSectionData('footer', 'footer', {});

          if (!isVisible && !isBuilder) return null;

          return (

            <BuilderSection id="footer" type="footer" isBuilder={isBuilder}>

              <footer className={`relative py-16 border-t border-white/10 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

                    <div>

                      <div className="flex items-center gap-3 mb-6">

                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">

                          <Zap className="w-6 h-6" />

                        </div>

                        <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">

                          {store.storeName || 'AURA'}

                        </span>

                      </div>

                      <p className="text-gray-400 mb-6">

                        Premium digital assets for the modern creator. Excellence delivered.

                      </p>

                      <div className="flex gap-4">

                        {store?.socialLinks?.facebook && (

                          <a

                            href={store.socialLinks.facebook}

                            target="_blank"

                            rel="noopener noreferrer"

                            className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-cyan-500/20 hover:border-cyan-500/30 border border-white/10 transition-all"

                          >

                            <Facebook className="w-5 h-5" />

                          </a>

                        )}

                        {store?.socialLinks?.instagram && (

                          <a

                            href={store.socialLinks.instagram}

                            target="_blank"

                            rel="noopener noreferrer"

                            className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-cyan-500/20 hover:border-cyan-500/30 border border-white/10 transition-all"

                          >

                            <Instagram className="w-5 h-5" />

                          </a>

                        )}

                        {store?.socialLinks?.twitter && (

                          <a

                            href={store.socialLinks.twitter}

                            target="_blank"

                            rel="noopener noreferrer"

                            className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-cyan-500/20 hover:border-cyan-500/30 border border-white/10 transition-all"

                          >

                            <Twitter className="w-5 h-5" />

                          </a>

                        )}

                        {store?.socialLinks?.linkedin && (

                          <a

                            href={store.socialLinks.linkedin}

                            target="_blank"

                            rel="noopener noreferrer"

                            className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-cyan-500/20 hover:border-cyan-500/30 border border-white/10 transition-all"

                          >

                            <Linkedin className="w-5 h-5" />

                          </a>

                        )}

                      </div>

                    </div>



                    {[

                      {

                        title: 'Products',

                        links: ['Design Systems', '3D Assets', 'UI Kits', 'Fonts', 'Templates', 'Plugins']

                      },

                      {

                        title: 'Company',

                        links: ['About', 'Careers', 'Press', 'Blog', 'Contact', 'Partners']

                      },

                      {

                        title: 'Support',

                        links: ['Help Center', 'Documentation', 'Community', 'API', 'Status', 'Security']

                      }

                    ].map((column, i) => (

                      <div key={i}>

                        <h4 className="font-medium text-white mb-4">{column.title}</h4>

                        <ul className="space-y-3">

                          {column.links.map((link, j) => (

                            <li key={j}>

                              <a href="#" className="text-gray-400 hover:text-cyan-300 transition-colors">

                                {link}

                              </a>

                            </li>

                          ))}

                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </footer>
            </BuilderSection>
          );
        })()
      }

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={handleLoginSuccess}
        theme="dark"
        storeSlug={store?.storeSlug || storeSlug}
      />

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

    </div >

  );

};



export default ModernTheme;
