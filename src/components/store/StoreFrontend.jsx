import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { ShoppingCart } from 'lucide-react';
import { getSubdomain, isSubdomainRequest, getCurrentStoreSlug } from '../../utils/subdomain';
import { getStoreBySlug, getStoreProducts } from '../../services/storeService';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import apiService from '../../services/api';
import { HeroSection, ProductGridSection, FeaturesSection, FooterSection } from './DynamicSections';
import { themeStructure } from '../../theme/themeStructure';
import BuilderSection, { BuilderProvider } from '../builder/BuilderSection';
import { instrumentBuilderSections } from '../../utils/builderInstrumentation';

import TemplateWrapper from '../templates/TemplateWrapper';
import DynamicTemplateRenderer from './DynamicTemplateRenderer';
import StoreNotFound from '../../pages/StoreNotFound';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import VIPCardPayment from '../checkout/VIPCardPayment';
import StoreCart from './StoreCart';
import MyOrders from '../../pages/MyOrders';
import Downloads from '../../pages/Downloads';
import StoreCustomPage from './StoreCustomPage';
import SharedStoreNavbar from '../templates/SharedStoreNavbar';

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

const legacyTemplatesNeedingCartShortcut = new Set([
  'modern',
  'elegant',
  'bold',
  'dark',
  'storefront',
  'portfolio'
]);

const normalizeStorefrontProducts = (items = []) => (
  Array.isArray(items)
    ? items.map(product => ({
      ...product,
      images: getProductImages(product?.images)
    }))
    : []
);

