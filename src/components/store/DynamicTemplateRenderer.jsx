import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import apiService from '../../services/api';
import * as imageHelpers from '../../utils/imageHelpers';

// Fallback routing imports
import StoreCart from './StoreCart';
import MyOrders from '../../pages/MyOrders';
import Downloads from '../../pages/Downloads';
import StoreCustomPage from './StoreCustomPage';
import SharedStoreNavbar from '../templates/SharedStoreNavbar';

// ── localStorage Cache Management ──
const CACHE_PREFIX = 'templateCode_';
const MAX_CACHED_STORES = 5;
const MAX_CACHE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB

function getCacheKey(storeId, version) {
  return `${CACHE_PREFIX}${storeId}_v${version}`;
}

function getTemplateCacheEntries() {
  const entries = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(CACHE_PREFIX)) {
      try {
        const value = localStorage.getItem(key);
        entries.push({
          key,
          size: value ? value.length * 2 : 0, // JS strings are UTF-16, ~2 bytes per char
          lastAccessed: JSON.parse(value)?.lastAccessed || 0
        });
      } catch (e) {
        entries.push({ key, size: 0, lastAccessed: 0 });
      }
    }
  }
  return entries;
}

function evictOldCacheEntries(currentStoreId) {
  try {
    const entries = getTemplateCacheEntries();

    // Sort by lastAccessed, oldest first
    entries.sort((a, b) => a.lastAccessed - b.lastAccessed);

    // Remove entries if over MAX_CACHED_STORES
    while (entries.length > MAX_CACHED_STORES) {
      const oldest = entries.shift();
      if (oldest) {
        localStorage.removeItem(oldest.key);
      }
    }

    // Check total size and evict if over limit
    let totalSize = entries.reduce((sum, e) => sum + e.size, 0);
    while (totalSize > MAX_CACHE_SIZE_BYTES && entries.length > 1) {
      const oldest = entries.shift();
      if (oldest) {
        localStorage.removeItem(oldest.key);
        totalSize -= oldest.size;
      }
    }
  } catch (e) {
    console.warn('[DynamicRenderer] Cache eviction error:', e);
  }
}

function getCachedTemplate(storeId, version) {
  try {
    const key = getCacheKey(storeId, version);
    const cached = localStorage.getItem(key);
    if (cached) {
      const parsed = JSON.parse(cached);
      // Update last accessed time
      parsed.lastAccessed = Date.now();
      localStorage.setItem(key, JSON.stringify(parsed));
      return parsed.code;
    }
  } catch (e) {
    console.warn('[DynamicRenderer] Cache read error:', e);
  }
  return null;
}

function setCachedTemplate(storeId, version, code) {
  try {
    // Clear old versions for this store
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith(`${CACHE_PREFIX}${storeId}_`) && key !== getCacheKey(storeId, version)) {
        localStorage.removeItem(key);
      }
    }

    // Evict other stores if needed
    evictOldCacheEntries(storeId);

    // Save new cache entry
    const key = getCacheKey(storeId, version);
    const entry = JSON.stringify({
      code,
      lastAccessed: Date.now(),
      version
    });
    localStorage.setItem(key, entry);
  } catch (e) {
    console.warn('[DynamicRenderer] Cache write error:', e);
  }
}

// ── In-memory compilation cache ──
const compilationCache = new Map();

const RESERVED_SANDBOX_PARAM_NAMES = new Set([
  'await', 'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger',
  'default', 'delete', 'do', 'else', 'enum', 'export', 'extends', 'finally',
  'for', 'function', 'if', 'import', 'in', 'instanceof', 'let', 'new',
  'return', 'super', 'switch', 'this', 'throw', 'try', 'typeof', 'var',
  'void', 'while', 'with', 'yield'
]);

function getSafeSandboxExports(exportsObject) {
  return Object.fromEntries(
    Object.entries(exportsObject || {}).filter(([name]) => (
      /^[A-Za-z_$][\w$]*$/.test(name) && !RESERVED_SANDBOX_PARAM_NAMES.has(name)
    ))
  );
}

