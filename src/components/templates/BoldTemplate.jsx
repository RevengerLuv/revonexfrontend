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
import { useCheckout } from '../../hooks/useCheckout';
import MaintenancePage from '../../pages/MaintenancePage';



import {

  Search, ShoppingCart, Heart, Package, Truck,

  Shield, Clock, Star, Filter, Menu, X,

  ShoppingBag, Users, ChevronRight, ChevronLeft, ChevronDown,

  Facebook, Instagram, Twitter, Linkedin, Mail, Phone,

  Zap, TrendingUp, TrendingDown, Sparkles,

  Palette, Music, Video, Camera, Gamepad,

  Battery, Cpu, Headphones, Smartphone,

  Plus, Minus, Trash2, User, LogOut, CreditCard,

  Download, Eye, Globe, Lock, Unlock, FileText,

  Bitcoin, Wallet, Hash, Copy,

  Calendar,

  MoreVertical,

  Share2,

  HelpCircle, Tag,

  ShieldAlert,

  RefreshCw,

  CheckCircle,
  Layout

} from 'lucide-react';



const BoldTemplate = ({
  storeLogo,
  storeName,
  store: propStore,
  products: propProducts,
  categories: propCategories,
  isBuilder = false,
  overrides = {},
  globalStyles = {},
  currency,
  setCurrency,
  user: initialUser,
  storeSlug,
  ...props
}) => {
  // Maintenance Mode Check
  if (propStore?.settings?.maintenanceMode && !isBuilder) {
    return <MaintenancePage storeName={propStore.storeName} />;
  }

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');

  const cart = props.cart || [];

  const setCart = props.setCart || (() => { });

  const [cartOpen, setCartOpen] = useState(false);



  // Data from props

  const [products, setProducts] = useState(propProducts || []);

  const [categories, setCategories] = useState(propCategories || []);

  const [store, setStore] = useState(propStore || {});
  const isDigital = store?.storeType === 'digital';



  const [filteredProducts, setFilteredProducts] = useState(propProducts || []);

  const [isLoading, setIsLoading] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);

  const [user, setUser] = useState(initialUser || props.user || null);

  const [sortBy, setSortBy] = useState('featured');

  const [saleEndTime, setSaleEndTime] = useState(Date.now() + 3 * 24 * 60 * 60 * 1000);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  const [refreshingProducts, setRefreshingProducts] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [purchasedItems, setPurchasedItems] = useState([]);

  const [showDownloads, setShowDownloads] = useState(false);

  const [reviews, setReviews] = useState({});

  const [pagination, setPagination] = useState({ currentPage: 1, itemsPerPage: 12 });

  const [expandedItems, setExpandedItems] = useState(new Set());


  // -- Checkout hook (all payment logic centralized) --
  const {
    checkoutStep, setCheckoutStep,
    paymentMethod, setPaymentMethod,
    selectedCrypto, setSelectedCrypto,
    couponCode, setCouponCode,
    appliedCoupon,
    couponDiscount,
    couponError, setCouponError,
    cartTotal,
    finalTotal,
    vipOrderData,
    isProcessing,
    handleCheckout: performCheckout,
    applyCoupon,
    removeCoupon,
    handleVipPaymentSuccess,
    handleVipPaymentFailure,
  } = useCheckout({
    store,
    cart,
    setCart,
    user,
    currency,
    storeSlug,
    storeType: store?.storeType || 'physical',
    themeColor: '#F59E0B',
    onAuthRequired: () => setShowAuthModal(true),
  });



  const getSectionData = (id, type, defaultSettings = {}) => {
    const sectionOverride = overrides?.[id] || {};
    return {
      settings: { ...defaultSettings, ...(sectionOverride.settings || {}) },
      isVisible: sectionOverride.isVisible !== false
    };
  };

  const getCurrencySymbol = (curr) => {
    switch (curr?.toUpperCase()) {
      case 'USD': return '$';
      case 'EUR': return '€';
      case 'GBP': return '£';
      default: return '₹';
    }
  };

  const [showAuthModal, setShowAuthModal] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState(!!props.user);



  const [deliveryData, setDeliveryData] = useState({

    show: false,

    details: [],

    orderId: ''

  });

  const [isCreatingCryptoInvoice, setIsCreatingCryptoInvoice] = useState(false);



  // Refs

  const searchInputRef = useRef(null);



  // Mock API functions for real-time data

  // Sync user state from AuthContext prop (initialUser comes from useAuth().user)
  useEffect(() => {
    if (initialUser || props.user) {
      setUser(initialUser || props.user);
      setIsAuthenticated(true);
    } else {
      setUser(null);
      setIsAuthenticated(false);
    }
  }, [initialUser, props.user]);

  // Sync and normalize categories from props
  useEffect(() => {
    if (propCategories && propCategories.length > 0) {
      const normalized = propCategories.map(cat => {
        if (typeof cat === 'string') {
          // Try to find matching category in our known list to preserve icons
          // Note: categoriesData is defined in the api object below, but we can access it if we move it or use its definition
          return {
            name: cat,
            icon: <Layout className="w-6 h-6" />,
            count: products.filter(p => p.category === cat).length
          };
        }
        return cat;
      });
      setCategories(normalized);
    }
  }, [propCategories, products]);





  const api = {

    fetchCategories: async () => {

      return [

        { name: 'All', icon: <Package className="w-6 h-6" />, count: products.length },

        { name: 'Tech', icon: <Smartphone className="w-6 h-6" />, count: products.filter(p => p.category === 'Tech').length },

        { name: 'Audio', icon: <Headphones className="w-6 h-6" />, count: products.filter(p => p.category === 'Audio').length },

        { name: 'Gaming', icon: <Gamepad className="w-6 h-6" />, count: products.filter(p => p.category === 'Gaming').length },

        { name: 'Camera', icon: <Camera className="w-6 h-6" />, count: products.filter(p => p.category === 'Camera').length },

        { name: 'Art', icon: <Palette className="w-6 h-6" />, count: products.filter(p => p.category === 'Art').length },

        { name: 'Music', icon: <Music className="w-6 h-6" />, count: products.filter(p => p.category === 'Music').length },

        { name: 'Ebooks', icon: <FileText className="w-6 h-6" />, count: products.filter(p => p.category === 'Ebooks').length },

        { name: 'Software', icon: <Cpu className="w-6 h-6" />, count: products.filter(p => p.category === 'Software').length }

      ];

    },



    fetchStoreData: async () => {

      return {

        storeName: 'BOLD DIGITAL STORE',

        contactEmail: 'support@bolddigital.com',

        phone: '+1 (555) 123-4567',

        address: '123 Digital Ave, Cloud City, CC 10101',

        deliveryTime: 'Instant Download',

      };

    }

  };









  /* New Crypto Logic */

  const [isCryptoModalOpen, setIsCryptoModalOpen] = useState(false);

  const [pendingOrderId, setPendingOrderId] = useState(null);





  const toggleWishlist = (product) => {

    // Legacy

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

      toast.success('Thanks for the love! ❤️');

    } catch (error) {

      console.error('Like error', error);

      toast.error('Failed to like product');

    }

  };





  const handlePaymentSuccess = () => {

    setCheckoutStep(4);

    toast.success('Payment successful! Products unlocked.');

  };




  // Main checkout handler

  // handleCheckout is now provided by useCheckout hook
  const handleCheckout = performCheckout;

  // Sync props to state if they change

  useEffect(() => {

    if (propStore) setStore(propStore);

    if (propProducts) {

      setProducts(propProducts);

      setFilteredProducts(propProducts);

    }

    if (propCategories) setCategories(propCategories);

    if (props.user) {

      setUser(props.user);

      setIsAuthenticated(true);

    }

  }, [propStore, propProducts, propCategories, props.user]);



  // Load other data

  useEffect(() => {

    // api.fetchCategories().then(setCategories); // if not prop

    api.fetchStoreData().then(data => {

      // Only update non-store specific data if any

    });

  }, []);



  // Filter and sort products

  useEffect(() => {

    let filtered = [...products];



    if (selectedCategory !== 'All') {

      filtered = filtered.filter(p => p.category === selectedCategory);

    }



    if (searchQuery) {

      filtered = filtered.filter(p =>

        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||

        (p.shortDescription && p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase())) ||

        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))

      );

    }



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

      default:

        break;

    }



    setFilteredProducts(filtered);

  }, [products, selectedCategory, searchQuery, sortBy]);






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



  // Listen for product creation events

  useEffect(() => {

    const handleProductCreated = async (event) => {



      toast.success('New product added! Refreshing store...');



      const storeSlug = localStorage.getItem('currentStoreSlug') || 'bold-store';



      try {

        const response = await apiService.get(`/api/stores/${storeSlug}/products`);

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

            images: getProductImages(product.images),

            category: product.category || 'Tech',

            rating: product.rating || 4.0,

            reviews: product.reviews || 0,

            stock: Infinity,

            featured: product.featured || false,

            trending: product.trending || false,

            onSale: product.onSale || false,

            isDigital: true,

            downloadUrl: product.downloadUrl || `https://example.com/download/${product._id}`,

            previewUrl: product.previewUrl || `https://example.com/preview/${product._id}`

          }));





          setProducts(newProducts);

          setFilteredProducts(newProducts);



          const updatedCategories = categories.map(cat => ({

            ...cat,

            count: cat.name === 'All' ? newProducts.length :

              newProducts.filter(p => p.category === cat.name).length

          }));

          setCategories(updatedCategories);



          setRefreshingProducts(true);

          setTimeout(() => setRefreshingProducts(false), 500);

        }

      } catch (error) {

        console.error('Error refreshing products:', error);

        toast.error('Failed to refresh products');

      }

    };



    window.addEventListener('product:created', handleProductCreated);

    window.addEventListener('dashboard:refresh', handleProductCreated);



    return () => {

      window.removeEventListener('product:created', handleProductCreated);

      window.removeEventListener('dashboard:refresh', handleProductCreated);

    };

  }, [categories]);

  const fetchDeliveryDetails = async (orderId) => {

    try {



      const token = localStorage.getItem('token');



      // Show loading

      toast.loading('Retrieving your delivery...');



      const response = await apiService.get(`/api/orders/${orderId}/deliver`);



      toast.dismiss();



      if (response.data.success) {

        const result = response.data;





        if (result.success && result.deliveryDetails && result.deliveryDetails.length > 0) {

          // Update state with new modal data

          setDeliveryData({

            show: true,

            details: result.deliveryDetails,

            orderId: orderId

          });



          // Also add to purchased items for downloads tab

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

      console.error('❌ Network error:', error);

      toast.error('Unable to fetch delivery. Please try again.');

    }

  };





  // Helper function to fetch order directly

  const fetchOrderDirectly = async (orderId) => {

    try {

      const token = localStorage.getItem('token');

      const response = await apiService.get(`/api/orders/${orderId}/deliver`);

      if (response.status === 200) {

        const result = response.data;

        if (result.success && result.data) {

          const order = result.data;



          // Check if order has inventory assigned

          const deliveredItems = order.items.filter(item => item.inventoryAssigned);



          if (deliveredItems.length > 0) {

            setDeliveryData({

              show: true,

              details: deliveredItems,

              orderId

            });



            toast.success('Found delivery details in order!');

          } else {

            toast.error('Inventory not assigned yet. Please contact support.');

          }

        }

      }

    } catch (error) {

      console.error('Direct order fetch error:', error);

    }

  };

  // Load categories

  useEffect(() => {

    api.fetchCategories().then(setCategories);

  }, []);



  // Cart functions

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





  // Search functionality

  const handleSearch = (e) => {

    e.preventDefault();

    setSearchOpen(false);

    toast.success(`Searching for: ${searchQuery}`);

  };



  // User authentication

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



  const requireAuth = (actionName) => {

    if (!isAuthenticated) {

      toast.error(`Please sign in to ${actionName}`);

      setShowAuthModal(true);

      return false;

    }

    return true;

  };

  // Add review

  const addReview = (productId, rating, comment) => {

    setReviews(prev => ({

      ...prev,

      [productId]: [...(prev[productId] || []), { id: Date.now(), user: user?.name || 'Anonymous', rating, comment }]

    }));

    toast.success('Review added!');

  };



  // Pagination

  const paginatedProducts = filteredProducts.slice(

    (pagination.currentPage - 1) * pagination.itemsPerPage,

    pagination.currentPage * pagination.itemsPerPage

  );



  const totalPages = Math.ceil(filteredProducts.length / pagination.itemsPerPage);



  // Categories with colors

  const categoryColors = {

    Tech: 'from-blue-500 to-cyan-500',

    Audio: 'from-purple-500 to-pink-500',

    Gaming: 'from-green-500 to-emerald-500',

    Camera: 'from-red-500 to-orange-500',

    Art: 'from-yellow-500 to-amber-500',

    Music: 'from-indigo-500 to-blue-500',

    Ebooks: 'from-teal-500 to-green-500',

    Software: 'from-violet-500 to-purple-500'

  };



  // Navigation items
  const navItems = isDigital
    ? ['HOME', 'SHOP', 'NEW', 'SALE', 'BRANDS', 'CONTACT', 'ORDERS']
    : ['HOME', 'SHOP', 'SALE', 'CONTACT', 'ORDERS'];



  // Scroll to section function

  const scrollToSection = (section) => {

    const sectionMap = {

      'HOME': 'home',

      'SHOP': 'shop',

      'NEW': 'shop',

      'SALE': 'shop',

      'BRANDS': 'shop',

      'CONTACT': 'contact',

      'ORDERS': null // Orders is handled separately

    };



    const sectionId = sectionMap[section];

    if (sectionId) {

      const element = document.getElementById(sectionId);

      if (element) {

        element.scrollIntoView({ behavior: 'smooth', block: 'start' });

      }

    }

  };



  if (isLoading) {

    return (

      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-orange-50 to-pink-50">

        <div className="text-center">

          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 animate-pulse mx-auto mb-4"></div>

          <p className="text-gray-700 font-bold">Loading Bold Digital Store...</p>

          <p className="text-sm text-gray-500 mt-2">Fetching digital products and store data</p>

        </div>

      </div>

    );

  }



  return (

    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-pink-50">

      {/* Header */}

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-lg border-b border-red-100 shadow-sm">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="h-16 flex items-center justify-between">

            <div className="flex items-center gap-3">

              <button

                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}

                className="md:hidden p-2 hover:bg-red-50 rounded-lg"

              >

                <Menu className="w-6 h-6 text-gray-700" />

              </button>



              <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>

                {/* Debug container */}

                <div className="relative">

                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-lg overflow-hidden">

                    {/* DEBUG: Show what we have */}

                    {(() => {

                      if (storeLogo) {

                        return (

                          <img

                            src={getImageUrl(storeLogo)}

                            alt="Store Logo"

                            className="w-full h-full object-cover"

                          />

                        );

                      } else if (store?.logo) {

                        return (

                          <img

                            src={getImageUrl(store.logo)}

                            alt="Store Logo"

                            className="w-full h-full object-cover"

                          />

                        );

                      } else {

                        return (

                          <div className="text-white font-bold text-lg">

                            {(storeName || store.storeName || 'S').charAt(0)}

                          </div>

                        );

                      }

                    })()}

                  </div>

                </div>

                <span className="text-2xl font-bold tracking-tighter bg-gradient-to-br from-red-600 to-orange-600 bg-clip-text text-transparent">

                  {storeName || store.storeName}

                  <small className="text-xs text-gray-500 ml-2">

                    {storeLogo ? '' : ''}

                  </small>

                </span>

              </div>

            </div>



            <nav className="hidden md:flex items-center gap-6">

              {navItems.map((item) => (

                <a

                  key={item}

                  href="#"

                  onClick={(e) => {

                    e.preventDefault();

                    if (item === 'ORDERS') {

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

                  className="text-sm font-bold tracking-wider text-gray-800 hover:text-red-600 transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-red-600 after:transition-all hover:after:w-full"

                >

                  {item}

                </a>

              ))}

            </nav>



            <div className="flex items-center gap-4">

              <div className="relative">

                <AnimatePresence>

                  {searchOpen && (

                    <motion.div

                      initial={{ opacity: 0, width: 0 }}

                      animate={{ opacity: 1, width: '200px' }}

                      exit={{ opacity: 0, width: 0 }}

                      className="absolute right-0 top-0"

                    >

                      <form onSubmit={handleSearch} className="flex">

                        <input

                          ref={searchInputRef}

                          type="text"

                          value={searchQuery}

                          onChange={(e) => setSearchQuery(e.target.value)}

                          placeholder="Search digital products..."

                          className="w-full px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-red-500"

                          autoFocus

                        />

                        <button type="submit" className="px-3 bg-gray-100 rounded-r-lg hover:bg-gray-200">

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

                  <Search className="w-5 h-5 text-gray-700" />

                </button>

              </div>



              {isAuthenticated && user ? (

                <div className="relative group">

                  <button className="flex items-center gap-2 p-2 hover:bg-red-50 rounded-lg">

                    <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />

                    <span className="hidden md:inline font-medium">

                      {user.username || user.name?.split(' ')[0]}

                    </span>

                  </button>

                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">

                    <div className="p-4 border-b">

                      <p className="font-bold">{user.name || user.username}</p>

                      <p className="text-sm text-gray-600">{user.email || 'No email provided'}</p>

                      {!isDigital && (
                        <CartNavbarItem
                          storeSlug={store?.storeSlug || storeSlug}
                          storeType={store?.storeType}
                          variant="bold"
                        />
                      )}
                      <OrdersNavbarItem
                        user={user}
                        storeSlug={store?.storeSlug || storeSlug}
                        storeType={store?.storeType}
                        variant="bold"
                      />

                      <button onClick={handleLogout} className="w-full p-3 text-left hover:bg-red-50 flex items-center gap-2 text-red-600">

                        <LogOut className="w-4 h-4" /> Logout

                      </button>

                    </div>
                  </div>
                </div>

              ) : (

                <button onClick={() => setShowAuthModal(true)} className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors">

                  Sign In

                </button>

              )}



              {/* Cart - Only for Digital Stores (Drawer Flow) */}
              {isDigital && (
                <button
                  onClick={() => setCartOpen(true)}
                  className="relative p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <ShoppingCart className="w-5 h-5 text-gray-700" />
                  {cart.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {cart.length}
                    </span>
                  )}
                </button>
              )}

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

            className="md:hidden bg-white border-b border-gray-200"

          >

            <div className="px-4 py-3 space-y-2">

              {navItems.map((item) => (

                <a

                  key={item}

                  href="#"

                  className="block py-2 px-4 font-bold text-gray-800 hover:bg-red-50 rounded-lg"

                  onClick={(e) => {

                    e.preventDefault();

                    setMobileMenuOpen(false);

                    if (item === 'ORDERS') {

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

                >

                  {item}

                </a>

              ))}

              <div className="pt-2 border-t">

                <div className="flex items-center justify-between py-2">

                  <span className="font-medium">Categories:</span>

                </div>

                <div className="flex flex-wrap gap-2">

                  {categories.slice(0, 4).map(cat => (

                    <button

                      key={cat.name}

                      onClick={() => {

                        setSelectedCategory(cat.name);

                        setMobileMenuOpen(false);

                      }}

                      className="px-3 py-1 bg-gray-100 rounded-full text-sm font-medium hover:bg-red-100"

                    >

                      {cat.name}

                    </button>

                  ))}

                </div>

              </div>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

      {/* Hero Section */}
      {(() => {
        const { settings, isVisible } = getSectionData('hero', 'hero', {});
        if (!isVisible && !isBuilder) return null;
        return (
          <BuilderSection id="hero" type="hero" isBuilder={isBuilder}>
            <div id="home" className="relative min-h-[500px] bg-gradient-to-r from-red-500 via-orange-500 to-pink-500 overflow-hidden">
              <div className="absolute inset-0">
                <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
                {settings.backgroundImage || store?.banner ? (
                  <img
                    src={settings.backgroundImage || getImageUrl(store.banner)}
                    alt="Store Banner"
                    className="w-full h-full object-cover opacity-30"
                  />
                ) : (
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469474968028-56623f02e42e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-10"></div>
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
                    className="text-6xl md:text-7xl font-black mb-6 leading-tight tracking-tight"
                  >
                    {settings.title || store?.storeName?.toUpperCase() || 'BOLD DIGITAL'}
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-xl font-medium mb-8 max-w-xl mx-auto"
                  >
                    {settings.subtitle || store?.shortDescription || store?.description || 'Discover premium digital products. Instant access after purchase.'}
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
                      {settings.buttonText || 'BROWSE PRODUCTS'}
                    </button>
                    <button className="px-8 py-4 border-2 border-white text-white rounded-full font-black text-lg hover:bg-white/10 backdrop-blur-sm">
                      LEARN MORE
                    </button>
                  </motion.div>
                </motion.div>
              </div>
            </div >
          </BuilderSection >
        );
      })()}

      {/* About Us Section */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('about', 'about', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="about" type="about" isBuilder={isBuilder}>
              <div id="about" className={`py-16 bg-white ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <h2 className="text-4xl font-black text-center mb-8">{settings.title || `ABOUT ${store?.storeName?.toUpperCase() || 'OUR STORE'}`}</h2>

                  <p className="text-lg text-gray-700 text-center max-w-3xl mx-auto leading-relaxed">

                    {settings.description || store?.description || 'Welcome to our Bold Digital Store! We are committed to providing high-quality digital products that empower your creativity and productivity. Our mission is to offer instant access to premium content, ensuring a seamless and satisfying experience for every customer. Explore our diverse collection and find the perfect digital assets for your needs.'}

                  </p>

                </div>

              </div>
            </BuilderSection>
          );
        })()
      }

      {
        (() => {
          const { settings, isVisible } = getSectionData('features', 'features', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="features" type="features" isBuilder={isBuilder}>
              <div id="shop" className="py-12 bg-white/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                      <h2 className="text-4xl font-black mb-2">EXPLORE DIGITAL CATEGORIES</h2>
                      <p className="text-gray-600 text-lg">Find premium digital content</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Filter className="w-5 h-5 text-gray-600" />
                        <span className="font-medium">Sort by:</span>
                      </div>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none"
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

                  <div className="flex flex-wrap gap-3 mb-8">
                    {categories.map((category, index) => (
                      <motion.button
                        key={`cat-${category.name}-${index}`}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setSelectedCategory(category.name)}
                        className={`px-6 py-3 rounded-full font-bold transition-all flex items-center gap-2 ${selectedCategory === category.name
                          ? 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-lg'
                          : 'bg-white text-gray-700 hover:bg-red-50 shadow'
                          }`}
                      >
                        {category.icon}
                        <span>{category.name}</span>
                        <span className="text-sm opacity-75">({category.count})</span>
                      </motion.button>
                    ))}
                  </div>

                  {searchQuery && (
                    <div className="mb-6 p-4 bg-yellow-50 rounded-lg">
                      <p className="font-bold">
                        Search results for: "{searchQuery}" ({filteredProducts.length} products found)
                      </p>
                      <button
                        onClick={() => setSearchQuery('')}
                        className="text-sm text-red-600 hover:underline mt-1"
                      >
                        Clear search
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </BuilderSection>
          );
        })()
      }

      {/* Products Grid */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('products', 'product-grid', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="products" type="product-grid" isBuilder={isBuilder}>
              <div className="py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {paginatedProducts.map((product, index) => (
                      <motion.div
                        key={product._id}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -10, scale: 1.02 }}
                        className="group bg-white rounded-2xl overflow-hidden border-2 border-gray-200 hover:border-red-500 shadow-xl hover:shadow-2xl transition-all"
                      >
                        <div className="relative h-64 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                          <img
                            src={getProductImages(product.images)[0]}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            loading="lazy"
                          />
                          <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => handleLike(product._id, e)}
                              className="p-3 bg-white rounded-full shadow-lg hover:bg-red-50 group/heart flex flex-col items-center gap-1 min-w-[3rem]"
                            >
                              <Heart className={`w-5 h-5 transition-colors ${product.likes > 0 ? 'text-red-600 fill-red-600' : 'text-gray-400 group-hover/heart:text-red-600'}`} />
                              <span className="text-xs font-bold text-gray-700">{product.likes || 0}</span>
                            </button>
                            <button
                              onClick={() => setSelectedProduct(product)}
                              className="p-3 bg-white rounded-full shadow-lg hover:bg-red-50"
                            >
                              <Eye className="w-5 h-5" />
                            </button>
                          </div>
                          {product.onSale && (
                            <div className="absolute top-4 left-4 px-3 py-1 bg-red-600 text-white text-sm font-bold rounded-full">
                              SALE
                            </div>
                          )}
                        </div>

                        <div className="p-6">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-lg text-gray-900">{product.name}</h3>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                              <span className="text-sm font-medium">{(product.rating || 0).toFixed(1)}</span>
                            </div>
                          </div>

                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">{(product.shortDescription || product.description || '').replace(/<[^>]*>?/gm, '').substring(0, 100) || 'Premium quality product'}</p>

                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <div className="text-xl font-black text-gray-900">
                                {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}
                                {product.currencyPreference === 'USD'
                                  ? (product.priceUSD || product.price || 0).toFixed(2)
                                  : (product.price || product.priceUSD || 0).toFixed(2)}
                              </div>
                              {(product.comparePrice || product.comparePriceUSD) && (
                                <div className="text-sm text-gray-500 line-through">
                                  {product.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}
                                  {product.currencyPreference === 'USD'
                                    ? (product.comparePriceUSD || product.comparePrice || 0).toFixed(2)
                                    : (product.comparePrice || product.comparePriceUSD || 0).toFixed(2)}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="text-sm text-gray-500">
                                {product.likes || 0} reviews
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => addToCart(product)}
                              className="flex-1 px-4 py-3 rounded-lg font-bold transition-colors bg-red-600 text-white hover:bg-red-700"
                            >
                              Add to Cart
                            </button>
                            <button
                              onClick={() => {
                                if (!requireAuth('add items to cart')) return;
                                addToCart(product);
                                setCartOpen(true);
                              }}
                              className="px-4 py-3 rounded-lg font-bold transition-colors bg-black text-white hover:bg-gray-800"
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
                      <h3 className="text-2xl font-bold mb-2">No digital products found</h3>
                      <p className="text-gray-600 mb-6">Try adjusting your search or filter criteria</p>
                      <button
                        onClick={() => {
                          setSelectedCategory('All');
                          setSearchQuery('');
                        }}
                        className="px-6 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700"
                      >
                        View All Products
                      </button>
                    </div>
                  )}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                      <button
                        disabled={pagination.currentPage === 1}
                        onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
                        className="px-4 py-2 bg-white border rounded-lg disabled:opacity-50"
                      >
                        Previous
                      </button>
                      <span className="px-4 py-2">Page {pagination.currentPage} of {totalPages}</span>
                      <button
                        disabled={pagination.currentPage === totalPages}
                        onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
                        className="px-4 py-2 bg-white border rounded-lg disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </BuilderSection>
          );
        })()
      }

      {/* Sale Banner */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('banner', 'banner', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="banner" type="banner" isBuilder={isBuilder}>
              <div className={`py-20 bg-gradient-to-r from-red-600 via-orange-600 to-pink-600 text-white ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                  <motion.div

                    initial={{ scale: 0.9, opacity: 0 }}

                    animate={{ scale: 1, opacity: 1 }}

                    className="relative"

                  >

                    <h2 className="text-5xl md:text-6xl font-black mb-6 tracking-tight">

                      {storeName} SALE

                      <br />

                      <span className="text-yellow-300">UP TO 70% OFF</span>

                    </h2>

                    <p className="text-xl mb-8 max-w-2xl mx-auto">

                      Instant orders on selected digital items. Limited time!

                    </p>



                    <div className="flex justify-center gap-6 mb-8">

                      {[

                        { label: 'DAYS', value: timeLeft.days },

                        { label: 'HOURS', value: timeLeft.hours },

                        { label: 'MINUTES', value: timeLeft.minutes },

                        { label: 'SECONDS', value: timeLeft.seconds }

                      ].map((unit, index) => (

                        <div key={index} className="text-center">

                          <div className="w-20 h-20 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-2">

                            <span className="text-3xl font-black">{unit.value.toString().padStart(2, '0')}</span>

                          </div>

                          <div className="text-sm font-medium">{unit.label}</div>

                        </div>

                      ))}

                    </div>



                    <button

                      onClick={() => setSortBy('sale')}

                      className="px-8 py-4 bg-white text-red-600 rounded-full font-black text-lg hover:scale-105 transform transition-all shadow-2xl"

                    >

                      SHOP SALE

                    </button>

                  </motion.div>

                </div>

              </div>
            </BuilderSection>
          );
        })()
      }

      {/* Features - Adapted for Digital */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('trust-badges', 'features', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="trust-badges" type="features" isBuilder={isBuilder}>
              <div className={`py-20 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    {[

                      {

                        icon: <Download className="w-10 h-10" />,

                        title: 'Instant Downloads',

                        description: 'Get your files immediately after purchase',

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

                        className="text-center p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all"

                      >

                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center mx-auto mb-6">

                          <div className="text-red-600">{feature.icon}</div>

                        </div>

                        <h3 className="text-xl font-bold mb-3">{feature.title}</h3>

                        <p className="text-gray-600 mb-2">{feature.description}</p>

                        <p className="text-sm text-gray-500">{feature.details}</p>

                      </motion.div>

                    ))}

                  </div>

                </div>

              </div>
            </BuilderSection>
          );
        })()
      }

      {/* Newsletter */}
      {
        (() => {
          const { settings, isVisible } = getSectionData('newsletter', 'newsletter', {});
          if (!isVisible && !isBuilder) return null;
          return (
            <BuilderSection id="newsletter" type="newsletter" isBuilder={isBuilder}>
              <div className={`py-20 bg-gradient-to-r from-gray-900 to-black text-white ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center mx-auto mb-6">

                    <Zap className="w-10 h-10" />

                  </div>

                  <h2 className="text-4xl font-black mb-4">STAY UPDATED</h2>

                  <p className="text-xl text-gray-300 mb-8">

                    Get news on new digital releases and exclusive deals.

                  </p>

                  <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">

                    <input

                      type="email"

                      required

                      placeholder="ENTER YOUR EMAIL"

                      className="flex-1 px-6 py-4 bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-full text-white placeholder-gray-300 focus:outline-none focus:border-red-500 font-medium"

                    />

                    <button

                      type="submit"

                      className="px-8 py-4 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-full font-black hover:opacity-90 transition-all"

                    >

                      SUBSCRIBE

                    </button>

                  </form>

                  <p className="text-sm text-gray-500 mt-4">We respect your privacy</p>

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
              <footer className={`bg-black text-white py-16 ${!isVisible ? 'opacity-50 grayscale' : ''}`}>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-8">

                    <div>

                      <div className="flex items-center gap-3 mb-6">

                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center overflow-hidden">

                          {storeLogo || store.logo ? (

                            <img

                              src={getImageUrl(storeLogo || store.logo)}

                              alt={store.storeName}

                              className="w-8 h-8 object-contain"

                              onError={(e) => {

                                e.target.style.display = 'none';

                                e.target.parentElement.innerHTML = `

          <div class="text-white font-bold text-lg">

            ${(store.storeName || 'S').charAt(0)}

          </div>

        `;

                              }}

                            />

                          ) : (

                            <div className="text-white font-bold text-lg">

                              {store.storeName?.charAt(0) || 'S'}

                            </div>

                          )}

                        </div>

                        <span className="text-2xl font-bold">{store.storeName}</span>

                      </div>

                      <p className="text-gray-400 mb-4">

                        Premium digital products for creators and professionals.

                      </p>

                      <div className="space-y-2">

                        <p className="text-sm text-gray-400">

                          <Mail className="w-4 h-4 inline mr-2" />

                          {store.contactEmail}

                        </p>

                        <p className="text-sm text-gray-400">

                          <Phone className="w-4 h-4 inline mr-2" />

                          {store.phone}

                        </p>

                      </div>

                    </div>



                    <div>

                      <h4 className="font-bold mb-4 text-lg">QUICK LINKS</h4>

                      <ul className="space-y-3 text-gray-400">

                        <li><a href="#" className="hover:text-white transition-colors font-medium">HOME</a></li>

                        <li><a href="#" className="hover:text-white transition-colors font-medium">SHOP</a></li>

                        <li><a href="#" className="hover:text-white transition-colors font-medium">NEW RELEASES</a></li>

                        <li><a href="#" className="hover:text-white transition-colors font-medium">SALE</a></li>

                      </ul>

                    </div>



                    <div>

                      <h4 className="font-bold mb-4 text-lg">SUPPORT</h4>

                      <ul className="space-y-3 text-gray-400">

                        <li><a href="#" className="hover:text-white transition-colors font-medium">CONTACT</a></li>

                        <li><a href="#" className="hover:text-white transition-colors font-medium">FAQS</a></li>

                        <li><a href="#" className="hover:text-white transition-colors font-medium">TERMS</a></li>

                      </ul>

                    </div>



                    <div>

                      <h4 className="font-bold mb-4 text-lg">CONNECT</h4>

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

                      <p className="text-sm text-gray-400">

                        Join our digital community

                      </p>

                    </div>

                  </div>



                  <div className="border-t border-gray-800 mt-12 pt-8 text-center">

                    <p className="text-gray-400">© {new Date().getFullYear()} {store.storeName}. All Rights Reserved.</p>

                    <p className="text-sm text-gray-500 mt-2">Digital Excellence Delivered.</p>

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

              key="cart-overlay"

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setCartOpen(false)}

              className="fixed inset-0 bg-black/50 z-50"

            />



            <motion.div

              key="cart-panel"

              initial={{ x: '100%' }}

              animate={{ x: 0 }}

              exit={{ x: '100%' }}

              transition={{ type: 'spring', damping: 30 }}

              className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl"

            >

              <div className="h-full flex flex-col">

                <div className="p-6 border-b border-gray-200">

                  <div className="flex items-center justify-between">

                    <h2 className="text-2xl font-bold">Your Cart</h2>

                    <button

                      onClick={() => setCartOpen(false)}

                      className="p-2 hover:bg-gray-100 rounded-lg"

                    >

                      <X className="w-6 h-6" />

                    </button>

                  </div>

                  <p className="text-gray-600 mt-2">

                    {cart.length} item{cart.length !== 1 ? 's' : ''}

                  </p>

                </div>



                <div className="flex-1 overflow-y-auto p-6">

                  {cart.length === 0 ? (

                    <div className="text-center py-12">

                      <ShoppingCart className="w-24 h-24 text-gray-300 mx-auto mb-6" />

                      <h3 className="text-xl font-bold mb-2">Cart is empty</h3>

                      <p className="text-gray-600 mb-6">Add digital products to start</p>

                      <button

                        onClick={() => setCartOpen(false)}

                        className="px-6 py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700"

                      >

                        Browse Products

                      </button>

                    </div>

                  ) : (

                    <>

                      {cart.map((item) => (

                        <div key={item._id} className="flex gap-4 p-4 border border-gray-200 rounded-lg mb-4">

                          <img

                            src={getProductImages(item.images)[0]}

                            alt={item.name}

                            className="w-20 h-20 object-cover rounded-lg"

                          />

                          <div className="flex-1">

                            <h4 className="font-bold">{item.name}</h4>

                            <p className="text-gray-600 text-sm">

                              {item.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                              {(item.currencyPreference === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0)).toFixed(2)} each

                            </p>

                            <div className="flex items-center justify-between mt-2">

                              <div className="flex items-center gap-2">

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

                              </div>

                              <div className="font-bold">

                                {item.currencyPreference === 'USD' ? '$' : getCurrencySymbol(currency)}

                                {((item.currencyPreference === 'USD' ? (item.priceUSD || item.price || 0) : (item.price || item.priceUSD || 0)) * (item.quantity || 1)).toFixed(2)}

                              </div>

                              <button

                                onClick={() => removeFromCart(item._id)}

                                className="p-1 hover:bg-red-50 rounded"

                              >

                                <Trash2 className="w-4 h-4 text-red-600" />

                              </button>

                            </div>

                          </div>

                        </div>

                      ))}



                      {checkoutStep > 1 && (

                        <div className="p-4 bg-blue-50 rounded-lg mb-4">

                          <div className="flex items-center gap-2 mb-2">

                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${checkoutStep >= 2 ? 'bg-green-600 text-white' : 'bg-gray-200'

                              }`}>

                              {checkoutStep > 2 ? '✓' : '1'}

                            </div>

                            <span className="font-bold">Processing...</span>

                          </div>

                          <div className="h-1 bg-gray-200 rounded-full overflow-hidden">

                            <div

                              className="h-full bg-green-600 transition-all duration-1000"

                              style={{ width: checkoutStep === 2 ? '50%' : '100%' }}

                            ></div>

                          </div>

                        </div>

                      )}

                    </>

                  )}

                </div>



                {cart.length > 0 && (

                  <div className="p-6 border-t border-gray-200 space-y-4">

                    <div className="space-y-2">

                      <div className="flex justify-between text-gray-600">

                        <span>Subtotal:</span>

                        <span>{getCurrencySymbol(currency)}{cartTotal.toFixed(2)}</span>

                      </div>

                      {appliedCoupon && (

                        <div className="flex justify-between text-green-600">

                          <span>Coupon ({appliedCoupon.code}):</span>

                          <span>-{getCurrencySymbol(currency)}{couponDiscount.toFixed(2)}</span>

                        </div>

                      )}

                      <div className="flex justify-between text-lg font-bold pt-2 border-t">

                        <span>Total:</span>

                        <span>{getCurrencySymbol(currency)}{finalTotal.toFixed(2)}</span>

                      </div>

                    </div>



                    {checkoutStep === 1 && (

                      <div className="space-y-4">

                        <div className="space-y-2">

                          <label className="text-sm font-bold uppercase tracking-wider text-gray-500">Payment Method</label>

                          <div className="grid grid-cols-2 gap-2">

                            {store?.settings?.paymentSettings?.enableUpi !== false && (
                              <button
                                onClick={() => setPaymentMethod('razorpay')}
                                className={`py-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${paymentMethod === 'razorpay' ? 'bg-red-50 border-red-500 text-red-600' : 'border-gray-200 text-gray-400'
                                  }`}
                              >
                                <CreditCard className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase">Razorpay</span>
                              </button>
                            )}

                            {store?.installedPlugins?.includes('vip-cards') && (
                              <button
                                onClick={() => setPaymentMethod('vip-card')}
                                className={`py-3 col-span-2 rounded-xl border-2 transition-all flex items-center justify-center gap-2 ${paymentMethod === 'vip-card' ? 'bg-pink-50 border-pink-500 text-pink-600' : 'border-gray-200 text-gray-400'
                                  }`}
                              >
                                <CreditCard className="w-4 h-4" />
                                <span className="text-xs font-bold uppercase">VIP Card</span>
                              </button>
                            )}

                          </div>

                        </div>



                        <button

                          onClick={handleCheckout}

                          className="w-full py-4 bg-red-600 text-white rounded-xl font-black text-lg hover:bg-red-700 transition-all uppercase tracking-tighter"

                        >

                          Checkout Now

                        </button>

                      </div>

                    )}



                    {checkoutStep === 4 && vipOrderData && (

                      <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">

                        <h4 className="font-bold text-gray-800 mb-4">Pay with VIP Card</h4>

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

                    )}





                    {checkoutStep === 2 && (

                      <div className="py-8 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">

                        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />

                        <p className="text-gray-600 font-bold uppercase tracking-widest text-xs">Authenticating Transaction...</p>

                      </div>

                    )}



                    {/* Legacy crypto panel removed */}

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

        onRefresh={() => {/* Refresh logic if needed, or pass fetch function if available */ }}

      />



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

      {/* Auth Modal */}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={handleAuthSuccess}
        theme="bold"
        storeSlug={store?.storeSlug || storeSlug}
      />

      {/* Product Details Modal */}

      <AnimatePresence>

        {selectedProduct && (

          <>

            {/* Enhanced Backdrop */}

            <motion.div

              key="bold-product-overlay"

              initial={{ opacity: 0 }}

              animate={{ opacity: 1 }}

              exit={{ opacity: 0 }}

              onClick={() => setSelectedProduct(null)}

              className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-lg"

            >

              <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/20 via-transparent to-pink-900/10" />

            </motion.div>



            {/* Main Modal - Mobile First Design */}

            <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center p-0 sm:p-4 pointer-events-none">

              <motion.div

                key="bold-product-modal"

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



                      {/* Close Button - Desktop */}

                      <button

                        onClick={() => setSelectedProduct(null)}

                        className="hidden sm:flex absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-colors"

                      >

                        <X className="w-5 h-5 text-gray-600" />

                      </button>



                      {/* Image Navigation Dots */}

                      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">

                        {getProductImages(selectedProduct.images).map((_, i) => (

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



                      {/* Specifications - Only for physical stores with actual data */}

                      {!isDigital && (selectedProduct.weight || selectedProduct.dimensions) && (

                        <div className="mb-8">

                          <h3 className="text-lg font-semibold text-gray-900 mb-3">Specifications</h3>

                          <div className="space-y-2">

                            {selectedProduct.weight && (

                              <div className="flex justify-between py-2 border-b border-gray-100">

                                <span className="text-gray-500">Weight</span>

                                <span className="text-gray-800 font-medium">{selectedProduct.weight}g</span>

                              </div>

                            )}

                            {selectedProduct.dimensions?.length && (

                              <div className="flex justify-between py-2 border-b border-gray-100">

                                <span className="text-gray-500">Length</span>

                                <span className="text-gray-800 font-medium">{selectedProduct.dimensions.length} cm</span>

                              </div>

                            )}

                            {selectedProduct.dimensions?.width && (

                              <div className="flex justify-between py-2 border-b border-gray-100">

                                <span className="text-gray-500">Width</span>

                                <span className="text-gray-800 font-medium">{selectedProduct.dimensions.width} cm</span>

                              </div>

                            )}

                            {selectedProduct.dimensions?.height && (

                              <div className="flex justify-between py-2 border-b border-gray-100">

                                <span className="text-gray-500">Height</span>

                                <span className="text-gray-800 font-medium">{selectedProduct.dimensions.height} cm</span>

                              </div>

                            )}

                          </div>

                        </div>

                      )}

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

                        className="flex-1 py-3.5 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 relative overflow-hidden group"

                      >

                        <div className="absolute inset-0 bg-gradient-to-r from-purple-700 via-purple-600 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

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



      {/* Legacy CryptoCheckoutModal removed */}

      {/* Auth Modal */}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLoginSuccess={handleAuthSuccess}
        theme="light"
        storeSlug={store?.storeSlug || storeSlug}
      />

    </div >

  );

};



export default BoldTemplate;

