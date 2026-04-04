import React, { useState, useEffect, useRef } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import { toast, Toaster } from 'react-hot-toast';

import AuthModal from '../AuthModal';

import { getImageUrl, getProductImages } from '../../utils/imageHelpers';

import apiService from '../../services/api';

import VIPCardPayment from '../checkout/VIPCardPayment';

import DeliveryModal from '../DeliveryModal';

import OrdersModal from '../OrdersModal';
import BuilderSection from '../builder/BuilderSection';

import {

  Search, ShoppingCart, Heart, Package, Star, Filter,

  Menu, X, ChevronRight, ChevronLeft, ChevronDown, Download, Eye,

  User, LogOut, Plus, Minus, Trash2, CreditCard, Globe,

  Lock, Unlock, ShoppingBag, Users, Shield, Clock, Zap,

  Sparkles, Award, TrendingUp, ArrowRight, ArrowLeft,

  Check, Play, Pause, Volume2, Share2, Bookmark, Copy,

  Maximize, Minimize, Settings, Gift, Tag, Bell, MessageCircle,

  Grid, List, Columns, Move, Repeat, Shuffle, Film, Tv, HelpCircle,

  Camera, Music, Palette, Cpu, Smartphone, Headphones,

  Gamepad, Battery, FileText, Database, Server, Terminal,

  Cloud, Wifi, Target, PieChart, LineChart, Activity,

  Crown, MoreVertical, Upload, Image, Type, Bold, Italic,

  AlignLeft, AlignCenter, AlignRight, Play as PlayIcon,

  Pause as PauseIcon, Mail, Phone, Instagram, Facebook,

  Twitter, Linkedin, Github, Youtube, Figma, Slack, Discord,

  Chrome, Apple, Windows, Linux, Android, Figma as FigmaIcon,

  Slack as SlackIcon, Discord as DiscordIcon, Chrome as ChromeIcon,

  Terminal as TerminalIcon, Database as DatabaseIcon,

  Server as ServerIcon, Cloud as CloudIcon, Wifi as WifiIcon,

  Battery as BatteryIcon, Cpu as CpuIcon, FileText as FileTextIcon,

  Image as ImageIcon, Music as MusicIcon, Film as FilmIcon,

  Camera as CameraIcon, Palette as PaletteIcon, Smartphone as SmartphoneIcon,

  Headphones as HeadphonesIcon, Gamepad as GamepadIcon,

  Users as UsersIcon, Shield as ShieldIcon, Clock as ClockIcon,

  Zap as ZapIcon, Sparkles as SparklesIcon, Award as AwardIcon,

  TrendingUp as TrendingUpIcon, ArrowRight as ArrowRightIcon,

  ArrowLeft as ArrowLeftIcon, Check as CheckIcon, Play as PlayIcon2,

  Volume2 as Volume2Icon, Share2 as Share2Icon, Bookmark as BookmarkIcon,

  Copy as CopyIcon, Maximize as MaximizeIcon, Minimize as MinimizeIcon,

  Settings as SettingsIcon, Gift as GiftIcon, Tag as TagIcon,

  Bell as BellIcon, MessageCircle as MessageCircleIcon,

  Grid as GridIcon, List as ListIcon, Columns as ColumnsIcon,

  Move as MoveIcon, Repeat as RepeatIcon, Shuffle as ShuffleIcon,

  Bitcoin, ExternalLink, Wallet, ShieldAlert, Truck, RefreshCw

} from 'lucide-react';

// Add these components right after the imports but before the main component



// Animated gradient background component

const AnimatedGradient = () => (

  <div className="absolute inset-0 overflow-hidden pointer-events-none">

    <div className="absolute -top-40 -right-40 w-80 h-80 bg-rose-500/20 rounded-full blur-3xl"></div>

    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl"></div>

    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-3xl"></div>

  </div>

);



// Floating particles for premium effect

const FloatingParticles = () => (

  <div className="absolute inset-0 pointer-events-none">

    {[...Array(20)].map((_, i) => (

      <motion.div

        key={i}

        className="absolute w-1 h-1 bg-white/30 rounded-full"

        initial={{

          x: Math.random() * 100 + '%',

          y: Math.random() * 100 + '%',

          scale: 0

        }}

        animate={{

          x: [null, Math.random() * 100 + '%'],

          y: [null, Math.random() * 100 + '%'],

          scale: [0, 1, 0],

          opacity: [0, 1, 0]

        }}

        transition={{

          duration: Math.random() * 4 + 3,

          repeat: Infinity,

          ease: "easeInOut"

        }}

      />

    ))}

  </div>

);



// Product card skeleton loader

const ProductSkeleton = () => (

  <div className="bg-gradient-to-br from-white/5 to-white/2 rounded-3xl p-6 animate-pulse backdrop-blur-sm">

    <div className="h-64 bg-gradient-to-br from-white/10 to-white/5 rounded-2xl mb-6"></div>

    <div className="h-4 bg-white/10 rounded w-3/4 mb-3"></div>

    <div className="h-3 bg-white/5 rounded w-1/2 mb-4"></div>

    <div className="flex justify-between">

      <div className="h-8 bg-white/10 rounded w-20"></div>

      <div className="h-10 bg-white/10 rounded w-24"></div>

    </div>

  </div>

);