// ── Lazy-loaded real modules for mock require ──
// These are loaded once and cached. Using require() so they resolve through webpack.
// IMPORTANT: Each module is loaded in its own try/catch so one failure
// doesn't cascade and break ALL modules (which was the root cause of
// toast.error/AuthModal being no-op stubs).
let _realModules = null;
function getRealModules() {
  if (_realModules) return _realModules;

  // Build a no-op toast function with all expected methods (fallback)
  const noopToast = Object.assign(() => {}, {
    error: () => {}, success: () => {}, loading: () => {},
    dismiss: () => {}, promise: () => Promise.resolve(),
    custom: () => {}, remove: () => {}, dismissAll: () => {},
    removeAll: () => {},
  });

  // Start with safe defaults for everything
  _realModules = {
    toast: noopToast,
    toastModule: { default: noopToast, toast: noopToast, Toaster: () => null },
    imageHelpers,
    htmlUtils: {
      stripHtmlToText: (value = '') => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      productCardSummary: (value = '', maxLength = 140) => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength),
      sanitizeHtml: (html = '') => String(html || '')
    },
    apiService: { default: { get: () => Promise.resolve({ data: {} }), post: () => Promise.resolve({ data: {} }) } },
    orderWindowUtils: { buildOrdersUrl: () => '#' },
  };

  // Use the top-level imported `toast` (via ES import at file top).
  // DO NOT use require('react-hot-toast') here — it triggers goober's keyframes
  // before goober.setup() runs, causing "R.keyframes is not a function".
  _realModules.toast = toast;
  _realModules.toastModule = { default: toast, toast: toast, Toaster: () => null };

  try { _realModules.imageHelpers = require('../../utils/imageHelpers'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load imageHelpers:', e.message); }

  try { _realModules.htmlUtils = require('../../utils/htmlUtils'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load htmlUtils:', e.message); }

  try { _realModules.apiService = require('../../services/api'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load api service:', e.message); }

  try { _realModules.orderWindowUtils = require('../../utils/orderWindowUtils'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load orderWindowUtils:', e.message); }

  try { _realModules.templateHelpers = require('../../utils/templateHelpers'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load templateHelpers:', e.message); }

  try { _realModules.AuthModal = require('../AuthModal'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load AuthModal:', e.message); }

  try { _realModules.StoreCart = require('./StoreCart'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load StoreCart:', e.message); }

  try { _realModules.MyOrders = require('../../pages/MyOrders'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load MyOrders:', e.message); }

  try { _realModules.Downloads = require('../../pages/Downloads'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load Downloads:', e.message); }

  try { _realModules.StoreCustomPage = require('./StoreCustomPage'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load StoreCustomPage:', e.message); }

  try { _realModules.CartNavbarItem = require('./CartNavbarItem'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load CartNavbarItem:', e.message); }

  try { _realModules.OrdersNavbarItem = require('./OrdersNavbarItem'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load OrdersNavbarItem:', e.message); }

  try { _realModules.SharedStoreNavbar = require('../templates/SharedStoreNavbar'); }
  catch (e) { console.warn('[DynamicRenderer] Failed to load SharedStoreNavbar:', e.message); }

  return _realModules;
}

/**
 * Create a stub React component that renders its children or nothing.
 * Used for UI components that don't need to render in preview/dynamic mode.
 */
function stubComponent(name) {
  const Stub = (props) => {
    if (props.children) return React.createElement('div', { 'data-stub': name }, props.children);
    return null;
  };
  Stub.displayName = `Stub(${name})`;
  return Stub;
}

/**
 * Create a stub hook that returns sensible defaults.
 */
function stubHook(name, defaults = {}) {
  return () => defaults;
}

/**
 * Compile JSX string into a React component using @babel/standalone.
 * Returns the component function or null on error.
 */
function compileTemplate(codeString) {
  try {
    // Dynamic import to avoid loading @babel/standalone until needed
    const Babel = require('@babel/standalone');

    // Transform JSX + ES modules to CommonJS JS
    const transformed = Babel.transform(codeString, {
      presets: [
        'react',
        ['env', { modules: 'commonjs' }]
      ],
      filename: 'template.jsx',
      plugins: []
    });

    const compiledCode = transformed.code;

    // Build sandbox context with all the libraries templates use
    const sandbox = {
      React,
      useState,
      useEffect,
      useCallback,
      useMemo,
      useRef,
      motion,
      AnimatePresence,
      // JS globals that new Function() doesn't inherit
      Infinity,
      NaN,
      undefined,
      console,
      window: typeof window !== 'undefined' ? new Proxy(window, {
        get(target, prop) {
          // Ensure viewport dimensions always return sensible values
          if (prop === 'innerWidth') return target.innerWidth || 1440;
          if (prop === 'innerHeight') return target.innerHeight || 900;
          const val = target[prop];
          return typeof val === 'function' ? val.bind(target) : val;
        }
      }) : { innerWidth: 1440, innerHeight: 900 },
      document: typeof document !== 'undefined' ? document : {},
      setTimeout,
      setInterval,
      clearTimeout,
      clearInterval,
      JSON,
      Math,
      Date,
      Array,
      Object,
      Promise,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
      Infinity,
      NaN,
      undefined,
      encodeURIComponent,
      decodeURIComponent,
      console,
      RegExp,
      Map,
      Set,
      Symbol,
      Error,
      TypeError,
      URL,
      Number,
      String,
      Boolean,
      // Spread icon exports into scope, excluding reserved names like "default"
      // because sandbox keys become Function parameter names.
      ...getSafeSandboxExports(LucideIcons)
    };

    // The template files use ES module syntax (import/export default).
    // After Babel transforms, imports become require() calls and exports become exports.default.
    // We need to provide a mock require and capture the default export.
    const moduleExports = {};
    const moduleObj = { exports: moduleExports };

    // Create a function that provides the sandbox globals + module system
    const paramNames = Object.keys(sandbox);
    const paramValues = Object.values(sandbox);

    // Replace import statements that Babel may have left or transformed
    // and provide a mock require that returns our sandbox modules
    let processedCode = compiledCode.replace(/repeat:\s*Infinity/g, 'repeat: 99999');

    // Load real modules for require resolution
    const realMods = getRealModules();

    // Create comprehensive mock require function
    // NOTE: All returns must include __esModule: true so Babel's
    // _interopRequireDefault() passes them through correctly.
    const esm = (obj) => ({ __esModule: true, ...obj });

    const mockRequire = (moduleName) => {
      // ── NPM packages ──
      if (moduleName === 'react') return React;
      if (moduleName === 'framer-motion') {
        // Provide a keyframes stub — returns an empty animation definition
        const keyframesStub = (values) => values || {};
        return esm({ default: { motion, AnimatePresence }, motion, AnimatePresence, keyframes: keyframesStub });
      }
      if (moduleName === 'lucide-react') return esm(LucideIcons);
      if (moduleName === 'react-hot-toast') {
        // realMods.toast is the default export with .error(), .success(), etc.
        const t = realMods.toast;
        console.log('[DynamicRenderer] react-hot-toast mock — toast type:', typeof t, 'has .error:', typeof t?.error, 'has .success:', typeof t?.success);
        return esm({ default: t, toast: t, Toaster: realMods.toastModule?.Toaster || (() => null) });
      }
      // styled-components / @emotion stubs
      if (moduleName === 'styled-components' || moduleName === '@emotion/react' || moduleName === '@emotion/styled') {
        const keyframesStub = (strings, ...args) => {
          // Tagged template literal or function call — return a CSS class name placeholder
          if (Array.isArray(strings)) return strings.join('');
          return strings || '';
        };
        const cssStub = (strings, ...args) => (Array.isArray(strings) ? strings.join('') : strings || '');
        const styledProxy = new Proxy(() => () => (props) => React.createElement('div', props, props.children), {
          get: (_, tag) => () => (props) => React.createElement(tag, props, props.children)
        });
        return esm({ default: styledProxy, styled: styledProxy, keyframes: keyframesStub, css: cssStub, ThemeProvider: stubComponent('ThemeProvider') });
      }

      // ── Utility modules (provide real implementations) ──
      if (moduleName.includes('imageHelpers') || moduleName.includes('utils/imageHelpers')) {
        return esm(realMods.imageHelpers);
      }
      if (moduleName.includes('htmlUtils') || moduleName.includes('utils/htmlUtils')) {
        return esm(realMods.htmlUtils);
      }
      if (moduleName.includes('services/api') || moduleName.endsWith('/api')) {
        const api = realMods.apiService;
        return esm({ default: api.default || api, ...api });
      }
      if (moduleName.includes('orderWindowUtils')) {
        return esm(realMods.orderWindowUtils);
      }
      if (moduleName.includes('templateHelpers')) {
        return esm(realMods.templateHelpers || {});
      }

      // ── Hooks (provide functional stubs with correct return shapes) ──
      if (moduleName.includes('useCheckout') || moduleName.includes('hooks/useCheckout')) {
        const hook = stubHook('useCheckout', {
          checkoutStep: 1,
          setCheckoutStep: () => {},
          paymentMethod: 'razorpay',
          setPaymentMethod: () => {},
          selectedCrypto: null,
          setSelectedCrypto: () => {},
          couponCode: '',
          setCouponCode: () => {},
          appliedCoupon: null,
          couponDiscount: 0,
          couponError: null,
          setCouponError: () => {},
          cartTotal: 0,
          finalTotal: 0,
          vipOrderData: null,
          isProcessing: false,
          handleCheckout: () => {},
          applyCoupon: () => {},
          removeCoupon: () => {},
          handleVipPaymentSuccess: () => {},
          handleVipPaymentFailure: () => {},
        });
        return esm({ default: hook, useCheckout: hook });
      }
      if (moduleName.includes('useEcommerceSettings')) {
        const hook = stubHook('useEcommerceSettings', { settings: {}, loading: false });
        return esm({ default: hook, useEcommerceSettings: hook });
      }

      // ── UI Components ──
      // Serve real implementations when available, otherwise stub
      if (moduleName.includes('AuthModal')) {
        if (realMods.AuthModal) return esm(realMods.AuthModal);
        return esm({ default: stubComponent('AuthModal') });
      }
      if (moduleName.includes('StoreCart')) {
        if (realMods.StoreCart) return esm(realMods.StoreCart);
        return esm({ default: stubComponent('StoreCart') });
      }
      if (moduleName.includes('MyOrders')) {
        if (realMods.MyOrders) return esm(realMods.MyOrders);
        return esm({ default: stubComponent('MyOrders') });
      }
      if (moduleName.includes('Downloads')) {
        if (realMods.Downloads) return esm(realMods.Downloads);
        return esm({ default: stubComponent('Downloads') });
      }
      if (moduleName.includes('StoreCustomPage')) {
        if (realMods.StoreCustomPage) return esm(realMods.StoreCustomPage);
        return esm({ default: stubComponent('StoreCustomPage') });
      }
      if (moduleName.includes('CartNavbarItem')) {
        if (realMods.CartNavbarItem) return esm(realMods.CartNavbarItem);
        return esm({ default: stubComponent('CartNavbarItem') });
      }
      if (moduleName.includes('OrdersNavbarItem')) {
        if (realMods.OrdersNavbarItem) return esm(realMods.OrdersNavbarItem);
        return esm({ default: stubComponent('OrdersNavbarItem') });
      }
      if (moduleName.includes('SharedStoreNavbar')) {
        if (realMods.SharedStoreNavbar) return esm(realMods.SharedStoreNavbar);
        return esm({ default: stubComponent('SharedStoreNavbar') });
      }

      const componentStubs = {
        'DeliveryModal': 'DeliveryModal',
        'OrdersModal': 'OrdersModal',
        'BuilderSection': 'BuilderSection',
        'MaintenancePage': 'MaintenancePage',
        'VIPCardPayment': 'VIPCardPayment',
        'OrderActionButtons': 'OrderActionButtons',
      };

      for (const [pattern, name] of Object.entries(componentStubs)) {
        if (moduleName.includes(pattern)) {
          const comp = stubComponent(name);
          return esm({ default: comp });
        }
      }

      // ── Fallback: return a proxy that returns stubs for any property access ──
      console.warn(`[DynamicRenderer] Unknown import: "${moduleName}"`);
      return new Proxy({}, {
        get: (target, prop) => {
          if (prop === 'default') return stubComponent(moduleName);
          if (prop === '__esModule') return true;
          return stubComponent(`${moduleName}.${String(prop)}`);
        }
      });
    };

    // Execute the compiled code in a sandboxed context
    const execFn = new Function(
      'require', 'module', 'exports', ...paramNames,
      `"use strict";\n${processedCode}`
    );

    execFn(mockRequire, moduleObj, moduleExports, ...paramValues);

    // Extract the default export (the React component)
    const Component = moduleExports.default || moduleExports;

    if (typeof Component === 'function' || (typeof Component === 'object' && Component !== null)) {
      return Component;
    }

    console.error('[DynamicRenderer] Compiled code did not export a valid component');
    return null;
  } catch (error) {
    console.error('[DynamicRenderer] Compilation error:', error);
    return null;
  }
}

/**
 * DynamicTemplateRenderer
 * 
 * Fetches the stored template code for a store, compiles it with @babel/standalone,
 * and renders it as a React component. Falls back to the hardcoded template on any error.
 * 
 * Props:
 *   storeId        — The store's MongoDB _id
 *   fallbackRender — Function that returns the hardcoded template JSX (called on failure)
 *   ...templateProps — All props that get passed to the rendered template component
 */
const DynamicTemplateRenderer = ({ storeId, liveCode, fallbackRender, onDynamicFailed, onRenderSuccess, ...templateProps }) => {
  const [DynamicComponent, setDynamicComponent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasPageSupport, setHasPageSupport] = useState(false);

  // ── Live code path: compile liveCode directly (used by preview page) ──
  useEffect(() => {
    if (!liveCode) return;

    try {
      const Component = compileTemplate(liveCode);
      if (Component) {
        setDynamicComponent(() => Component);
        setHasPageSupport(liveCode.includes('currentPage'));
        setError(null);
        setLoading(false);
        if (onRenderSuccess) onRenderSuccess();
      } else {
        throw new Error('Template compilation returned null');
      }
    } catch (err) {
      console.error('[DynamicRenderer] Live code compilation error:', err);
      setError(err.message || 'Compilation failed');
      setLoading(false);
      if (onDynamicFailed) onDynamicFailed(err);
    }
  }, [liveCode, onDynamicFailed, onRenderSuccess]);

  // ── API fetch path: load from database (used by storefront) ──
  useEffect(() => {
    // Skip API fetch if liveCode is provided (live preview mode)
    if (liveCode || !storeId) return;

    let cancelled = false;

    async function loadTemplate() {
      try {
        setLoading(true);
        setError(null);

        // 1. Fetch template code from the public API
        const response = await apiService.get(`/api/template-code/${storeId}/public`);
        const data = response?.data?.data || response?.data;

        if (!data || !data.publishedCode) {
          throw new Error('No published template code found');
        }

        const { publishedCode, publishedCSS, codeVersion } = data;

        if (cancelled) return;

        // 2. Check in-memory cache first
        const memoryCacheKey = `${storeId}_v${codeVersion}`;
        let Component = compilationCache.get(memoryCacheKey);

        if (!Component) {
          // 3. Check localStorage cache
          const cachedCode = getCachedTemplate(storeId, codeVersion);

          if (cachedCode) {
            // Compile from cache
            Component = compileTemplate(cachedCode);
          }

          if (!Component) {
            // 4. Compile fresh from API response
            Component = compileTemplate(publishedCode);

            // Cache in localStorage for next page load
            if (Component) {
              setCachedTemplate(storeId, codeVersion, publishedCode);
            }
          }

          // Store in memory cache
          if (Component) {
            compilationCache.set(memoryCacheKey, Component);
          }
        }

        if (cancelled) return;

        if (Component) {
          setHasPageSupport(publishedCode.includes('currentPage'));
          // 5. Inject custom CSS if present
          if (publishedCSS) {
            const styleId = `dynamic-css-${storeId}`;
            let styleEl = document.getElementById(styleId);
            if (!styleEl) {
              styleEl = document.createElement('style');
              styleEl.id = styleId;
              document.head.appendChild(styleEl);
            }
            styleEl.textContent = publishedCSS;
          }

          setDynamicComponent(() => Component);
          setLoading(false);
          if (onRenderSuccess) onRenderSuccess();
        } else {
          throw new Error('Template compilation failed');
        }
      } catch (err) {
        console.error('[DynamicRenderer] Failed to load dynamic template:', err);
        if (!cancelled) {
          setError(err.message || 'Unknown error');
          setLoading(false);
          // Notify parent to use fallback
          if (onDynamicFailed) {
            onDynamicFailed(err);
          }
        }
      }
    }

    loadTemplate();

    return () => {
      cancelled = true;
    };
  }, [storeId, liveCode, onDynamicFailed, onRenderSuccess]);

  // Cleanup injected CSS on unmount
  useEffect(() => {
    return () => {
      const styleEl = document.getElementById(`dynamic-css-${storeId}`);
      if (styleEl) {
        styleEl.remove();
      }
    };
  }, [storeId]);

  // Loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc'
      }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          style={{
            width: 48,
            height: 48,
            border: '4px solid #6366f1',
            borderTopColor: 'transparent',
            borderRadius: '50%'
          }}
        />
      </div>
    );
  }

  // Determine if we should render fallback page
  const isFallbackPage = templateProps.currentPage && templateProps.currentPage !== 'home' && !hasPageSupport;

  if (isFallbackPage) {
    const { currentPage, pageParam, store } = templateProps;
    console.log(`[DynamicRenderer] Rendering fallback page for "${currentPage}" because template does not support page routing`);
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-between">
        <SharedStoreNavbar {...templateProps} />
        <main className="flex-1 pt-28 pb-16 max-w-7xl mx-auto px-4 w-full">
          {currentPage === 'cart' && <StoreCart storeSlug={store?.storeSlug} />}
          {currentPage === 'orders' && <MyOrders storeSlug={store?.storeSlug} />}
          {currentPage === 'downloads' && <Downloads storeSlug={store?.storeSlug} />}
          {(currentPage === 'custom' || currentPage === 'custom_page') && <StoreCustomPage storeSlug={store?.storeSlug} pageSlug={pageParam} />}
        </main>
        <footer className="py-12 border-t border-white/10 text-center text-gray-500 text-sm">
          © {store?.storeName || 'Store'}
        </footer>
      </div>
    );
  }

  // Error state — fall back to hardcoded template
  if (error || !DynamicComponent) {
    console.warn(`[DynamicRenderer] Using fallback for store ${storeId}: ${error}`);
    if (fallbackRender) {
      return fallbackRender();
    }
    return null;
  }

  // Render the dynamically compiled component inside an ErrorBoundary
  // so runtime crashes in the template don't tear down the whole React tree
  return (
    <DynamicErrorBoundary
      fallbackRender={fallbackRender}
      onError={(err) => {
        console.error('[DynamicRenderer] Runtime render error caught by boundary:', err);
        if (onDynamicFailed) onDynamicFailed(err);
      }}
    >
      <DynamicComponent {...templateProps} />
    </DynamicErrorBoundary>
  );
};

/**
 * ErrorBoundary for dynamically compiled templates.
 * Catches runtime render errors that try/catch cannot.
 */
class DynamicErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[DynamicErrorBoundary] Caught render error:', error, errorInfo);
    if (this.props.onError) {
      this.props.onError(error);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallbackRender) {
        return this.props.fallbackRender();
      }
      return null;
    }
    return this.props.children;
  }
}

export { compileTemplate };
export default DynamicTemplateRenderer;
