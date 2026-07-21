import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import apiService from '../../services/api';
import DynamicTemplateRenderer from '../store/DynamicTemplateRenderer';
import { injectSectionIds } from '../../utils/sectionDetector';

/**
 * TemplatePreviewPage
 * 
 * A standalone page rendered inside an iframe for live template previewing.
 * Route: /template-preview/:storeId
 * 
 * Communication with parent via postMessage:
 *   Receives: { type: 'UPDATE_CODE', code: string, css?: string }
 *   Receives: { type: 'HIGHLIGHT_SECTION', sectionId: string | null }
 *   Sends:    { type: 'READY' }
 *   Sends:    { type: 'SECTION_CLICKED', sectionId: string }
 *   Sends:    { type: 'RENDER_SUCCESS' }
 *   Sends:    { type: 'RENDER_ERROR', error: string }
 */
const TemplatePreviewPage = () => {
  const { storeId } = useParams();
  const location = useLocation();

  // Store data
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Live code from parent
  const [liveCode, setLiveCode] = useState(null);
  const [liveCSS, setLiveCSS] = useState(null);
  const [highlightedSection, setHighlightedSection] = useState(null);
  const [renderError, setRenderError] = useState(null);

  // Page routing state
  const searchParams = new URLSearchParams(location.search);
  const [currentPage, setCurrentPage] = useState(searchParams.get('page') || 'home');
  const [pageParam, setPageParam] = useState(searchParams.get('pageSlug') || null);

  const readyRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setCurrentPage(params.get('page') || 'home');
    setPageParam(params.get('pageSlug') || null);
  }, [location.search]);

  // Patch Web Animations API + hide dev error overlays
  useEffect(() => {
    // Sanitize iterationCount to prevent NaN errors from framer-motion
    const origAnimate = Element.prototype.animate;
    Element.prototype.animate = function(keyframes, options) {
      if (options && typeof options === 'object') {
        if (options.iterations !== undefined && (isNaN(options.iterations) || options.iterations < 0)) {
          options.iterations = Infinity;
        }
      }
      try {
        return origAnimate.call(this, keyframes, options);
      } catch (e) {
        // Silently swallow animation errors in preview
        return { cancel: () => {}, finished: Promise.resolve(), play: () => {}, pause: () => {} };
      }
    };

    // Suppress error events for animation issues
    const errorHandler = (e) => {
      if (e.message && (e.message.includes('iterationCount') || e.message.includes('animate'))) {
        e.preventDefault();
        e.stopPropagation();
        return true;
      }
    };
    window.addEventListener('error', errorHandler, true);

    // Hide webpack dev server error overlay
    const observer = new MutationObserver(() => {
      const overlay = document.getElementById('webpack-dev-server-client-overlay');
      if (overlay) overlay.style.display = 'none';
      document.querySelectorAll('iframe').forEach(f => {
        try {
          if (f.style && f.style.position === 'fixed') f.style.display = 'none';
        } catch(e) {}
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });

    return () => {
      Element.prototype.animate = origAnimate;
      window.removeEventListener('error', errorHandler, true);
      observer.disconnect();
    };
  }, []);

  // Load store data on mount
  useEffect(() => {
    if (!storeId) return;

    async function loadStoreData() {
      try {
        setLoading(true);
        setError(null);

        // Get store by ID — use the public endpoint
        const storeRes = await apiService.get(`/api/template-code/${storeId}/public`);
        const templateData = storeRes?.data?.data || storeRes?.data;

        // Also fetch store info (try storeId as slug first, then by ID)
        let storeInfo = null;
        let productsInfo = null;
        try {
          // Try getting store data from public stores API
          const storesRes = await apiService.get(`/api/stores/${storeId}/preview`);
          const resData = storesRes?.data?.data || storesRes?.data;
          storeInfo = resData?.store || resData;
          productsInfo = resData?.products;
        } catch (e) {
          // If preview fails, try looking up by the storeId directly
          try {
            const publicRes = await apiService.get(`/api/public/stores`);
            const allStores = publicRes?.data?.data?.stores || publicRes?.data?.stores || [];
            storeInfo = allStores.find(s => s._id === storeId);
          } catch (e2) {
            console.warn('[PreviewPage] Could not load store info:', e2);
          }
        }

        if (storeInfo) {
          setStore(storeInfo);

          // Load products for this store
          if (productsInfo && productsInfo.length > 0) {
            setProducts(productsInfo);
            const cats = [...new Set(productsInfo.map(p => p.category).filter(Boolean))];
            setCategories(cats);
          } else {
            try {
              const slug = storeInfo.storeSlug || storeInfo.slug;
              if (slug) {
                const productsRes = await apiService.get(`/api/stores/${slug}/products`);
                const productData = productsRes?.data?.data || [];
                setProducts(productData);

                // Extract categories
                const cats = [...new Set(productData.map(p => p.category).filter(Boolean))];
                setCategories(cats);
              }
            } catch (e) {
              console.warn('[PreviewPage] Could not load products:', e);
            }
          }
        }

        // Set initial code from DB if available
        if (templateData?.publishedCode && !liveCode) {
          setLiveCode(templateData.publishedCode);
        }

        setLoading(false);

        // Send READY to parent
        if (!readyRef.current) {
          readyRef.current = true;
          window.parent.postMessage({ type: 'READY' }, '*');
        }
      } catch (err) {
        console.error('[PreviewPage] Load error:', err);
        setError('Failed to load store data');
        setLoading(false);
      }
    }

    loadStoreData();
  }, [storeId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Listen for messages from parent (TemplatePreview component)
  useEffect(() => {
    function handleMessage(event) {
      const { data } = event;
      if (!data || typeof data !== 'object') return;

      switch (data.type) {
        case 'UPDATE_CODE':
          setLiveCode(data.code);
          if (data.css !== undefined) {
            setLiveCSS(data.css);
          }
          setRenderError(null);
          break;

        case 'HIGHLIGHT_SECTION':
          setHighlightedSection(data.sectionId || null);
          break;

        case 'CHANGE_PAGE':
          setCurrentPage(data.page || 'home');
          setPageParam(data.pageSlug || null);
          break;

        default:
          break;
      }
    }

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Handle section clicks in the preview
  useEffect(() => {
    function handleClick(e) {
      // Find the nearest element with data-section-id
      let target = e.target;
      while (target && target !== document.body) {
        const sectionId = target.getAttribute('data-section-id');
        if (sectionId) {
          e.preventDefault();
          e.stopPropagation();
          window.parent.postMessage({
            type: 'SECTION_CLICKED',
            sectionId
          }, '*');
          return;
        }
        target = target.parentElement;
      }
    }

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  // Apply highlight styling
  useEffect(() => {
    // Remove old highlights
    document.querySelectorAll('[data-section-id]').forEach(el => {
      el.classList.remove('preview-section-highlighted');
    });

    // Add new highlight
    if (highlightedSection) {
      const el = document.querySelector(`[data-section-id="${highlightedSection}"]`);
      if (el) {
        el.classList.add('preview-section-highlighted');
      }
    }
  }, [highlightedSection]);

  // Inject live CSS
  useEffect(() => {
    const styleId = 'preview-live-css';
    let styleEl = document.getElementById(styleId);

    if (liveCSS) {
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = styleId;
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = liveCSS;
    } else if (styleEl) {
      styleEl.remove();
    }

    return () => {
      const el = document.getElementById(styleId);
      if (el) el.remove();
    };
  }, [liveCSS]);

  // Dynamic rendering error handler
  const handleDynamicFailed = useCallback((err) => {
    const errorMsg = err?.message || String(err) || 'Compilation failed';
    setRenderError(errorMsg);
    window.parent.postMessage({
      type: 'RENDER_ERROR',
      error: errorMsg
    }, '*');
  }, []);

  // Render success handler
  const handleRenderSuccess = useCallback(() => {
    setRenderError(null);
    window.parent.postMessage({ type: 'RENDER_SUCCESS' }, '*');
  }, []);

  // Loading state
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p style={styles.loadingText}>Loading store preview...</p>
      </div>
    );
  }

  // Error state
  if (error && !liveCode) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorIcon}>⚠️</div>
        <h3 style={styles.errorTitle}>Preview Error</h3>
        <p style={styles.errorMessage}>{error}</p>
      </div>
    );
  }

  // Render error from compilation
  if (renderError) {
    return (
      <div style={styles.renderErrorContainer}>
        <div style={styles.errorBadge}>Compilation Error</div>
        <pre style={styles.errorPre}>{renderError}</pre>
        <p style={styles.errorHint}>Fix the code to see the preview update.</p>
      </div>
    );
  }

  // Prepare code with section IDs injected
  const processedCode = liveCode ? injectSectionIds(liveCode) : null;

  if (!processedCode) {
    return (
      <div style={styles.loadingContainer}>
        <p style={styles.loadingText}>Waiting for template code...</p>
      </div>
    );
  }

  // Build template props matching what StoreFrontend passes
  const templateProps = {
    store: store || {},
    products,
    categories,
    cart: [],
    setCart: () => {},
    wishlist: [],
    setWishlist: () => {},
    cartOpen: false,
    setCartOpen: () => {},
    quickViewOpen: false,
    setQuickViewOpen: () => {},
    selectedProduct: null,
    setSelectedProduct: () => {},
    searchQuery: '',
    setSearchQuery: () => {},
    selectedCategory: 'All',
    setSelectedCategory: () => {},
    addToCart: () => {},
    removeFromCart: () => {},
    updateQuantity: () => {},
    toggleWishlist: () => {},
    toggleCompare: () => {},
    openQuickView: () => {},
    shareProduct: () => {},
    cartTotal: 0,
    cartDiscount: 0,
    applyCoupon: () => {},
    themeColors: store?.storeDesign?.themeColors || {},
    themeMode: 'light',
    toggleTheme: () => {},
    user: null,
    handleLogin: () => {},
    handleLogout: () => {},
    currency: store?.currency || 'INR',
    setCurrency: () => {},
    viewMode: 'grid',
    setViewMode: () => {},
    sortBy: 'featured',
    setSortBy: () => {},
    selectedFilters: {},
    setSelectedFilters: () => {},
    showFilters: false,
    setShowFilters: () => {},
    filteredProducts: products,
    recentlyViewed: [],
    setRecentlyViewed: () => {},
    isBuilder: false,
    isPreview: true,
    overrides: store?.storeDesign?.overrides || {},
    globalStyles: store?.storeDesign?.globalStyles || {},
    selectedSectionId: null,
    currentPage,
    pageParam
  };

  return (
    <>
      {/* Highlight CSS */}
      <style>{`
        .preview-section-highlighted {
          outline: 3px solid #6366f1 !important;
          outline-offset: 2px !important;
          box-shadow: 0 0 0 6px rgba(99, 102, 241, 0.2) !important;
          transition: outline 0.2s ease, box-shadow 0.2s ease !important;
        }
        [data-section-id] {
          cursor: pointer;
          transition: outline 0.2s ease;
        }
        [data-section-id]:hover {
          outline: 2px dashed rgba(99, 102, 241, 0.4);
          outline-offset: 2px;
        }
        body {
          margin: 0;
          padding: 0;
          overflow-x: hidden;
        }
      `}</style>

      <DynamicTemplateRenderer
        storeId={storeId}
        liveCode={processedCode}
        fallbackRender={() => (
          <div style={styles.errorContainer}>
            <p style={styles.errorMessage}>Template rendering failed. Check console for details.</p>
          </div>
        )}
        onDynamicFailed={handleDynamicFailed}
        onRenderSuccess={handleRenderSuccess}
        {...templateProps}
      />
    </>
  );
};

const styles = {
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f1f5f9',
    gap: '16px'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e2e8f0',
    borderTopColor: '#6366f1',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite'
  },
  loadingText: {
    color: '#64748b',
    fontSize: '14px',
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  errorContainer: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#fef2f2',
    padding: '32px',
    textAlign: 'center'
  },
  errorIcon: {
    fontSize: '48px',
    marginBottom: '16px'
  },
  errorTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#991b1b',
    margin: '0 0 8px 0',
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  errorMessage: {
    fontSize: '14px',
    color: '#dc2626',
    margin: 0,
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  renderErrorContainer: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#1e1e1e',
    padding: '32px',
    textAlign: 'center'
  },
  errorBadge: {
    background: '#dc2626',
    color: 'white',
    padding: '6px 16px',
    borderRadius: '999px',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '16px',
    fontFamily: 'Inter, system-ui, sans-serif'
  },
  errorPre: {
    background: '#2d2d2d',
    color: '#f87171',
    padding: '20px',
    borderRadius: '8px',
    fontSize: '13px',
    maxWidth: '600px',
    width: '100%',
    textAlign: 'left',
    overflow: 'auto',
    maxHeight: '300px',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    fontFamily: '"Fira Code", "Consolas", monospace',
    border: '1px solid #404040'
  },
  errorHint: {
    color: '#94a3b8',
    fontSize: '13px',
    marginTop: '16px',
    fontFamily: 'Inter, system-ui, sans-serif'
  }
};

export default TemplatePreviewPage;
