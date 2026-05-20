// TemplateWrapper.jsx
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { BuilderProvider } from '../builder/BuilderSection';
import ModernTemplate from './ModernTemplate';
import ElegantTemplate from './ElegantTemplate';
import BoldTemplate from './BoldTemplate';
import DarkTemplate from './DarkTemplate';
import StorefrontTemplate from './StorefrontTemplate';
import PortfolioTemplate from './PortfolioTemplate';
import NeonTemplate from './NeonTemplate';
import LuxeTemplate from './LuxeTemplate';
import PastelTemplate from './PastelTemplate';
import BrutalistTemplate from './BrutalistTemplate';
import RetroTemplate from './RetroTemplate';
import MinimalTemplate from './MinimalTemplate';
import StreetTemplate from './StreetTemplate';
import NatureTemplate from './NatureTemplate';
import StudioTemplate from './StudioTemplate';
import CandyTemplate from './CandyTemplate';

// Template component mapping
const templateComponents = {
  modern: ModernTemplate,
  elegant: ElegantTemplate,
  bold: BoldTemplate,
  dark: DarkTemplate,
  storefront: StorefrontTemplate,
  portfolio: PortfolioTemplate,
  neon: NeonTemplate,
  luxe: LuxeTemplate,
  pastel: PastelTemplate,
  brutalist: BrutalistTemplate,
  retro: RetroTemplate,
  minimal: MinimalTemplate,
  street: StreetTemplate,
  nature: NatureTemplate,
  studio: StudioTemplate,
  candy: CandyTemplate
};

const legacyTemplatesNeedingCartShortcut = new Set([
  'modern',
  'elegant',
  'bold',
  'dark',
  'storefront',
  'portfolio'
]);

const TemplateWrapper = ({
  templateId = 'modern',  // Default to modern
  store,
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
  storeLogo, // Receive storeLogo explicitly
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
  // New strict V2 props
  overrides = {},
  isBuilder = false,
  globalStyles = {},
  selectedSectionId = null
}) => {
  const navigate = useNavigate();
  const { slug } = useParams();

  const isDigital = store?.storeType === 'digital';

  const handleCartOpen = (newState) => {
    if (newState === true && !isDigital) {
      if (slug) {
        navigate(`/${slug}/cart`);
      } else {
        navigate('/cart');
      }
    } else {
      setCartOpen(newState);
    }
  };

  // Initialize Revonex Master Pixel
  React.useEffect(() => {
    // Dynamic import or check if utility exists (we just created it)
    try {
      const { initPixel } = require('../../utils/metaPixel');
      initPixel();
    } catch (e) {
      console.warn('Pixel initialization failed', e);
    }
  }, []);

  // Get the template component - fallback to ModernTemplate
  const TemplateComponent = templateComponents[templateId] || templateComponents.modern;
  const shouldShowCartShortcut = !isBuilder && !isDigital && legacyTemplatesNeedingCartShortcut.has(templateId);
  const cartItemCount = Array.isArray(cart) ? cart.reduce((count, item) => count + (item.quantity || 1), 0) : 0;
  const cartUrl = slug ? `/${slug}/cart` : '/cart';

  // Wrap addToCart to track Pixel event
  const handleAddToCart = (product, quantity, options) => {
    // Track Pixel
    try {
      const { trackPixelEvent } = require('../../utils/metaPixel');
      trackPixelEvent('AddToCart', {
        content_name: product.name,
        content_ids: [product._id],
        content_type: 'product',
        value: product.price,
        currency: currency || 'INR'
      });
    } catch (e) { console.warn('Pixel Track Error', e); }

    // Call original
    addToCart(product, quantity, options);
  };

  if (!TemplateComponent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold mb-4">Theme Not Found</h2>
          <p className="text-gray-600 mb-4">Theme ID: {templateId}</p>
          <p>Loading default theme...</p>
          {/* Render ModernTemplate as fallback */}
          {templateComponents.modern &&
            React.createElement(templateComponents.modern, {
              store,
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
              overrides,
              isBuilder,
              globalStyles,
              selectedSectionId
            })
          }
        </div>
      </div>
    );
  }

  const templateContent = (
    <TemplateComponent
      store={store}
      products={products}
      categories={categories}
      cart={cart}
      setCart={setCart}
      wishlist={wishlist}
      setWishlist={setWishlist}
      cartOpen={cartOpen}
      setCartOpen={handleCartOpen}
      quickViewOpen={quickViewOpen}
      setQuickViewOpen={setQuickViewOpen}
      selectedProduct={selectedProduct}
      setSelectedProduct={setSelectedProduct}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      selectedCategory={selectedCategory}
      setSelectedCategory={setSelectedCategory}
      addToCart={handleAddToCart}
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
      storeLogo={storeLogo} // Pass storeLogo to template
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
      // Pass the new props
      overrides={overrides}
      isBuilder={isBuilder}
      globalStyles={globalStyles}
      selectedSectionId={selectedSectionId}
    />
  );

  // Wrap in BuilderProvider when in builder mode so BuilderSection
  // can read selectedSectionId via context (avoids modifying all templates)
  if (isBuilder) {
    return (
      <BuilderProvider selectedSectionId={selectedSectionId}>
        {templateContent}
      </BuilderProvider>
    );
  }

  return (
    <>
      {templateContent}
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
    </>
  );
};

export default TemplateWrapper;
