import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { getSubdomain, isSubdomainRequest, getCurrentStoreSlug } from '../../utils/subdomain';
import { getStoreBySlug, getStoreProducts } from '../../services/storeService';
import { getImageUrl } from '../../utils/imageHelpers';
import apiService from '../../services/api';
import { HeroSection, ProductGridSection, FeaturesSection, FooterSection } from './DynamicSections';
import { themeStructure } from '../../theme/themeStructure';

import TemplateWrapper from '../templates/TemplateWrapper';
import StoreNotFound from '../../pages/StoreNotFound';

const ThemeRenderer = (props) => {
  const templateId = props.store?.template || 'modern';
  return (
    <TemplateWrapper
      templateId={templateId}
      {...props}
      storeLogo={props.store?.logo}
    />
  );
};

const StoreFrontend = ({ storeSlug: propSlug, isPreview }) => {
  const { slug: pathSlug, storeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isBuilder = searchParams.get('builder') === 'true';
  const isPreviewMode = isPreview || !!storeId;

  // State
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [themeMode, setThemeMode] = useState('light');
  const [currency, setCurrency] = useState('INR');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('featured');
  const [compareList, setCompareList] = useState([]);
  const [user, setUser] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState({
    priceRange: [0, 1000],
    rating: 0,
    availability: 'all'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [productReviews, setProductReviews] = useState({});
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [checkoutStep, setCheckoutStep] = useState(1);

  // Refs
  const searchRef = useRef(null);
  const headerRef = useRef(null);

  // Theme colors based on store
  const themeColors = store?.theme?.colors || {
    primary: '#8B5CF6',
    secondary: '#EC4899',
    accent: '#3B82F6',
    background: '#F8FAFC',
    text: '#1F2937'
  };

  // Apply theme to CSS variables
  useEffect(() => {
    if (themeColors) {
      Object.entries(themeColors).forEach(([key, value]) => {
        document.documentElement.style.setProperty(`--${key}-color`, value);
      });
    }
  }, [themeColors]);

  // Toggle theme mode
  const toggleTheme = () => {
    setThemeMode(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Load store data when subdomain is detected
  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      setLoading(true);
      // 1. Check prop slug
      // 2. Check path slug (:slug in route)
      // 3. Check subdomain
      const storeSlug = propSlug || pathSlug || getCurrentStoreSlug();

      let storeResponse;
      let productsResponse;

      if (isPreviewMode && storeId) {
        const response = await apiService.get(`/api/stores/${storeId}/preview`);
        storeResponse = response.data.data.store;
        productsResponse = response.data.data.products;
      } else if (storeSlug) {
        storeResponse = await getStoreBySlug(storeSlug);
        productsResponse = await getStoreProducts(storeSlug);
      } else {
        setLoading(false);
        return;
      }

      const storeInfo = storeResponse?.store || storeResponse;
      const productsData = productsResponse.products || productsResponse.data?.products || productsResponse || [];
      const safeProductsData = Array.isArray(productsData) ? productsData : [];

      if (storeInfo) {
        setStore(storeInfo);
        if (storeInfo.settings?.currency) {
          setCurrency(storeInfo.settings.currency);
        }
        setProducts(safeProductsData);
        const uniqueCategories = ['All', ...new Set(safeProductsData.map(p => p.category).filter(Boolean))];
        setCategories(uniqueCategories);

        // Initialize product reviews
        const reviews = {};
        safeProductsData.forEach(product => {
          if (product._id) {
            reviews[product._id] = product.reviews || [];
          }
        });
        setProductReviews(reviews);

        // Check for user session
        const userData = localStorage.getItem('storeUser');
        if (userData) {
          setUser(JSON.parse(userData));
        }

        // Load recently viewed
        const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
        setRecentlyViewed(viewed);

        // Load cart from localStorage
        const savedCart = JSON.parse(localStorage.getItem('storeCart') || '[]');
        setCart(savedCart);

        // Load wishlist from localStorage
        const savedWishlist = JSON.parse(localStorage.getItem('storeWishlist') || '[]');
        setWishlist(savedWishlist);
      }
    } catch (error) {
      console.error('❌ Failed to fetch store data:', error);
      toast.error('Store not found');
    } finally {
      setLoading(false);
    }
  };

  const handleGlobalClick = (e) => {
    if (isBuilder) {
      const section = e.target.closest('[data-builder-section]');
      if (section) {
        const sectionId = section.getAttribute('data-builder-section');
        window.parent.postMessage({
          type: 'SELECT_SECTION',
          payload: sectionId
        }, '*');
      }
    }
  };

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('storeCart', JSON.stringify(cart));
  }, [cart]);

  // Save wishlist to localStorage
  useEffect(() => {
    localStorage.setItem('storeWishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    const matchesPrice = product.price >= selectedFilters.priceRange[0] && product.price <= selectedFilters.priceRange[1];
    const matchesRating = (product.rating || 0) >= selectedFilters.rating;
    const matchesAvailability = selectedFilters.availability === 'all' ||
      (selectedFilters.availability === 'in-stock' && product.stock > 0) ||
      (selectedFilters.availability === 'out-of-stock' && product.stock === 0);
    return matchesSearch && matchesCategory && matchesPrice && matchesRating && matchesAvailability;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest': return new Date(a.createdAt) - new Date(b.createdAt);
      case 'price-low': return a.price - b.price;
      case 'price-high': return b.price - a.price;
      case 'popular': return (b.salesCount || 0) - (a.salesCount || 0);
      case 'rating': return (b.averageRating || 0) - (a.averageRating || 0);
      default: return 0;
    }
  });

  // Helper Methods
  const addToCart = (product, variant = null) => {
    if (isBuilder) {
      toast.error('Actions are disabled in builder mode');
      return;
    }
    const cartItem = {
      productId: product._id,
      variantId: variant?.id || 'default',
      name: product.name,
      variantName: variant?.name,
      price: variant?.price || product.price,
      priceUSD: product.priceUSD,
      currencyPreference: product.currencyPreference || 'INR',
      comparePrice: product.comparePrice,
      image: getImageUrl(product.images?.[0]),
      quantity: 1,
      maxQuantity: variant?.stock || product.stock
    };

    setCart(prev => {
      const existingItem = prev.find(item =>
        item.productId === product._id && item.variantId === cartItem.variantId
      );

      if (existingItem) {
        if (existingItem.quantity < cartItem.maxQuantity) {
          return prev.map(item =>
            item.productId === product._id && item.variantId === cartItem.variantId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        } else {
          toast.error('Maximum quantity reached');
          return prev;
        }
      }
      return [...prev, cartItem];
    });
    toast.success('Added to cart! 🛒');
  };

  const removeFromCart = (productId, variantId = 'default') => {
    setCart(prev => prev.filter(item =>
      !(item.productId === productId && item.variantId === variantId)
    ));
    toast.success('Removed from cart');
  };

  const updateQuantity = (productId, variantId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId, variantId);
      return;
    }
    setCart(prev => prev.map(item =>
      item.productId === productId && item.variantId === variantId
        ? { ...item, quantity: Math.min(newQuantity, item.maxQuantity) }
        : item
    ));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartDiscount = cart.reduce((sum, item) =>
    sum + ((item.comparePrice || 0) - item.price) * item.quantity, 0
  );

  const toggleWishlist = (product) => {
    const productId = product._id || product.id;
    if (wishlist.includes(productId)) {
      toast.success('Already in wishlist');
      return;
    }
    setWishlist(prev => [...prev, productId]);
    toast.success('Added to wishlist');
  };

  const toggleCompare = (product) => {
    setCompareList(prev => {
      if (prev.some(p => p._id === product._id)) return prev;
      return [...prev, product];
    });
    toast.success('Added to compare');
  };

  const openQuickView = (product) => {
    setSelectedProduct(product);
    setQuickViewOpen(true);
  };

  const applyCoupon = (code) => {
    if (code === 'SAVE10') return 0.1;
    return 0;
  };

  const shareProduct = (product) => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied');
  };

  const handleLogin = () => { toast.success('Login clicked'); };
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('storeUser');
    toast.success('Logged out');
  };

  // Builder Mode Logic
  const [design, setDesign] = useState(null);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const builderMode = searchParams.get('builder') === 'true';
    // setIsBuilder(builderMode); // Removed as isBuilder is now a const

    if (builderMode) {
      window.parent.postMessage({ type: 'PREVIEW_READY' }, '*');
      const handleMessage = (event) => {
        const { type, payload } = event.data;
        if (type === 'UPDATE_DESIGN') {
          setDesign(payload);
          if (payload.globalStyles?.fontFamily) {
            document.documentElement.style.setProperty('--font-primary', payload.globalStyles.fontFamily);
          }
        }
      };
      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }
  }, []);

  useEffect(() => {
    if (store?.storeDesign) {
      setDesign(store.storeDesign);
    }
  }, [store]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading Store...</div>;
  if (!store) return <StoreNotFound />;

  const handleDragOver = (e) => {
    if (isBuilder) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    }
  };
  const handleDrop = (e) => {
    if (isBuilder) {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/react-dnd');
      if (type) {
        window.parent.postMessage({
          type: 'ADD_SECTION',
          payload: type
        }, '*');
      }
    }
  };

  return (
    <div
      onClickCapture={handleGlobalClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ThemeRenderer
        store={store}
        products={products}
        categories={categories}
        cart={cart}
        setCart={setCart}
        wishlist={wishlist}
        setWishlist={setWishlist}
        cartOpen={cartOpen}
        setCartOpen={setCartOpen}
        quickViewOpen={quickViewOpen}
        setQuickViewOpen={setQuickViewOpen}
        selectedProduct={selectedProduct}
        setSelectedProduct={setSelectedProduct}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        addToCart={addToCart}
        removeFromCart={removeFromCart}
        updateQuantity={updateQuantity}
        toggleWishlist={toggleWishlist}
        toggleCompare={toggleCompare}
        openQuickView={openQuickView}
        shareProduct={shareProduct}
        cartTotal={cartTotal}
        cartDiscount={cartDiscount}
        applyCoupon={applyCoupon}
        themeColors={themeColors}
        themeMode={themeMode}
        toggleTheme={toggleTheme}
        user={user}
        handleLogin={handleLogin}
        handleLogout={handleLogout}
        currency={currency}
        setCurrency={setCurrency}
        viewMode={viewMode}
        setViewMode={setViewMode}
        sortBy={sortBy}
        setSortBy={setSortBy}
        selectedFilters={selectedFilters}
        setSelectedFilters={setSelectedFilters}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        filteredProducts={filteredProducts}
        recentlyViewed={recentlyViewed}
        setRecentlyViewed={setRecentlyViewed}

        // Strict V2 Props
        isBuilder={isBuilder}
        isPreview={isPreviewMode}
        overrides={design?.overrides || {}}
        globalStyles={design?.globalStyles || {}}
      />
    </div>
  );
};

export default StoreFrontend;