const StoreFrontend = ({ storeSlug: propSlug, isPreview, useDynamicTemplate = true }) => {
  const { slug: pathSlug, storeId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isBuilder = searchParams.get('builder') === 'true';
  const isPreviewMode = isPreview || !!storeId;
  const { cart, setCart, cartOpen, setCartOpen, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { checkAuth: authCheckAuth } = useAuth();

  // Page routing detection — initial value from URL
  const initPage = (() => {
    const qPage = searchParams.get('page');
    if (qPage && qPage !== 'home') return qPage;
    if (location.pathname.endsWith('/cart')) return 'cart';
    if (location.pathname.endsWith('/orders')) return 'orders';
    if (location.pathname.endsWith('/downloads')) return 'downloads';
    if (location.pathname.includes('/pages/')) return 'custom';
    return 'home';
  })();
  const initPageParam = (() => {
    const qSlug = searchParams.get('pageSlug');
    if (qSlug) return qSlug;
    const match = location.pathname.match(/\/pages\/([^/]+)/);
    return match ? match[1] : null;
  })();

  const [currentPage, setCurrentPage] = useState(initPage);
  const [pageParam, setPageParam] = useState(initPageParam);

  // Listen for CHANGE_PAGE from parent (StoreBuilder iframe communication)
  useEffect(() => {
    function handleMessage(event) {
      const { data } = event;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'CHANGE_PAGE') {
        setCurrentPage(data.page || 'home');
        setPageParam(data.pageSlug || null);
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // ── Builder live state (receives real-time edits from parent StoreBuilder via postMessage) ──
  const [liveOverrides, setLiveOverrides] = useState(null);
  const [liveGlobalStyles, setLiveGlobalStyles] = useState(null);
  const [selectedSectionId, setSelectedSectionId] = useState(null);

  // State
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);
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

  // ── Dynamic Template Rendering ──
  // hasTemplateCode: null = not checked yet, true = TemplateCode doc exists, false = no doc
  const [hasTemplateCode, setHasTemplateCode] = useState(null);
  const [dynamicFailed, setDynamicFailed] = useState(false);
  const templateCheckRef = useRef(false);
  const storefrontRef = useRef(null);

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

  // Load store data when slug or preview mode changes
  useEffect(() => {
    fetchStoreData();
  }, [propSlug, pathSlug, storeId, isPreviewMode]);

  const fetchStoreData = async () => {
    const storeSlug = propSlug || pathSlug || getCurrentStoreSlug();
    console.log(`🔍 [StoreFrontend] Fetching data for slug: ${storeSlug || 'none'}`, { propSlug, pathSlug, isPreviewMode, storeId });

    try {
      setLoading(true);

      let storeResponse;
      let productsResponse;

      if (isPreviewMode && storeId) {
        console.log(`🛠️ [StoreFrontend] Loading PREVIEW for storeId: ${storeId}`);
        const response = await apiService.get(`/api/stores/${storeId}/preview`);
        storeResponse = response.data.data.store;
        productsResponse = response.data.data.products;
      } else if (storeSlug) {
        console.log(`📦 [StoreFrontend] Loading public/auth data for slug: ${storeSlug}`);
        storeResponse = await getStoreBySlug(storeSlug);
        productsResponse = await getStoreProducts(storeSlug);
      } else {
        console.warn('⚠️ [StoreFrontend] No slug or storeId found');
        setLoading(false);
        return;
      }

      const storeInfo = storeResponse?.store || storeResponse;
      const productsData = productsResponse.products || productsResponse.data?.products || productsResponse || [];
      const safeProductsData = normalizeStorefrontProducts(productsData);

      if (storeInfo) {
        console.log('✅ [StoreFrontend] Store data loaded successfully:', storeInfo.storeName);
        console.log('🔍 STORETYPE CHECK:', storeInfo?.storeType, '| isDigital:', storeInfo?.storeType === 'digital');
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

        // Check for user session (use store-scoped keys)
        const tokenKey = `customer_token_${storeInfo.storeSlug}`;
        const userKey = `customer_user_${storeInfo.storeSlug}`;

        let token = localStorage.getItem(tokenKey);
        let userData = localStorage.getItem(userKey);

        // Check for OAuth params in URL
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get('customer_token');
        const urlName = urlParams.get('customer_name');

        if (urlToken && urlName) {
          token = urlToken;
          userData = JSON.stringify({ name: urlName, isGoogleAuth: true });
          localStorage.setItem(tokenKey, token);
          localStorage.setItem(userKey, userData);

          // Also persist to generic keys so AuthContext can find them
          localStorage.setItem('token', token);
          sessionStorage.setItem('token', token);
          window.__auth_token = token;
          localStorage.setItem('user', userData);
          window.__auth_user = JSON.parse(userData);

          // Clean URL
          const url = new URL(window.location.href);
          url.searchParams.delete('customer_token');
          url.searchParams.delete('customer_name');
          window.history.replaceState({}, document.title, url.toString());
          toast.success(`Welcome, ${urlName}! 👋`);

          // Re-check auth so AuthContext picks up the new token
          if (authCheckAuth) {
            authCheckAuth();
          }
        }

        if (userData) {
          try {
            setUser(JSON.parse(userData));
          } catch (e) { }
        }

        // Load recently viewed
        const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
        setRecentlyViewed(viewed);

        // Load wishlist from localStorage
        const savedWishlist = JSON.parse(localStorage.getItem('storeWishlist') || '[]');
        setWishlist(savedWishlist);
      } else {
        console.error('❌ [StoreFrontend] Fetch returned no store info');
        toast.error('Store details not found');
      }
    } catch (error) {
      console.error('❌ [StoreFrontend] Failed to fetch store data:', error);
      toast.error('Store not found');
    } finally {
      setLoading(false);
    }
  };

  const handleGlobalClick = (e) => {
    if (isBuilder) {
      const section = e.target.closest('[data-builder-section]') || e.target.closest('section, footer');
      if (section) {
        const sectionId = section.getAttribute('data-builder-section');
        if (sectionId) {
          setSelectedSectionId(sectionId);
          window.parent.postMessage({
            type: 'SELECT_SECTION',
            payload: sectionId
          }, '*');
        }
      }
    }
  };

  // ── Listen for real-time design updates from parent StoreBuilder ──
  useEffect(() => {
    if (!isBuilder) return;

    const handleBuilderMessage = (event) => {
      const { type, payload } = event.data || {};

      if (type === 'UPDATE_DESIGN' && payload) {
        // Live overrides and global styles from the builder's PropertiesPanel
        if (payload.overrides !== undefined) {
          setLiveOverrides(payload.overrides);
        }
        if (payload.globalStyles !== undefined) {
          setLiveGlobalStyles(payload.globalStyles);
        }
      }

      if (type === 'HIGHLIGHT_SECTION') {
        setSelectedSectionId(payload);
      }

      if (type === 'DESELECT_SECTION') {
        setSelectedSectionId(null);
      }
    };

    window.addEventListener('message', handleBuilderMessage);
    return () => window.removeEventListener('message', handleBuilderMessage);
  }, [isBuilder]);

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
    const normalizedProductType = (product.type || (store?.storeType === 'physical' ? 'physical' : 'digital')).toString().toUpperCase();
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
      maxQuantity: variant?.stock || product.stock,
      productType: normalizedProductType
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
    setCartOpen(true);
    toast.success('Added to cart! 🛒');
  };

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
    toast.success(`Coupon ${code} applied successfully!`);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    toast.success('Logged in successfully!');
  };

  const handleLogout = () => {
    setUser(null);
    if (store?.storeSlug) {
      localStorage.removeItem(`customer_token_${store?.storeSlug}`);
      localStorage.removeItem(`customer_user_${store?.storeSlug}`);
    }
    localStorage.removeItem('storeUser'); // Fallback cleanup
    toast.success('Logged out');
  };

  const shareProduct = async (product) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: product.description,
          url: window.location.href
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  // ── DB-level check: does this store have a TemplateCode document? ──
  useEffect(() => {
    if (!store?._id || templateCheckRef.current || !useDynamicTemplate) return;
    templateCheckRef.current = true;

    apiService.get(`/api/template-code/${store._id}/public`)
      .then(response => {
        const data = response?.data?.data || response?.data;
        if (data && data.publishedCode) {
          setHasTemplateCode(true);
        } else {
          setHasTemplateCode(false);
        }
      })
      .catch(() => {
        setHasTemplateCode(false);
      });
  }, [store?._id, useDynamicTemplate]);

  // Callback when dynamic rendering fails — silently revert to hardcoded
  const handleDynamicFailed = useCallback(() => {
    console.warn('[StoreFrontend] Dynamic template failed, using hardcoded fallback');
    setDynamicFailed(true);
  }, []);

  const design = store?.storeDesign;
  const activeOverrides = liveOverrides || design?.overrides || {};
  const activeGlobalStyles = liveGlobalStyles || design?.globalStyles || {};
  const effectiveStore = useMemo(() => {
    if (!store) return store;

    const heroSettings = activeOverrides?.hero?.settings || {};
    const nextStore = { ...store };

    if (heroSettings.title !== undefined) {
      nextStore.heroTitle = heroSettings.title;
    }

    if (heroSettings.subtitle !== undefined || heroSettings.description !== undefined) {
      const subtitle = heroSettings.subtitle !== undefined ? heroSettings.subtitle : heroSettings.description;
      nextStore.description = subtitle;
      nextStore.shortDescription = subtitle;
    }

    if (heroSettings.backgroundImage) {
      nextStore.banner = heroSettings.backgroundImage;
    }

    return nextStore;
  }, [store, activeOverrides]);

  useLayoutEffect(() => {
    if (!storefrontRef.current || !effectiveStore) return;

    instrumentBuilderSections(storefrontRef.current, {
      templateId: effectiveStore.template || 'modern',
      overrides: activeOverrides,
      isBuilder,
      selectedSectionId
    });
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!store && !loading) {
    return <StoreNotFound />;
  }



  // Determine if we should use the dynamic renderer:
  // 1. useDynamicTemplate prop must be true (defaults to false — emergency off switch)
  // 2. DB check confirmed TemplateCode document exists (hasTemplateCode === true)
  // 3. Dynamic rendering hasn't failed for this session
  // 4. Not in builder mode (builder uses its own rendering)
  const shouldUseDynamic = useDynamicTemplate
    && hasTemplateCode === true
    && !dynamicFailed
    && !isBuilder;

  // Shared template props object
  const sharedTemplateProps = {
    store: effectiveStore,
    products,
    categories,
    cart,
    setCart,
    wishlist,
    setWishlist,
    cartOpen,
    setCartOpen,
    quickViewOpen,
    setQuickViewOpen,
    selectedProduct,
    setSelectedProduct,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    addToCart,
    removeFromCart,
    updateQuantity,
    toggleWishlist,
    toggleCompare,
    openQuickView,
    shareProduct,
    cartTotal,
    cartDiscount,
    applyCoupon,
    themeColors,
    themeMode,
    toggleTheme,
    user,
    handleLogin,
    handleLogout,
    currency,
    setCurrency,
    viewMode,
    setViewMode,
    sortBy,
    setSortBy,
    selectedFilters,
    setSelectedFilters,
    showFilters,
    setShowFilters,
    filteredProducts,
    recentlyViewed,
    setRecentlyViewed,
    isBuilder,
    isPreview: isPreviewMode,
    overrides: activeOverrides,
    globalStyles: activeGlobalStyles,
    selectedSectionId,
    currentPage,
    pageParam
  };

  const renderAddedBuilderSections = () => {
    const baseIds = new Set((themeStructure[effectiveStore?.template || 'modern'] || []).map(section => section.id));
    const addedSections = Object.entries(activeOverrides || {})
      .filter(([id, block]) => block?.type && !baseIds.has(id))
      .filter(([, block]) => isBuilder || block.isVisible !== false);

    if (addedSections.length === 0) return null;

    const renderByType = (id, block) => {
      const type = block.type;
      const settings = block.settings || {};
      const hiddenClass = block.isVisible === false && isBuilder ? 'opacity-50 grayscale' : '';

      let content;
      if (type === 'hero') {
        content = <HeroSection settings={settings} store={effectiveStore} />;
      } else if (type === 'product-grid') {
        content = <ProductGridSection settings={settings} products={products} addToCart={addToCart} />;
      } else if (type === 'features') {
        content = <FeaturesSection settings={settings} />;
      } else if (type === 'footer') {
        content = <FooterSection settings={settings} store={effectiveStore} />;
      } else {
        content = (
          <section className="bg-white px-6 py-16 text-gray-900">
            <div className="mx-auto max-w-5xl">
              <h2 className="text-3xl font-bold">{settings.title || 'Custom Section'}</h2>
              <p className="mt-4 text-gray-600">{settings.description || settings.subtitle || 'Edit this section from the builder panel.'}</p>
            </div>
          </section>
        );
      }

      return (
        <BuilderSection key={id} id={id} type={type} isBuilder={isBuilder}>
          <div className={hiddenClass}>{content}</div>
        </BuilderSection>
      );
    };

    return <>{addedSections.map(([id, block]) => renderByType(id, block))}</>;
  };

  // Fallback renderer — returns the target page view or hardcoded ThemeRenderer
  const renderFallback = () => {
    const slugToUse = effectiveStore?.storeSlug || effectiveStore?.slug || propSlug || pathSlug;
    if (currentPage && currentPage !== 'home') {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
          <BuilderSection id="navbar" type="navbar" isBuilder={isBuilder}>
            <SharedStoreNavbar {...sharedTemplateProps} />
          </BuilderSection>

          <main className="flex-1 pt-28 pb-16 max-w-7xl mx-auto px-4 w-full">
            {currentPage === 'cart' && (
              <BuilderSection id="cart-section" type="cart" isBuilder={isBuilder}>
                <StoreCart storeSlug={slugToUse} />
              </BuilderSection>
            )}
            {currentPage === 'orders' && (
              <BuilderSection id="orders-section" type="orders" isBuilder={isBuilder}>
                <MyOrders storeSlug={slugToUse} />
              </BuilderSection>
            )}
            {currentPage === 'downloads' && (
              <BuilderSection id="downloads-section" type="downloads" isBuilder={isBuilder}>
                <Downloads storeSlug={slugToUse} />
              </BuilderSection>
            )}
            {(currentPage === 'custom' || currentPage === 'custom_page') && (
              <BuilderSection id="custom-page-section" type="custom-page" isBuilder={isBuilder}>
                <StoreCustomPage storeSlug={slugToUse} pageSlug={pageParam} />
              </BuilderSection>
            )}
          </main>

          <BuilderSection id="footer" type="footer" isBuilder={isBuilder}>
            <footer className="py-12 border-t border-white/10 text-center text-gray-500 text-sm">
              © {effectiveStore?.storeName || 'Store'}
            </footer>
          </BuilderSection>
        </div>
      );
    }

    return (
      <ThemeRenderer
        {...sharedTemplateProps}
        storeLogo={store?.logo}
      />
    );
  };

  const currentTemplateId = effectiveStore?.template || 'modern';
  const currentStoreSlug = effectiveStore?.storeSlug || effectiveStore?.slug || propSlug || pathSlug;
  const shouldShowCartShortcut = !isBuilder
    && effectiveStore?.storeType !== 'digital'
    && legacyTemplatesNeedingCartShortcut.has(currentTemplateId)
    && currentStoreSlug;
  const cartItemCount = Array.isArray(cart)
    ? cart.reduce((count, item) => count + (item.quantity || 1), 0)
    : 0;
  const cartUrl = isSubdomainRequest() ? '/cart' : `/${currentStoreSlug}/cart`;

  return (
    <BuilderProvider selectedSectionId={selectedSectionId}>
      <div
        ref={storefrontRef}
        onClickCapture={handleGlobalClick}
      >
        {shouldUseDynamic ? (
          <DynamicTemplateRenderer
            storeId={store._id}
            fallbackRender={renderFallback}
            onDynamicFailed={handleDynamicFailed}
            {...sharedTemplateProps}
          />
        ) : (
          renderFallback()
        )}
        {renderAddedBuilderSections()}
        {shouldShowCartShortcut && (
          <a
            href={cartUrl}
            title="Open cart"
            aria-label="Open cart"
            className="fixed bottom-5 right-5 z-[60] inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-2xl shadow-blue-900/25 transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300"
          >
            <ShoppingCart className="h-6 w-6" />
            {cartItemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-black text-white">
                {cartItemCount > 9 ? '9+' : cartItemCount}
              </span>
            )}
          </a>
        )}
      </div>
    </BuilderProvider>
  );
};

export default StoreFrontend;