const PortfolioTemplate = ({

  store: propStore,

  products: propProducts,

  categories: propCategories,

  cart: propCart,

  setCart: propSetCart,

  wishlist: propWishlist,

  setWishlist: propSetSetWishlist,

  cartOpen: propCartOpen,

  setCartOpen: propSetCartOpen,

  addToCart: propAddToCart,
  user: propUser,
  currency = 'INR',
  viewMode,
  setViewMode,
  isBuilder = false,
  overrides = {},
  globalStyles = {},
  ...props
}) => {
  // Helper for builder
  const getSectionData = (sectionId, sectionType, defaultSettings = {}) => {
    if (!isBuilder && overrides[sectionId]?.hidden) {
      return { isVisible: false, settings: defaultSettings };
    }
    return {
      isVisible: !overrides[sectionId]?.hidden,
      settings: { ...defaultSettings, ...overrides[sectionId]?.settings }
    };
  };

  // Helpers
  const getCurrencySymbol = (code) => {
    switch (code) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '₹';
    }
  };

  // Enhanced state management
  const [cart, setCart] = useState(propCart || []);
  const [cartTotal, setCartTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cartOpen, setCartOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [store, setStore] = useState({});
  const [storeStats, setStoreStats] = useState({});
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [sortBy, setSortBy] = useState('featured');
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [purchasedItems, setPurchasedItems] = useState([]);
  const [showDownloads, setShowDownloads] = useState(false);
  const [reviews, setReviews] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState('featured');
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // Payment and coupon states
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [finalTotal, setFinalTotal] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [vipOrderData, setVipOrderData] = useState(null);
  const [showCryptoPayment, setShowCryptoPayment] = useState(false);
  const [cryptoInvoiceUrl, setCryptoInvoiceUrl] = useState('');
  const [cryptoPaymentDetails, setCryptoPaymentDetails] = useState(null);
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');

  // Delivery state
  const [deliveryData, setDeliveryData] = useState({
    show: false,
    details: [],
    orderId: ''
  });

  const searchInputRef = useRef(null);
  const headerRef = useRef(null);

  // Helper function to get store ID
  const getStoreId = () => {
    return (
      store?._id ||
      store?.id ||
      props.storeId ||
      localStorage.getItem('currentStoreId') ||
      JSON.parse(localStorage.getItem('currentStore'))?._id
    );
  };


  const toggleWishlist = (product) => {
    // Legacy support
  };

  const handleLike = async (productId, e) => {
    e.stopPropagation();
    try {
      const updateProduct = (p) =>
        p._id === productId
          ? { ...p, likes: (p.likes || 0) + 1 }
          : p;

      setProducts(prev => prev.map(updateProduct));

      await apiService.post(`/api/products/${productId}/like`);
      toast.success('Thanks for the love! â¤ï¸');
    } catch (error) {
      console.error('Like error', error);
      toast.error('Failed to like product');
    }
  };

  // Cart functions
  const addToCart = async (product) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to cart');
      setShowAuthModal(true);
      return;
    }
    // console.log('Adding to cart:', product.name);

    // Check if product requires inventory and has stock
    if (product.hasInventory && product.inventoryCount <= 0) {
      toast.error('This product is out of stock');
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
      return [...prev, {
        ...product,
        quantity: 1,
        hasInventory: product.hasInventory || false
      }];
    });
    toast.success(`${product.name} added to cart!`);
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


  // Calculate cart total with coupon discount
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

  // Coupon validation
  const applyCoupon = async () => {
    if (!couponCode.trim() || cart.length === 0) {
      setCouponError('Please enter a coupon code');
      return;
    }

    try {
      const response = await apiService.post('/api/coupons/validate', {
        storeId: getStoreId(),
        code: couponCode,
        cartTotal: cartTotal
      });

      const result = response.data;

      if (result.success) {
        setAppliedCoupon(result.data.coupon);
        setCouponDiscount(result.data.discountAmount);
        setFinalTotal(result.data.finalAmount);
        setCouponError('');
        toast.success(`Coupon applied! Saved $${result.data.discountAmount.toFixed(2)}`);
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

  // Crypto Payment Handlers
  const handleCryptoPayment = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to pay with crypto');
      setShowAuthModal(true);
      return;
    }

    try {
      setCheckoutStep(2);
      await createCryptoInvoice();
    } catch (error) {
      console.error('Crypto payment error:', error);
      toast.error('Crypto payment failed');
      setCheckoutStep(1);
    }
  };

  const createCryptoInvoice = async () => {
    try {
      setIsLoading(true);
      const storeId = getStoreId();

      const orderItems = cart.map(item => ({
        productId: item._id,
        quantity: item.quantity,
        price: item.currencyPreference === 'USD' ? (item.priceUSD || 0) : (item.price || 0)
      }));

      const orderResponse = await apiService.post('/api/orders/create', {
        storeId: storeId,
        items: orderItems,
        total: finalTotal,
        paymentMethod: 'crypto',
        currency: 'USD',
        customer: {
          name: user?.name || 'Guest',
          email: user?.email || 'guest@example.com'
        }
      });

      const orderResult = orderResponse.data;
      if (!orderResult.success) throw new Error(orderResult.error || 'Order creation failed');

      const orderId = orderResult.data.orderId;

      // 2. Create NOWPayments Invoice
      const response = await apiService.post('/api/crypto/nowpayments/create', {
        orderId: orderId,
        pay_currency: selectedCrypto.toLowerCase()
      });

      const result = response.data;
      if (result.success && result.data.invoice_url) {
        toast.success('Redirecting to NOWPayments...');
        setTimeout(() => {
          window.location.href = result.data.invoice_url;
        }, 1000);
      } else {
        throw new Error(result.error || 'Failed to create invoice');
      }
    } catch (error) {
      console.error('Crypto invoice error:', error);
      toast.error(error.message);
      setCheckoutStep(1);
    } finally {
      setIsLoading(false);
    }
  };

  // checkCryptoPaymentStatus removed as we redirect to NOWPayments invoice and poll on confirmation page

  // Main checkout handler (Updated)
  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    if (!isAuthenticated) {
      toast.error('Please sign in to checkout');
      setShowAuthModal(true);
      return;
    }

    if (paymentMethod === 'crypto') {
      await handleCryptoPayment();
      return;
    }

    if (paymentMethod === 'vip-card') {
      setCheckoutStep(2);
      try {
        const token = localStorage.getItem('token');
        const storeId = getStoreId();

        if (!storeId) {
          toast.error('Store information not found. Please refresh the page.');
          setCheckoutStep(1);
          return;
        }

        const orderData = {
          storeId: storeId,
          items: cart.map(item => ({
            productId: item._id,
            quantity: item.quantity,
            price: item.currencyPreference === 'USD' ? (item.priceUSD || 0) : (item.price || 0)
          })),
          total: finalTotal,
          currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR'),
          paymentMethod: 'vip-card'
        };

        const orderResponse = await apiService.post('/api/orders/create', orderData);
        const orderResult = orderResponse.data;

        if (!orderResult.success) {
          throw new Error(orderResult.message || 'Order creation failed');
        }

        setVipOrderData({
          orderId: orderResult.data.orderId,
          amount: Math.round(finalTotal),
          storeId: storeId,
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

    // Razorpay flow
    setCheckoutStep(2);

    try {
      const token = localStorage.getItem('token');
      const storeId = getStoreId();

      if (!storeId) {
        toast.error('Store information not found. Please refresh the page.');
        setCheckoutStep(1);
        return;
      }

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
      const orderItems = cart.map(item => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
        image: item.images?.[0] || '',
        isDigital: true
      }));

      const orderData = {
        storeId: storeId,
        items: orderItems,
        customer: customerData,
        total: finalTotal,
        currency: currency || (cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR'),
        paymentMethod: paymentMethod,
        coin: paymentMethod === 'crypto' ? 'BTC' : undefined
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

      if (paymentMethod === 'crypto') {
        setCart([]);
        localStorage.removeItem('storeCart');
        setCryptoPaymentDetails(orderResult.data);
        setCheckoutStep(3);
        return;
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
        receipt: orderResult.data.orderId,
        storeId: storeId
      });

      const paymentResult = paymentResponse.data;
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
        theme: { color: '#8B5CF6' }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();

    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(error.message || 'Checkout failed');
      setCheckoutStep(1);
    }
  };

  // Payment verification (Updated)
  const verifyRazorpayPayment = async (paymentData, orderId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await apiService.post('/api/payments/razorpay/verify', {
        razorpay_order_id: paymentData.razorpay_order_id,
        razorpay_payment_id: paymentData.razorpay_payment_id,
        razorpay_signature: paymentData.razorpay_signature
      });

      const result = response.data;

      if (result.success) {
        setCheckoutStep(3);
        toast.success('Payment successful! Order confirmed.');

        // Try to assign inventory
        try {
          await apiService.post(`/api/orders/${orderId}/assign-inventory`, {
            storeId: getStoreId(),
            products: cart.map(item => ({ productId: item._id, quantity: item.quantity }))
          });
        } catch (e) {
          console.error('Inventory assignment error:', e);
        }

        setTimeout(() => {
          fetchDeliveryDetails(orderId);
        }, 1500);

        setTimeout(() => {
          clearCart();
          setCartOpen(false);
          setCheckoutStep(1);
          setShowDownloads(true);
        }, 3000);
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

  // Fetch delivery details (REAL INVENTORY CREDENTIALS)
  const fetchDeliveryDetails = async (orderId) => {
    try {
      // console.log('ðŸ“¦ Fetching delivery details for order:', orderId);
      const token = localStorage.getItem('token') || 'demo-token';

      const response = await apiService.get(`/api/orders/${orderId}/deliver`);

      if (response.data.success) {
        const result = response.data;

        if (result.success && result.deliveryDetails && result.deliveryDetails.length > 0) {


          // SHOW DELIVERY MODAL WITH REAL CREDENTIALS
          setDeliveryData({
            show: true,
            details: result.deliveryDetails,
            orderId: orderId
          });

          // Add to purchased items for Downloads tab - USE REAL CREDENTIALS
          const newPurchasedItems = result.deliveryDetails.map(detail => ({
            _id: detail.productId,
            name: detail.productName,
            purchaseDate: new Date(),
            credentials: detail.credentials || {}, // REAL CREDENTIALS FROM INVENTORY
            deliveredAt: new Date(),
            orderId: orderId,
            downloadUrl: detail.downloadUrl || '#',
            images: cart.find(item => item._id === detail.productId)?.images?.[0] || 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=400&h=300&fit=crop&q=80'
          }));

          setPurchasedItems(prev => [...prev, ...newPurchasedItems]);

          // Save to localStorage WITH REAL CREDENTIALS
          const existingDownloads = JSON.parse(localStorage.getItem('portfolio_downloads') || '[]');
          localStorage.setItem('portfolio_downloads', JSON.stringify([...existingDownloads, ...newPurchasedItems]));

          toast.success('ðŸŽ‰ Your files are ready! Check your credentials below.');

        } else {

          // If no credentials yet, don't show fallback - ask to wait
          toast.info('Inventory is being prepared. Please check your Orders section.');

          // Add items WITHOUT credentials (they'll be empty)
          const newPurchasedItems = cart.map(item => ({
            ...item,
            purchaseDate: new Date(),
            credentials: {}, // EMPTY - will be filled later
            deliveredAt: null,
            orderId: orderId,
            downloadUrl: item.downloadUrl || `https://example.com/download/${item._id}`,
            images: item.images?.[0] || 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=400&h=300&fit=crop&q=80'
          }));

          setPurchasedItems(prev => [...prev, ...newPurchasedItems]);
          const existingDownloads = JSON.parse(localStorage.getItem('portfolio_downloads') || '[]');
          localStorage.setItem('portfolio_downloads', JSON.stringify([...existingDownloads, ...newPurchasedItems]));
        }
      } else {
        console.error('âŒ Delivery fetch failed');
        toast.info('Order confirmed! Inventory will be assigned shortly.');
      }
    } catch (error) {
      console.error('âŒ Delivery fetch error:', error);
      toast.info('Order completed! Inventory delivery in progress.');
    }
  };

  // Complete purchase (fallback)
  const completePurchase = (orderId) => {
    // Don't add fallback credentials immediately
    // Wait for inventory to be assigned
    toast.success('âœ… Payment successful! Your inventory is being assigned...');

    // Just show the download modal with a loading state
    setShowDownloads(true);

    // Clear cart after 2 seconds
    setTimeout(() => {
      setCart([]);
      setCartOpen(false);
      setCheckoutStep(1);
    }, 2000);
  };

  // Initialize data with real backend integration
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {


        // Get store slug from URL or localStorage
        const pathSegments = window.location.pathname.split('/');
        let storeSlug = 'bold-store';

        if (pathSegments.length > 2 && pathSegments[1] === 'store') {
          storeSlug = pathSegments[2];

        }

        const savedSlug = localStorage.getItem('currentStoreSlug');
        if (savedSlug) {
          storeSlug = savedSlug;

        }

        try {
          // Fetch store data
          const storeResponse = await apiService.get(`/api/stores/${storeSlug}`);
          const storeResult = storeResponse.data;

          if (storeResult.success && storeResult.data) {
            const storeData = storeResult.data.store || storeResult.data;
            if (storeData) {
              setStore(storeData);

              // Fetch products for this store
              try {
                const productsResponse = await apiService.get(`/api/products/store/${storeData._id}`);
                const productsResult = productsResponse.data;

                if (productsResult.success && productsResult.data) {
                  const realProducts = productsResult.data.map(product => ({
                    _id: product._id,
                    name: product.name || 'Premium Digital Asset',
                    price: product.price || 0,
                    comparePrice: product.comparePrice || product.price * 1.5,
                    shortDescription: product.shortDescription || product.description?.substring(0, 100) || 'Professional digital product',
                    description: product.description || 'Premium quality digital asset with lifetime updates.',
                    images: getProductImages(product.images),
                    category: product.category || 'UI/UX Kits',
                    rating: product.rating || 4.5 + Math.random() * 0.5,
                    reviews: product.reviews || Math.floor(Math.random() * 100) + 10,
                    stock: product.stock || Infinity,
                    featured: product.featured || false,
                    trending: product.trending || false,
                    onSale: product.onSale || false,
                    isDigital: product.isDigital !== undefined ? product.isDigital : true,
                    hasInventory: product.inventory?.type !== 'none',
                    inventoryType: product.inventory?.type || 'none',
                    inventoryCount: product.inventory?.available || Infinity,
                    downloadUrl: product.downloadUrl || `https://example.com/download/${product._id}`,
                    previewUrl: product.previewUrl || `https://example.com/preview/${product._id}`,
                    tags: product.tags || ['premium', 'professional'],
                    fileSize: product.fileSize || `${(Math.random() * 500 + 50).toFixed(1)} MB`,
                    fileType: product.fileType || ['Figma', 'After Effects', 'Blender'][Math.floor(Math.random() * 3)],
                    downloads: product.downloads || Math.floor(Math.random() * 1000) + 100,
                    updatedAt: product.updatedAt || new Date()
                  }));

                  setProducts(realProducts);
                  setFilteredProducts(realProducts);


                  // Mock reviews
                  const mockReviews = {};
                  realProducts.forEach(p => {
                    mockReviews[p._id] = Array.from({ length: Math.floor(Math.random() * 5) + 2 }, (_, i) => ({
                      id: i,
                      user: ['Alex Chen', 'Sarah Miller', 'Mike Wilson'][i % 3],
                      rating: 4 + Math.random(),
                      comment: 'Excellent quality!',
                      date: new Date()
                    }));
                  });
                  setReviews(mockReviews);
                }
              } catch (error) {
                console.error('Products fetch error:', error);
              }
            }
          }
        } catch (error) {
          console.error('Store fetch error:', error);
        }
      } catch (error) {
        console.error('Error in loadData:', error);
      } finally {
        // Load categories and stats
        try {
          // Fetch categories from your API
          const categoriesResponse = await apiService.get('/api/categories');
          const categoriesResult = categoriesResponse.data;
          if (categoriesResult.success) {
            setCategories(categoriesResult.data || []);
          }

          // Fetch store stats from your API  
          const statsResponse = await apiService.get(`/api/stores/${store?._id || getStoreId()}/stats`);
          const statsResult = statsResponse.data;
          if (statsResult.success) {
            setStoreStats(statsResult.data || {});
          }
        } catch (apiError) {
          console.error('Error fetching categories/stats:', apiError);
          // Fallback to mock data if API fails
          setCategories([
            { name: 'All', icon: <Sparkles className="w-6 h-6" />, count: 245, color: 'from-rose-500 via-fuchsia-500 to-violet-500' },
            { name: 'UI/UX Kits', icon: <Figma className="w-6 h-6" />, count: 42, color: 'from-emerald-500 to-teal-500' },
            { name: 'Motion Design', icon: <Film className="w-6 h-6" />, count: 56, color: 'from-pink-500 to-rose-500' },
            { name: 'Fonts & Type', icon: <Type className="w-6 h-6" />, count: 89, color: 'from-indigo-500 to-purple-500' },
            { name: 'Stock Media', icon: <Camera className="w-6 h-6" />, count: 127, color: 'from-blue-500 to-cyan-500' },
          ]);
          setStoreStats({
            totalProducts: 245,
            premiumUsers: '25K+',
            instantDownloads: '150K+',
            rating: 4.9,
            countries: 89
          });
        }

        setIsLoading(false);
      }
    };

    loadData();

    // Load purchased items from localStorage
    const savedDownloads = JSON.parse(localStorage.getItem('portfolio_downloads') || '[]');

    // Convert string dates to Date objects
    const downloadsWithDates = savedDownloads.map(item => ({
      ...item,
      purchaseDate: item.purchaseDate ? new Date(item.purchaseDate) : new Date(),
      deliveredAt: item.deliveredAt ? new Date(item.deliveredAt) : null
    }));

    setPurchasedItems(downloadsWithDates);
  }, []);

  // Filter products
  useEffect(() => {
    let filtered = [...products];

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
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
      case 'newest':
        filtered.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        break;
    }

    setFilteredProducts(filtered);
  }, [products, selectedCategory, searchQuery, sortBy, priceRange]);

  // User functions
  const handleLogin = () => {
    setShowAuthModal(true);
  };

  // Add this new function after handleLogin:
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
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
    toast.success('Logged out successfully');
  };


  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-purple-900/20 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{
              rotate: 360,
              scale: [1, 1.2, 1]
            }}
            transition={{
              rotate: { duration: 3, repeat: Infinity, ease: "linear" },
              scale: { duration: 2, repeat: Infinity }
            }}
            className="w-32 h-32 rounded-3xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-violet-500 flex items-center justify-center mx-auto mb-8 shadow-2xl"
          >
            <Sparkles className="w-16 h-16 text-white" />
          </motion.div>
          <motion.h3
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-4"
          >
            Loading Neo Luxe Experience
          </motion.h3>
          <p className="text-gray-400">Preparing premium digital collection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-purple-900/20">
      <AnimatedGradient />
      <FloatingParticles />
      <Toaster position="bottom-right" />

      {/* Premium Glass Header */}
      <motion.header
        ref={headerRef}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
          ? 'bg-black/80 backdrop-blur-xl border-b border-white/10 shadow-2xl'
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
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-violet-500 flex items-center justify-center shadow-2xl">
                  <Crown className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-r from-rose-500 to-violet-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                  NEO LUXE
                </h1>
                <p className="text-xs text-gray-400 font-medium">Premium Digital</p>
                <div className="hidden md:block">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-widest">
                    Premium Digital
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              {['Home', 'Collection', 'Premium', 'New', 'Trending', 'Support'].map((item) => (
                <motion.button
                  key={item}
                  whileHover={{ y: -2 }}
                  className="text-sm font-medium text-gray-300 hover:text-white relative group"
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-rose-500 to-violet-500 group-hover:w-full transition-all duration-300"></span>
                </motion.button>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Search */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => setSearchOpen(true)}
                className="p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
              >
                <Search className="w-5 h-5 text-gray-300" />
              </motion.button>

              {/* User */}
              {user ? (
                <motion.div className="relative group" whileHover={{ scale: 1.05 }}>
                  <button className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-all">
                    <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-xl border-2 border-white/20" />
                  </button>
                  <div className="absolute right-0 mt-2 w-64 bg-black/90 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="p-4 border-b border-white/10">
                      <p className="font-bold text-white">{user.name}</p>
                      <p className="text-sm text-gray-400">{user.role}</p>
                    </div>
                    <div className="p-2">
                      <button onClick={() => {
                        if (!isAuthenticated) {
                          toast.error('Please sign in to view downloads');
                          setShowAuthModal(true);
                        } else {
                          setShowDownloads(true);
                        }
                      }} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 text-gray-300">
                        <Download className="w-4 h-4" />
                        <span>My Downloads</span>
                      </button>
                      <button onClick={() => setUser(null)} className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-red-500/10 text-red-400">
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
                  className="px-6 py-3 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-rose-500/25 transition-all"
                >
                  Sign In
                </motion.button>
              )}

              {/* Cart */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => setCartOpen(true)}
                className="relative p-3 rounded-xl bg-gradient-to-r from-rose-500 to-violet-500 hover:shadow-lg transition-all"
              >
                <ShoppingCart className="w-5 h-5 text-white" />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-white text-black text-xs rounded-full flex items-center justify-center font-bold border-2 border-black">
                    {cart.length}
                  </span>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      {(() => {
        const { settings, isVisible } = getSectionData('hero', 'hero', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="hero" type="hero" isBuilder={isBuilder}>
            <div className={`relative min-h-screen overflow-hidden ${!isVisible ? 'opacity-50 grayscale' : ''}`}>
              <div className="absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/70 to-black"></div>
                {settings.backgroundImage || store?.banner ? (
                  <img
                    src={settings.backgroundImage || getImageUrl(store.banner)}
                    alt="Store Banner"
                    className="w-full h-full object-cover opacity-30"
                  />
                ) : (
                  <video
                    autoPlay
                    muted
                    loop
                    className="w-full h-full object-cover opacity-30"
                  >
                    <source src="https://assets.mixkit.co/videos/preview/mixkit-abstract-geometric-shapes-moving-in-space-36336-large.mp4" type="video/mp4" />
                  </video>
                )}
              </div>

              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-center max-w-4xl mx-auto"
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-rose-500/20 to-violet-500/20 backdrop-blur-sm rounded-full border border-white/10 mb-8"
                  >
                    <Sparkles className="w-5 h-5 text-rose-400" />
                    <span className="text-sm font-semibold text-white">PREMIUM DIGITAL ASSETS</span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-6xl md:text-8xl font-black mb-8 leading-tight"
                  >
                    <span className="bg-gradient-to-r from-rose-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent">
                      {settings.title || store.storeName || 'NEO LUXE'}
                    </span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto"
                  >
                    {settings.subtitle || store.description || 'Curated collection of premium digital assets for the modern creator. Instant access, lifetime updates, commercial license included.'}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                  >
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedCategory('All')}
                      className="px-10 py-5 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-rose-500/30 transition-all group"
                    >
                      {settings.buttonText || 'Explore Collection'}
                      <ArrowRight className="inline ml-3 w-6 h-6 group-hover:translate-x-2 transition-transform" />
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSortBy('trending')}
                      className="px-10 py-5 bg-white/5 backdrop-blur-sm text-white rounded-2xl font-bold text-lg border border-white/10 hover:bg-white/10 transition-all"
                    >
                      <Play className="inline mr-3 w-5 h-5" />
                      Watch Demo
                    </motion.button>
                  </motion.div>

                  {/* Stats */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8"
                  >
                    {[
                      { value: '245+', label: 'Premium Assets', icon: <Sparkles className="w-6 h-6" /> },
                      { value: '4.9â˜…', label: 'Avg Rating', icon: <Star className="w-6 h-6" /> },
                      { value: '25K+', label: 'Creators', icon: <Users className="w-6 h-6" /> },
                      { value: '150K+', label: 'Downloads', icon: <Download className="w-6 h-6" /> }
                    ].map((stat, index) => (
                      <motion.div
                        key={index}
                        whileHover={{ y: -5 }}
                        className="text-center p-6 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10"
                      >
                        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-rose-500/20 to-violet-500/20 mb-4">
                          <div className="text-rose-400">{stat.icon}</div>
                        </div>
                        <div className="text-3xl font-bold text-white mb-2">{stat.value}</div>
                        <div className="text-sm text-gray-400">{stat.label}</div>
                      </motion.div>
                    ))}
                  </motion.div>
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
            <div className={`py-24 relative ${!isVisible ? 'opacity-50 grayscale' : ''}`}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-4xl lg:text-5xl font-bold mb-6"
                  >
                    <span className="bg-gradient-to-r from-rose-400 to-violet-400 bg-clip-text text-transparent"> {settings.title || 'Premium Collections'}</span>
                  </motion.h2>
                  <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                    Handpicked digital assets organized for professional workflows
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {categories.slice(0, 5).map((category, index) => (
                    <motion.button
                      key={category.name}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -10, scale: 1.05 }}
                      onClick={() => setSelectedCategory(category.name)}
                      className={`relative p-6 rounded-2xl text-left transition-all duration-300 ${selectedCategory === category.name
                        ? 'ring-2 ring-rose-500 bg-white/5'
                        : 'hover:bg-white/5'
                        }`}
                    >
                      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-rose-500/10 to-violet-500/10 opacity-10`}></div>
                      <div className="relative z-10">
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500 to-violet-500 flex items-center justify-center mb-4 shadow-2xl`}>
                          {category.icon}
                        </div>
                        <h3 className="font-bold text-lg text-white mb-2">{category.name}</h3>
                        <p className="text-sm text-gray-400">{category.count} items</p>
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
            <div className={`py-24 bg-gradient-to-b from-black via-black to-purple-900/10 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">

                  <div>

                    <h2 className="text-4xl font-bold text-white mb-3">

                      Featured <span className="bg-gradient-to-r from-rose-400 to-violet-400 bg-clip-text text-transparent">Products</span>

                    </h2>

                    <p className="text-gray-400">Curated selection of premium digital assets</p>

                  </div>



                  <div className="flex items-center gap-4">

                    <div className="flex bg-white/5 rounded-xl p-1">

                      <button

                        onClick={() => setViewMode('grid')}

                        className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-rose-500/20 text-rose-400' : 'text-gray-400'}`}

                      >

                        <Grid className="w-5 h-5" />

                      </button>

                      <button

                        onClick={() => setViewMode('list')}

                        className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-rose-500/20 text-rose-400' : 'text-gray-400'}`}

                      >

                        <List className="w-5 h-5" />

                      </button>

                    </div>



                    <select

                      value={sortBy}

                      onChange={(e) => setSortBy(e.target.value)}

                      className="px-4 py-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-rose-500"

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

                {viewMode === 'grid' ? (

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                    {filteredProducts.slice(0, 8).map((product, index) => (

                      <motion.div

                        key={product._id}

                        initial={{ opacity: 0, y: 30 }}

                        whileInView={{ opacity: 1, y: 0 }}

                        viewport={{ once: true }}

                        transition={{ delay: index * 0.1 }}

                        whileHover={{ y: -10, scale: 1.02 }}

                        className="group bg-gradient-to-br from-white/5 to-white/2 backdrop-blur-sm rounded-3xl border border-white/10 overflow-hidden hover:border-rose-500/30 transition-all duration-300"

                      >

                        {/* Product Image */}

                        <div className="relative h-64 overflow-hidden">

                          <img

                            src={getProductImages(product.images)[0]}

                            alt={product.name}

                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"

                          />



                          {/* Overlay */}

                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">

                            <div className="absolute bottom-4 left-4 right-4">

                              <button

                                onClick={() => addToCart(product)}

                                className="w-full py-3 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-xl font-semibold opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300"

                              >

                                Add to Cart

                              </button>

                            </div>

                          </div>



                          {/* Badges */}

                          <div className="absolute top-4 left-4 flex gap-2">

                            {product.onSale && (

                              <span className="px-3 py-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold rounded-full">

                                SALE

                              </span>

                            )}

                            {product.featured && (

                              <span className="px-3 py-1 bg-gradient-to-r from-violet-500 to-purple-500 text-white text-xs font-bold rounded-full">

                                FEATURED

                              </span>

                            )}

                          </div>



                          {/* Quick Actions */}

                          <div className="absolute top-4 right-4 flex flex-col gap-2">

                            <button

                              onClick={(e) => handleLike(product._id, e)}

                              className="p-2.5 bg-black/50 backdrop-blur-sm rounded-xl hover:bg-rose-500/20 transition-colors group/heart flex flex-col items-center gap-1 min-w-[34px]"

                              title="Like this product"

                            >

                              <Heart className={`w-4 h-4 transition-colors ${product.likes > 0 ? 'text-rose-500 fill-rose-500' : 'text-white group-hover/heart:text-rose-500'}`} />

                              <span className="text-[10px] font-bold text-white/90">{product.likes || 0}</span>

                            </button>

                            <button

                              onClick={() => setSelectedProduct(product)}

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

                            <span>{product.likes || 1} reviews</span>

                          </div>



                          {/* Price & Action */}

                          <div className="flex items-center justify-between">

                            <div>

                              <div className="text-xl font-bold text-white">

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

                                if (!isAuthenticated) {

                                  toast.error('Please sign in to add items to cart');

                                  setShowAuthModal(true);

                                } else {

                                  addToCart(product);

                                }

                              }}

                              className="px-6 py-3 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-rose-500/25 transition-all"

                            >

                              Add to Cart

                            </button>

                          </div>

                        </div>

                      </motion.div>

                    ))}

                  </div>

                ) : (

                  // List View

                  <div className="space-y-4">

                    {filteredProducts.slice(0, 6).map((product, index) => (

                      <motion.div

                        key={product._id}

                        initial={{ opacity: 0, x: -20 }}

                        whileInView={{ opacity: 1, x: 0 }}

                        viewport={{ once: true }}

                        transition={{ delay: index * 0.1 }}

                        className="group bg-gradient-to-br from-white/5 to-white/2 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-rose-500/30 transition-all duration-300"

                      >

                        <div className="flex gap-6">

                          {/* Image */}

                          <div className="relative w-40 h-32 rounded-xl overflow-hidden flex-shrink-0">

                            <img

                              src={product.images[0]}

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

                                <div className="text-right">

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

                                    if (!isAuthenticated) {

                                      toast.error('Please sign in to add items to cart');

                                      setShowAuthModal(true);

                                    } else {

                                      addToCart(product);

                                    }

                                  }}

                                  className="px-6 py-3 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-xl font-semibold hover:shadow-lg"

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



                {/* View All Button */}

                <div className="text-center mt-12">

                  <motion.button

                    whileHover={{ scale: 1.05 }}

                    whileTap={{ scale: 0.95 }}

                    onClick={() => setSelectedCategory('All')}

                    className="px-10 py-4 bg-gradient-to-r from-rose-500/20 to-violet-500/20 backdrop-blur-sm text-white rounded-2xl font-bold text-lg border border-white/10 hover:border-rose-500/50 transition-all"

                  >

                    View All Products

                    <ArrowRight className="inline ml-3 w-5 h-5" />

                  </motion.button>

                </div>

              </div>

            </div>



          </BuilderSection>
        );
      })()}

      {/* Premium Features */}
      {(() => {
        const { settings, isVisible } = getSectionData('features-2', 'features', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="features-2" type="features" isBuilder={isBuilder}>
            <div className={`py-24 relative ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="text-center mb-16">

                  <h2 className="text-4xl font-bold text-white mb-4">

                    Why <span className="bg-gradient-to-r from-rose-400 to-violet-400 bg-clip-text text-transparent">{store.storeName || 'AURA DIGITAL'}</span>

                  </h2>

                  <p className="text-xl text-gray-400 max-w-3xl mx-auto">

                    Premium quality, professional support, and unparalleled experience

                  </p>

                </div>



                <div className="grid md:grid-cols-3 gap-8">

                  {[

                    {

                      icon: <Shield className="w-10 h-10" />,

                      title: 'Enterprise Security',

                      description: 'Military-grade encryption and secure downloads',

                      features: ['256-bit SSL', 'Malware scanning', 'Secure cloud storage']

                    },

                    {

                      icon: <Zap className="w-10 h-10" />,

                      title: 'Instant Access',

                      description: 'Download immediately after purchase',

                      features: ['No waiting time', 'Multiple formats', 'Lifetime updates']

                    },

                    {

                      icon: <Award className="w-10 h-10" />,

                      title: 'Premium Quality',

                      description: 'Curated by industry experts',

                      features: ['4K+ resolution', 'Source files', 'Commercial license']

                    }

                  ].map((feature, index) => (

                    <motion.div

                      key={index}

                      initial={{ opacity: 0, y: 30 }}

                      whileInView={{ opacity: 1, y: 0 }}

                      viewport={{ once: true }}

                      transition={{ delay: index * 0.2 }}

                      whileHover={{ y: -10 }}

                      className="bg-gradient-to-br from-white/5 to-white/2 backdrop-blur-sm p-8 rounded-3xl border border-white/10 hover:border-rose-500/30 transition-all"

                    >

                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500/20 to-violet-500/20 flex items-center justify-center mb-6">

                        <div className="text-rose-400">{feature.icon}</div>

                      </div>

                      <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>

                      <p className="text-gray-300 mb-6">{feature.description}</p>

                      <ul className="space-y-3">

                        {feature.features.map((item, i) => (

                          <li key={i} className="flex items-center gap-3 text-sm text-gray-400">

                            <div className="w-2 h-2 rounded-full bg-rose-500"></div>

                            {item}

                          </li>

                        ))}

                      </ul>

                    </motion.div>

                  ))}

                </div>

              </div>

            </div>



          </BuilderSection>
        );
      })()}

      {/* CTA Section */}
      {(() => {
        const { settings, isVisible } = getSectionData('cta', 'cta', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="cta" type="cta" isBuilder={isBuilder}>
            <div className={`relative py-24 overflow-hidden ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

              <div className="absolute inset-0">

                <div className="absolute inset-0 bg-gradient-to-r from-rose-500/10 via-fuchsia-500/10 to-violet-500/10"></div>

                <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-rose-500/5 to-violet-500/5 rounded-full blur-3xl"></div>

              </div>



              <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                <motion.div

                  initial={{ opacity: 0, scale: 0.9 }}

                  whileInView={{ opacity: 1, scale: 1 }}

                  viewport={{ once: true }}

                  className="bg-gradient-to-br from-white/5 to-white/2 backdrop-blur-xl rounded-3xl p-12 border border-white/10 shadow-2xl"

                >

                  <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">

                    Ready to Elevate Your

                    <span className="bg-gradient-to-r from-rose-400 to-violet-400 bg-clip-text text-transparent"> Creative Workflow</span>?

                  </h2>

                  <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">

                    Join thousands of professionals who trust Neo Luxe for premium digital assets

                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">

                    <motion.button

                      whileHover={{ scale: 1.05 }}

                      whileTap={{ scale: 0.95 }}

                      onClick={() => setSelectedCategory('All')}

                      className="px-10 py-5 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-rose-500/30 transition-all"

                    >

                      Start Exploring

                    </motion.button>

                    <motion.button

                      whileHover={{ scale: 1.05 }}

                      whileTap={{ scale: 0.95 }}

                      className="px-10 py-5 bg-white/5 backdrop-blur-sm text-white rounded-2xl font-bold text-lg border border-white/10 hover:bg-white/10 transition-all"

                    >

                      Book a Demo

                    </motion.button>

                  </div>

                </motion.div>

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

                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-violet-500 flex items-center justify-center">

                        <Crown className="w-6 h-6 text-white" />

                      </div>

                      <span className="text-2xl font-bold text-white">NEO LUXE</span>

                    </div>

                    <p className="text-gray-400 mb-6">

                      Premium digital assets for modern creators and professionals.

                    </p>

                    <div className="flex gap-4">

                      {[Instagram, Twitter, Facebook, Linkedin].map((Icon, i) => (

                        <button key={i} className="p-2.5 bg-white/5 rounded-xl hover:bg-rose-500/20 transition-colors">

                          <Icon className="w-5 h-5 text-gray-400 hover:text-white" />

                        </button>

                      ))}

                    </div>

                  </div>



                  {['Products', 'Company', 'Resources', 'Legal'].map((section, i) => (

                    <div key={i}>

                      <h4 className="font-bold text-white mb-4">{section}</h4>

                      <ul className="space-y-3">

                        {Array.from({ length: 4 }).map((_, j) => (

                          <li key={j}>

                            <a href="#" className="text-gray-400 hover:text-white transition-colors">

                              Link {j + 1}

                            </a>

                          </li>

                        ))}

                      </ul>

                    </div>

                  ))}

                </div>



                <div className="border-t border-white/10 mt-12 pt-8 text-center">

                  <p className="text-gray-400">Â© {new Date().getFullYear()} Neo Luxe Digital. All rights reserved.</p>

                  <p className="text-sm text-gray-500 mt-2">Premium Digital Experience</p>

                </div>

              </div>

            </footer>
          </BuilderSection>
        );
      })()}





      {/* Floating Cart Button */}

      <motion.button

        initial={{ scale: 0 }}

        animate={{ scale: 1 }}

        whileHover={{ scale: 1.1 }}

        whileTap={{ scale: 0.9 }}

        onClick={() => setCartOpen(true)}

        className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-rose-500 to-violet-500 text-white rounded-2xl shadow-2xl z-40 flex items-center justify-center"

      >

        <ShoppingCart className="w-6 h-6" />

        {cart.length > 0 && (

          <span className="absolute -top-2 -right-2 w-6 h-6 bg-white text-black text-xs rounded-full flex items-center justify-center font-bold">

            {cart.length}

          </span>

        )}

      </motion.button>



      {/* Cart Modal */}

      <AnimatePresence>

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

              className="fixed top-0 right-0 h-full w-full max-w-md bg-gradient-to-b from-gray-900 to-black z-50 border-l border-white/10"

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

                  {cart.length === 0 ? (

                    <div className="text-center py-12">

                      <ShoppingCart className="w-24 h-24 text-gray-600 mx-auto mb-6" />

                      <h3 className="text-xl font-bold text-white mb-2">Your cart is empty</h3>

                      <p className="text-gray-400 mb-6">Add premium assets to get started</p>

                      <button

                        onClick={() => setCartOpen(false)}

                        className="px-6 py-3 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-xl font-semibold hover:shadow-lg"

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

                              <div className="font-medium text-gray-900">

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

                {/* Coupon Section - Add this after the total display */}

                {cart.length > 0 && checkoutStep === 1 && (

                  <div className="mt-4 space-y-2">

                    <label className="block text-sm font-medium text-gray-400">

                      Have a coupon?

                    </label>



                    <div className="flex gap-2">

                      <input

                        type="text"

                        value={couponCode}

                        onChange={(e) => {

                          setCouponCode(e.target.value.toUpperCase());

                          setCouponError('');

                        }}

                        placeholder="Enter coupon code"

                        className="flex-1 px-3 py-2 bg-white/10 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-500"

                        disabled={!!appliedCoupon}

                      />



                      {appliedCoupon ? (

                        <button

                          onClick={removeCoupon}

                          className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"

                        >

                          Remove

                        </button>

                      ) : (

                        <button

                          onClick={applyCoupon}

                          className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"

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

                          ${couponDiscount.toFixed(2)} discount

                        </p>

                      </div>

                    )}

                  </div>

                )}

                {/* Cart Footer */}

                {/* Cart Footer */}

                {/* Cart Footer */}

                {cart.length > 0 && (

                  <div className="p-6 border-t border-white/10 space-y-4">

                    <div className="space-y-2">

                      <div className="flex justify-between text-gray-400">

                        <span>Subtotal:</span>

                        <span>{getCurrencySymbol(currency)}{cartTotal.toFixed(2)}</span>

                      </div>



                      {appliedCoupon && (

                        <div className="flex justify-between text-green-400">

                          <span>Coupon Discount:</span>

                          <span>-{getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}</span>

                        </div>

                      )}



                      <div className="flex justify-between text-lg font-bold pt-2 border-t border-white/10">

                        <span className="text-white">Total</span>

                        <span className="text-white">{getCurrencySymbol(currency)}{finalTotal.toFixed(2)}</span>

                      </div>

                    </div>



                    {/* Payment method selector */}

                    {checkoutStep === 1 && (

                      <div className="mb-4">

                        <label className="block text-sm font-medium text-gray-400 mb-2">Payment Method</label>

                        <div className="flex gap-2">

                          <button

                            onClick={() => setPaymentMethod('razorpay')}

                            className={`flex-1 py-3 rounded-lg border ${paymentMethod === 'razorpay'

                              ? 'bg-rose-500/20 border-rose-500 text-rose-400 font-bold'

                              : 'border-white/10 bg-white/5 text-gray-300'

                              }`}

                          >

                            Razorpay

                          </button>

                          <button

                            onClick={() => setPaymentMethod('crypto')}

                            className={`flex-1 py-3 rounded-lg border ${paymentMethod === 'crypto'

                              ? 'bg-violet-500/20 border-violet-500 text-violet-400 font-bold'

                              : 'border-white/10 bg-white/5 text-gray-300'

                              }`}

                          >

                            Crypto

                          </button>

                          <button

                            onClick={() => setPaymentMethod('vip-card')}

                            className={`flex-1 py-3 rounded-lg border ${paymentMethod === 'vip-card'

                              ? 'bg-rose-500/20 border-rose-500 text-rose-400 font-bold'

                              : 'border-white/10 bg-white/5 text-gray-300'

                              }`}

                          >

                            VIP Card

                          </button>

                        </div>

                      </div>

                    )}



                    {checkoutStep === 4 && vipOrderData ? (

                      <div className="p-4 bg-white/5 rounded-xl border border-white/10">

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

                    ) : (

                      <button

                        onClick={handleCheckout}

                        disabled={checkoutStep > 1}

                        className="w-full py-4 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-xl font-bold hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"

                      >

                        {checkoutStep === 1 ? (

                          paymentMethod === 'crypto' ? (

                            'Pay with Crypto'

                          ) : paymentMethod === 'vip-card' ? (

                            'Pay with VIP Card'

                          ) : (

                            `Secure Checkout (${getCurrencySymbol(currency)}${finalTotal.toFixed(2)})`

                          )

                        ) : checkoutStep === 2 ? 'Processing...' : 'Payment Successful!'}

                      </button>

                    )}



                    <p className="text-center text-sm text-gray-400">

                      ðŸ”’ Secure payment â€¢ ðŸ’¯ End-To-End Data Privacy

                    </p>

                  </div>

                )}





              </div>





            </motion.div>

          </>

        )}





      </AnimatePresence>

      {/* Downloads Modal */}

      <AnimatePresence>

        {showDownloads && isAuthenticated && user && (

          <>

            <motion.div

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setShowDownloads(false)}

              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"

            />

            <motion.div

              initial={{ scale: 0.9, opacity: 0 }}

              animate={{ scale: 1, opacity: 1 }}

              exit={{ scale: 0.9, opacity: 0 }}

              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 max-w-2xl w-full bg-gradient-to-br from-gray-900 to-black border border-white/10 rounded-2xl shadow-2xl z-50 overflow-y-auto max-h-[80vh] p-6"

            >

              <button

                onClick={() => setShowDownloads(false)}

                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-xl"

              >

                <X className="w-6 h-6 text-gray-300" />

              </button>



              <h2 className="text-2xl font-bold mb-6 bg-gradient-to-r from-rose-400 to-violet-400 bg-clip-text text-transparent">

                Your Orders

              </h2>



              {purchasedItems.length === 0 ? (

                <div className="text-center py-12">

                  <Download className="w-24 h-24 text-gray-600 mx-auto mb-6" />

                  <h3 className="text-xl font-bold mb-2 text-white">No purchases yet</h3>

                  <p className="text-gray-400 mb-6">Purchase digital products to access Orders</p>

                  <button

                    onClick={() => setShowDownloads(false)}

                    className="px-6 py-3 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-xl font-bold hover:opacity-90"

                  >

                    Browse Products

                  </button>

                </div>

              ) : (

                <div className="space-y-4">

                  {purchasedItems.map((item, index) => (

                    <div key={index} className="p-4 bg-white/5 rounded-xl border border-white/10">

                      <div className="flex gap-4">

                        <img

                          src={item.images?.[0] || 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=400&h=300&fit=crop&q=80'}

                          alt={item.name}

                          className="w-16 h-16 rounded-xl object-cover"

                        />

                        <div className="flex-1">

                          <div className="flex items-start justify-between mb-2">

                            <div>

                              <h4 className="font-bold text-white">{item.name}</h4>

                              <p className="text-sm text-gray-400">

                                Purchased: {item.purchaseDate ?

                                  (item.purchaseDate instanceof Date ?

                                    item.purchaseDate.toLocaleDateString() :

                                    new Date(item.purchaseDate).toLocaleDateString()

                                  ) : 'Recently'

                                }

                                {item.orderId && ` â€¢ Order: ${item.orderId.slice(-8)}`}

                              </p>

                            </div>

                            {item.deliveredAt && (

                              <span className="px-2 py-1 bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 text-xs font-bold rounded-full">

                                DELIVERED

                              </span>

                            )}

                          </div>



                          {/* Show credentials if available */}

                          {/* Show credentials if available */}

                          {item.credentials && Object.keys(item.credentials).length > 0 ? (

                            <div className="mt-3 space-y-2">

                              <p className="text-sm text-gray-300 font-medium">Credentials:</p>

                              <div className="space-y-1">

                                {Object.entries(item.credentials).map(([key, value]) => (

                                  <div key={key} className="flex items-center gap-2 text-sm">

                                    <span className="text-gray-400 w-20">{key}:</span>

                                    <code className="flex-1 bg-black/50 px-2 py-1 rounded text-cyan-300 font-mono">

                                      {value}

                                    </code>

                                    <button

                                      onClick={() => {

                                        navigator.clipboard.writeText(value);

                                        toast.success('Copied!');

                                      }}

                                      className="p-1 hover:bg-white/10 rounded"

                                    >

                                      <Copy className="w-3 h-3 text-gray-300" />

                                    </button>

                                  </div>

                                ))}

                              </div>

                            </div>

                          ) : (

                            <div className="mt-3 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">

                              <p className="text-sm text-yellow-400">

                                â³ Credentials being prepared. Please wait a moment...

                              </p>

                              <button

                                onClick={() => fetchDeliveryDetails(item.orderId)}

                                className="mt-1 text-xs text-blue-400 hover:text-blue-300"

                              >

                                Refresh

                              </button>

                            </div>

                          )}

                          {/* Download button */}

                          <div className="mt-4">

                            <a

                              href={item.downloadUrl}

                              target="_blank"

                              rel="noopener noreferrer"

                              className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-rose-500 to-violet-500 text-white rounded-lg font-medium hover:opacity-90"

                            >

                              <Download className="w-4 h-4" />

                              Download File

                            </a>

                          </div>

                        </div>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </motion.div>

          </>

        )}

      </AnimatePresence>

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

        theme="bold"

      />



      {/* Orders Modal */}

      <OrdersModal

        isOpen={showDownloads}

        onClose={() => setShowDownloads(false)}

        purchasedItems={purchasedItems}

        onBrowseProducts={() => {

          setShowDownloads(false);

          const shopSection = document.getElementById('shop');

          if (shopSection) shopSection.scrollIntoView({ behavior: 'smooth' });

        }}

      />



      {/* Delivery Modal for showing inventory credentials */}

      <DeliveryModal

        isOpen={deliveryData.show}

        onClose={() => setDeliveryData({ show: false, details: [], orderId: '' })}

        deliveryDetails={deliveryData.details}

        orderId={deliveryData.orderId}

      />

    </div >



  );

};

// DeliveryModal Component



export default PortfolioTemplate;

