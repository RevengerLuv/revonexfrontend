import React, { useEffect, useState, Suspense, lazy } from 'react';

import { SettingsProvider } from './contexts/SettingsContext';

import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, Navigate, useSearchParams, useOutletContext, Outlet, useParams } from 'react-router-dom';
import apiService from './services/api';

import { Toaster } from 'react-hot-toast';



import { AuthProvider, useAuth } from './contexts/AuthContext';

import Loader from './components/contact/common/Loader';
import { CartProvider } from './contexts/CartContext';



// Lazy Imports

const Home = lazy(() => import('./pages/Home'));

const Dashboard = lazy(() => import('./pages/Dashboard'));

const CreateStore = lazy(() => import('./pages/CreateStore'));

const ProfileManagement = lazy(() => import('./pages/ProfileManagement'));

const Plans = lazy(() => import('./pages/Plans'));

const Cart = lazy(() => import('./pages/Cart'));

const AboutUs = lazy(() => import('./pages/AboutUs'));
const Blog = lazy(() => import('./pages/Blog'));
const Blog1 = lazy(() => import('./pages/blogs/Blog1'));
const Blog2 = lazy(() => import('./pages/blogs/Blog2'));
const Blog3 = lazy(() => import('./pages/blogs/Blog3'));
const Blog5 = lazy(() => import('./pages/blogs/Blog5'));
const FAQ = lazy(() => import('./pages/FAQ'));

const Admin = lazy(() => import('./pages/Admin'));

const StoreFrontend = lazy(() => import('./components/store/StoreFrontend'));

const ContactPage = lazy(() => import('./components/contact/ContactPage'));

const DashboardAddProduct = lazy(() => import('./components/DashboardAddProduct'));

const OrderCancelPage = lazy(() => import('./pages/OrderCancelPage'));

const OrderConfirmationPage = lazy(() => import('./pages/OrderConfirmationPage'));

const TemplatePreviewPage = lazy(() => import('./components/preview/TemplatePreviewPage'));

const OwnerDashboard = lazy(() => import('./pages/OwnerDashboard'));

const InventoryPage = lazy(() => import('./pages/InventoryPage'));

const EnhancedOrdersDashboard = lazy(() => import('./components/dashboard/EnhancedOrdersDashboard'));

const SubscriptionCheckout = lazy(() => import('./components/SubscriptionCheckout'));

const AddProduct = lazy(() => import('./components/AddProduct'));

const RichTextEditor = lazy(() => import('./components/RichTextEditor'));

const GoogleCallback = lazy(() => import('./components/GoogleCallback'));
const AdsManagerPage = lazy(() => import('./pages/AdsManagerPage'));
const MyAdsPage = lazy(() => import('./pages/MyAdsPage'));
const CampaignDetailPage = lazy(() => import('./pages/CampaignDetailPage'));
const OwnerAdRequests = lazy(() => import('./pages/OwnerAdRequests'));
const StoreCustomPage = lazy(() => import('./components/store/StoreCustomPage'));
const StoreCart = lazy(() => import('./components/store/StoreCart'));
const MyOrders = lazy(() => import('./pages/MyOrders'));
const Downloads = lazy(() => import('./pages/Downloads'));

const VIPCardsPage = lazy(() => import('./pages/VIPCardsPage'));
const SellerOrders = lazy(() => import('./components/dashboard/SellerOrders'));
const PluginStore = lazy(() => import('./components/dashboard/plugins/PluginStore'));
const RevenueManager = lazy(() => import('./components/dashboard/RevenueManager'));
const FundsManager = lazy(() => import('./components/dashboard/FundsManager'));
const EcommerceSettings = lazy(() => import('./components/dashboard/EcommerceSettings'));
const FriendsPage = lazy(() => import('./components/dashboard/FriendsPage'));
const ComparisonDashboard = lazy(() => import('./components/dashboard/ComparisonDashboard'));
const StaffLayout = lazy(() => import('./components/dashboard/staff/StaffLayout'));
const StaffRoom = lazy(() => import('./components/dashboard/staff/StaffRoom'));
const ApplyStaff = lazy(() => import('./components/dashboard/marketplace/ApplyStaff'));
const HireStaff = lazy(() => import('./components/dashboard/marketplace/HireStaff'));
const MyRequests = lazy(() => import('./components/dashboard/marketplace/MyRequests'));
const NotificationsTab = lazy(() => import('./components/dashboard/NotificationsTab'));
const StoreBuilder = lazy(() => import('./components/builder/StoreBuilder'));
const AdvancedPricingPlugin = lazy(() => import('./components/dashboard/plugins/AdvancedPricingPlugin'));
const CodeEditorPlugin = lazy(() => import('./components/dashboard/plugins/CodeEditorPlugin'));
const AICustomizePlugin = lazy(() => import('./components/dashboard/plugins/AICustomizePlugin'));
const DropshippingShopping = lazy(() => import('./components/dashboard/plugins/DropshippingShopping'));
const DropshippingInventory = lazy(() => import('./components/dashboard/plugins/DropshippingInventory'));
const DiscordPlugin = lazy(() => import('./components/dashboard/plugins/DiscordPlugin'));
const TelegramPlugin = lazy(() => import('./components/dashboard/plugins/TelegramPlugin'));
const InventoryRadarPlugin = lazy(() => import('./components/dashboard/plugins/InventoryRadarPlugin'));
const SeoBoosterPlugin = lazy(() => import('./components/dashboard/plugins/SeoBoosterPlugin'));
const ConversionToolkitPlugin = lazy(() => import('./components/dashboard/plugins/ConversionToolkitPlugin'));
const SupplierPanel = lazy(() => import('./pages/SupplierPanel'));

const Login = lazy(() => import('./components/auth/Login'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Register = lazy(() => import('./components/auth/Register'));



const PLATFORM_ROUTE_SEGMENTS = new Set([
  'login', 'register', 'signup', 'dashboard', 'admin', 'owner',
  'create-store', 'add-product', 'profile', 'plans', 'cart',
  'contact', 'terms', 'privacy', 'disclaimer', 'refunds-and-cancelletion',
  'account-delete', 'auth', 'order', 'orders', 'downloads',
  'subscription-checkout', 'rich-text-editor', 'forgot-password',
  'reset-password', 'pages', 'api', 'supplier', 'about-us', 'blog', 'faq'
]);

const STORE_SURFACE_ROUTE_SEGMENTS = new Set(['preview', 'store-preview', 'template-preview']);

const shouldShowGlobalFooter = (pathname = '/') => {
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  if (!firstSegment) return false;
  if (STORE_SURFACE_ROUTE_SEGMENTS.has(firstSegment)) return false;
  return PLATFORM_ROUTE_SEGMENTS.has(firstSegment);
};



// Legal Pages

const Terms = lazy(() => import('./pages/legal/Terms'));

const Privacy = lazy(() => import('./pages/legal/Privacy'));

const RefundPolicy = lazy(() => import('./pages/legal/RefundPolicy'));

const AccountDeletion = lazy(() => import('./pages/legal/AccountDeletion'));
const ProductManager = lazy(() => import('./components/dashboard/ProductManager'));
const CouponsManagement = lazy(() => import('./components/CouponsManagement'));
const SalesAnalytics = lazy(() => import('./components/dashboard/SalesAnalytics'));
const CustomerAnalytics = lazy(() => import('./components/dashboard/CustomerAnalytics'));
const TrafficAnalytics = lazy(() => import('./components/dashboard/TrafficAnalytics'));
const ProductAnalytics = lazy(() => import('./components/dashboard/ProductAnalytics'));
const OrderAnalytics = lazy(() => import('./components/dashboard/OrderAnalytics'));
const WithdrawMoney = lazy(() => import('./pages/WithdrawMoney'));
const PendingWithdrawals = lazy(() => import('./pages/PendingWithdrawls'));
const WithdrawalHistory = lazy(() => import('./pages/WithdrawlHistory'));
const PageManager = lazy(() => import('./components/dashboard/PageManager'));


const Disclaimer = lazy(() => import('./pages/legal/Disclaimer'));



// System subdomains that should NOT be treated as stores

const SYSTEM_SUBDOMAINS = [

  'www', 'cpanel', 'mail', 'webmail', 'ftp', 'whm',

  'cnames', 'autodiscover', 'webdisk', 'ns1', 'ns2'

];



// Dashboard Wrapper Components

const AdsManagerPageWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <AdsManagerPage store={selectedStore} />;
};

const MyAdsPageWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <MyAdsPage store={selectedStore} />;
};

const CampaignDetailPageWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <CampaignDetailPage store={selectedStore} />;
};

const InventoryPageWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <InventoryPage selectedStore={selectedStore} />;
};

const VIPCardsPageWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <VIPCardsPage selectedStore={selectedStore} />;
};

const SellerOrdersWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <EnhancedOrdersDashboard store={selectedStore} />;
};

const ProductManagerWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <ProductManager storeId={selectedStore?._id} />;
};

const DashboardAddProductWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <DashboardAddProduct store={selectedStore} />;
};

const CouponsManagementWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <CouponsManagement store={selectedStore} />;
};

const SalesAnalyticsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <SalesAnalytics store={selectedStore} />;
};

const CustomerAnalyticsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <CustomerAnalytics store={selectedStore} />;
};

const TrafficAnalyticsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <TrafficAnalytics store={selectedStore} />;
};

const ProductAnalyticsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <ProductAnalytics store={selectedStore} />;
};

const OrderAnalyticsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <OrderAnalytics store={selectedStore} />;
};

const WithdrawMoneyWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <WithdrawMoney store={selectedStore} />;
};

const PendingWithdrawalsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <PendingWithdrawals store={selectedStore} />;
};

const WithdrawalHistoryWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <WithdrawalHistory store={selectedStore} />;
};

const PageManagerWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <PageManager store={selectedStore} />;
};


const PluginStoreWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <PluginStore />;
};

const RevenueManagerWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <RevenueManager selectedStore={selectedStore} />;
};

const FundsManagerWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <FundsManager store={selectedStore} />;
};

const EcommerceSettingsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <EcommerceSettings storeId={selectedStore?._id || selectedStore?.id} storeType={selectedStore?.storeType || 'physical'} />;
};

const FriendsPageWrapper = () => {
  const { selectedStore } = useOutletContext();
  const [compareFriend, setCompareFriend] = useState(null);

  if (compareFriend) {
    return (
      <ComparisonDashboard
        friendUserId={compareFriend.userId}
        friendName={compareFriend.name}
        onBack={() => setCompareFriend(null)}
      />
    );
  }

  return (
    <FriendsPage
      store={selectedStore}
      onCompare={(userId, name) => setCompareFriend({ userId, name })}
    />
  );
};

const StaffLayoutWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <StaffLayout store={selectedStore} />;
};

const StaffRoomWrapper = () => {
  const { selectedStore, user } = useOutletContext();
  return <StaffRoom user={user} store={selectedStore} />;
};

const ApplyStaffWrapper = () => {
  const { selectedStore, user } = useOutletContext();
  return <ApplyStaff user={user} store={selectedStore} />;
};

const HireStaffWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <HireStaff store={selectedStore} />;
};

const MyRequestsWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <MyRequests store={selectedStore} />;
};

const NotificationsTabWrapper = () => {
  const { user } = useOutletContext();
  return <NotificationsTab user={user} />;
};

const StoreBuilderWrapper = () => {
  const { selectedStore, user, setActiveTab } = useOutletContext();
  return <StoreBuilder user={user} store={selectedStore} onExit={() => setActiveTab('dashboard')} />;
};

const AdvancedPricingPluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <AdvancedPricingPlugin store={selectedStore} />;
};

const CodeEditorPluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <CodeEditorPlugin store={selectedStore} />;
};

const AICustomizePluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <AICustomizePlugin store={selectedStore} />;
};

const DropshippingShoppingWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <DropshippingShopping store={selectedStore} />;
};

const DiscordPluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <DiscordPlugin store={selectedStore} />;
};

const TelegramPluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <TelegramPlugin store={selectedStore} />;
};

const InventoryRadarPluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <InventoryRadarPlugin store={selectedStore} />;
};

const SeoBoosterPluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <SeoBoosterPlugin store={selectedStore} />;
};

const ConversionToolkitPluginWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <ConversionToolkitPlugin store={selectedStore} />;
};

const DropshippingInventoryWrapper = () => {
  const { selectedStore } = useOutletContext();
  return <DropshippingInventory store={selectedStore} />;
};

const useStoreDetection = () => {

  const [storeData, setStoreData] = useState(null);

  const [loading, setLoading] = useState(true);



  useEffect(() => {

    const detectStore = () => {

      const hostname = window.location.hostname;







      // Define main domain and system subdomains

      const MAIN_DOMAIN = 'revonex.store';



      let isSubdomain = false;

      let storeSlug = null;



      // Check for Production: *.revonex.store

      if (hostname.endsWith(MAIN_DOMAIN) && hostname !== MAIN_DOMAIN) {

        const subdomain = hostname.replace(`.${MAIN_DOMAIN}`, '');

        if (!SYSTEM_SUBDOMAINS.includes(subdomain.toLowerCase())) {

          isSubdomain = true;

          storeSlug = subdomain;

        }

      }

      // Check for Localhost: *.localhost

      else if (hostname.endsWith('localhost') || hostname === 'localhost') {

        const parts = hostname.split('.');

        // e.g. storename.localhost

        if (parts.length > 1 && parts[0] !== 'localhost' && parts[0] !== 'www') {

          isSubdomain = true;

          storeSlug = parts[0];

        }

      }



      // Check for Render/Other: store-name.onrender.com logic if needed

      // Currently assuming render is mainly for backend or main dev site

      // If the user uses a custom domain, handling might differ.



      if (isSubdomain && storeSlug) {



        setStoreData({

          isSubdomain: true,

          storeSlug: storeSlug,

          fullHostname: hostname

        });

      } else {



        setStoreData({ isSubdomain: false, storeSlug: null });

      }

      setLoading(false);

    };



    detectStore();

  }, []);



  return storeData;

};



// Navigation Component - ONLY for main domain

const Navigation = () => {

  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const storeData = useStoreDetection();



  // Enhanced owner detection with production debugging

  // Calculate BEFORE any conditional returns (Rules of Hooks compliance)

  let isOwner = false;

  if (user) {

    isOwner = user.role === 'owner';

    // Log for production debugging (will help identify production issues)



  }



  // Don't show navigation on store subdomains

  if (storeData?.isSubdomain) {

    return null;

  }







  return (

    <nav className="bg-gray-900/50 backdrop-blur-lg border-b border-gray-800 z-50 fixed w-full top-0">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex justify-between h-16">

          <div className="flex items-center">

            <Link to="/" className="flex items-center space-x-3">

              <div className="h-8 flex items-center justify-center overflow-hidden">
                <img src="/revonexLogo.jpg" alt="Revonex Logo" className="h-full w-auto object-contain" />
              </div>

              <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent whitespace-nowrap">
                Revonex
              </span>

            </Link>

          </div>



          <div className="flex items-center space-x-4">

            <Link to="/" className="text-gray-300 hover:text-white font-medium transition-colors">

              Home

            </Link>



            {user ? (

              <>

                <Link to="/dashboard" className="text-gray-300 hover:text-white font-medium transition-colors">

                  Dashboard

                </Link>



                <Link to="/create-store" className="text-gray-300 hover:text-white font-medium transition-colors">

                  Create Store

                </Link>



                {isOwner && (

                  <Link

                    to="/owner"

                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-pink-600 text-white hover:from-red-700 hover:to-pink-700 font-medium transition-all shadow-lg"

                  >

                    👑 Owner Panel

                  </Link>

                )}



                <div className="flex items-center space-x-2 sm:space-x-4 sm:ml-4 sm:pl-4 sm:border-l sm:border-gray-800">

                  <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/profile')}>

                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm shadow-lg shadow-purple-500/20">

                      {user?.name?.charAt(0) || 'U'}

                    </div>

                    <span className="text-gray-300 hidden sm:block font-medium truncate max-w-[100px]">{user?.name}</span>

                  </div>

                  <button

                    onClick={logout}

                    className="hidden sm:block px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-pink-600 text-white hover:opacity-90 transition-opacity whitespace-nowrap"

                  >

                    Logout

                  </button>

                </div>

              </>

            ) : (

              <>

                <Link to="/login" className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90 transition-opacity">

                  Login

                </Link>

                <Link to="/register" className="px-6 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 transition-colors">

                  Sign Up

                </Link>

              </>

            )}

          </div>

        </div>

      </div>

    </nav>

  );

};



// Store Context

const StoreContext = React.createContext(null);



// Store Provider

const StoreProvider = ({ children }) => {

  const storeData = useStoreDetection();

  return (

    <StoreContext.Provider value={storeData}>

      {children}

    </StoreContext.Provider>

  );

};



// Hook to use store data

export const useStore = () => React.useContext(StoreContext);



// Protected Route Component

const ProtectedRoute = ({ children, requireStoreOwner = false, requireAdmin = false, requireOwner = false }) => {

  const { user, loading } = useAuth();

  const storeData = useStoreDetection();



  // Don't show protected routes on store subdomains

  if (storeData?.isSubdomain) {

    return <StoreFrontend />;

  }



  if (loading) {

    return (

      <div className="flex items-center justify-center min-h-screen">

        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>

      </div>

    );

  }



  if (!user) {

    window.location.href = "/login";

    return null;

  }



  // Enhanced role checking with production debugging

  if (requireOwner) {

    const isOwner = user.role === 'owner';





    if (!isOwner) {

      console.warn('⚠️ Access denied: User does not have owner role');

      window.location.href = "/";

      return null;

    }

  }



  if (requireAdmin && user.role !== 'admin' && user.role !== 'owner') {

    window.location.href = "/";

    return null;

  }



  if (requireStoreOwner && user.role !== 'store_owner' && user.role !== 'owner') {

    window.location.href = "/store/create";

    return null;

  }



  return children;

};



const StoreTypeGuard = ({ children, allowedType, redirectPath }) => {
  const storeData = useStore();
  const { slug: paramSlug } = useParams();
  const [storeType, setStoreType] = useState(null);
  const [loading, setLoading] = useState(true);

  // Resolve slug from storeData (subdomain) or URL params (path-based)
  const effectiveSlug = storeData?.storeSlug || paramSlug;

  useEffect(() => {
    if (!effectiveSlug) {
      // No slug at all — can't determine store type, default to physical
      setStoreType('physical');
      setLoading(false);
      return;
    }

    apiService.get(`/api/public/stores/${effectiveSlug}`)
      .then(res => {
        setStoreType(res.data.data?.store?.storeType || 'physical');
      })
      .catch(err => {
        console.error('Error fetching store type:', err);
        setStoreType('physical');
      })
      .finally(() => setLoading(false));
  }, [effectiveSlug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (storeType !== allowedType) {
    let target = redirectPath || (allowedType === 'digital' ? '/orders' : '/downloads');
    if (!storeData?.isSubdomain) {
      const slug = effectiveSlug || storeData?.storeSlug;
      target = target === '/' ? `/${slug}` : `/${slug}${target}`;
    }
    return <Navigate to={target} replace />;
  }

  return children;
};

// Store Layout (for subdomains)
const StoreLayout = ({ children }) => {

  return (

    <div className="min-h-screen">

      {children}

    </div>

  );

};



const OAuthHandler = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      console.log('✅ Google OAuth token detected at root');
      localStorage.setItem('token', token);
      sessionStorage.setItem('token', token);
      window.__auth_token = token;
      navigate(`/auth/callback?token=${token}`, { replace: true });
    }
  }, [searchParams, navigate]);

  return null;
};

// Main App Component
const App = () => {
  const storeData = useStoreDetection();
  const isSubdomain = storeData?.isSubdomain || false;
  const storeSlug = storeData?.storeSlug || null;

  useEffect(() => {
  }, [isSubdomain, storeSlug, storeData]);



  return (

    <SettingsProvider>

      <AuthProvider>

        <StoreProvider>

          <Router>
            <OAuthHandler />
            <div className="min-h-screen bg-gray-50">

              <Toaster position="top-right" />



              {/* Routes */}

              <Suspense fallback={<Loader />}>

                <Routes>

                  {/* ========================================= */}

                  {/* 1. STORE SUBDOMAIN ROUTES (storename.revonex.store) */}

                  {/* ========================================= */}

                  {isSubdomain ? (
                    <>
                      <Route path="/login" element={<Login />} />
                      <Route path="/register" element={<Register />} />
                      <Route path="/signup" element={<Register />} />
                      <Route path="/pages/:pageSlug" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreCustomPage storeSlug={storeSlug} />
                          </StoreLayout>
                        </CartProvider>
                      } />
                      <Route path="/cart" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreTypeGuard allowedType="physical" redirectPath="/">
                              <StoreCart storeSlug={storeSlug} />
                            </StoreTypeGuard>
                          </StoreLayout>
                        </CartProvider>
                      } />
                      {/* Route guards to isolate physical vs digital user areas */}
                      <Route path="/orders" element={
                        <StoreTypeGuard allowedType="physical">
                          <MyOrders />
                        </StoreTypeGuard>
                      } />
                      <Route path="/downloads" element={
                        <StoreTypeGuard allowedType="digital">
                          <Downloads />
                        </StoreTypeGuard>
                      } />
                      <Route path="/*" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreFrontend storeSlug={storeSlug} />
                          </StoreLayout>
                        </CartProvider>
                      } />
                    </>
                  ) : (

                    <>

                      {/* ========================================= */}

                      {/* 2. MAIN DOMAIN ROUTES (revonex.store) */}

                      {/* ========================================= */}



                      {/* Routes with Navigation */}

                      <Route path="/" element={<Home />} />



                      <Route path="/plans" element={

                        <>

                          <Navigation />

                          <Plans />

                        </>

                      } />

                      <Route path="/about-us" element={
                        <>
                          <Navigation />
                          <AboutUs />
                        </>
                      } />

                      <Route path="/blog" element={
                        <>
                          <Navigation />
                          <Blog />
                        </>
                      } />

                      <Route path="/blog/how-to-build-store" element={<><Navigation /><Blog1 /></>} />
                      <Route path="/blog/best-ecommerce-digital-products" element={<><Navigation /><Blog2 /></>} />
                      <Route path="/blog/website-builder-features" element={<><Navigation /><Blog3 /></>} />
                      <Route path="/blog/custom-domain-name-sales" element={<Navigate to="/blog" replace />} />
                      <Route path="/blog/payment-gateways-guide" element={<><Navigation /><Blog5 /></>} />

                      <Route path="/faq" element={
                        <>
                          <Navigation />
                          <FAQ />
                        </>
                      } />



                      <Route path="/cart" element={

                        <>

                          <Navigation />

                          <Cart />

                        </>

                      } />



                      <Route path="/contact" element={

                        <>

                          <Navigation />

                          <ContactPage />

                        </>

                      } />



                      {/* Routes without Navigation */}

                      <Route path="/login" element={<Login />} />
                      <Route path="/forgot-password" element={<ForgotPassword />} />
                      <Route path="/reset-password" element={<ResetPassword />} />

                      <Route path="/register" element={<Register />} />
                      <Route path="/signup" element={<Register />} />

                      {/* My Orders - Customer order tracking */}
                      <Route path="/orders" element={<MyOrders />} />
                      <Route path="/orders/:storeSlug" element={<MyOrders />} />
                      <Route path="/downloads" element={<Downloads />} />

                      <Route path="/subscription-checkout" element={<SubscriptionCheckout />} />

                      <Route path="/auth/google/callback" element={<GoogleCallback />} />
                      <Route path="/auth/callback" element={<GoogleCallback />} />



                      {/* Legal Routes */}

                      <Route path="/terms" element={

                        <>

                          <Navigation />

                          <Terms />

                        </>

                      } />

                      <Route path="/privacy" element={

                        <>

                          <Navigation />

                          <Privacy />

                        </>

                      } />

                      <Route path="/refunds-and-cancelletion" element={

                        <>

                          <Navigation />

                          <RefundPolicy />

                        </>

                      } />

                      <Route path="/account-delete" element={

                        <>

                          <Navigation />

                          <AccountDeletion />

                        </>

                      } />

                      <Route path="/disclaimer" element={

                        <>

                          <Navigation />

                          <Disclaimer />

                        </>

                      } />



                      {/* Order confirmation route */}

                      <Route path="/order/cancel/:orderId" element={<OrderCancelPage />} />

                      <Route path="/order/:orderId/delivery" element={<OrderConfirmationPage />} />



                      {/* Template Preview Route for Live Editor (iframe target) */}
                      <Route path="/template-preview/:storeId" element={
                        <CartProvider>
                          <TemplatePreviewPage />
                        </CartProvider>
                      } />

                      {/* Store Preview Route for Builder */}
                      <Route path="/preview/:slug" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreFrontend />
                          </StoreLayout>
                        </CartProvider>
                      } />
                      <Route path="/store-preview/:storeId" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreFrontend isPreview={true} />
                          </StoreLayout>
                        </CartProvider>
                      } />

                      {/* Protected Routes */}

                      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>}>
                        <Route index element={null} />
                        <Route path="store/domain-settings" element={<Navigate to="/dashboard" replace />} />
                        <Route path="store/connect-domain" element={<Navigate to="/dashboard" replace />} />
                        <Route path="ads/create" element={<AdsManagerPageWrapper />} />
                        <Route path="ads" element={<MyAdsPageWrapper />} />
                        <Route path="ads/:id" element={<CampaignDetailPageWrapper />} />
                        <Route path="products/inventory" element={<InventoryPageWrapper />} />
                        <Route path="vip-cards" element={<VIPCardsPageWrapper />} />
                        <Route path="plugin-store" element={<PluginStoreWrapper />} />
                        <Route path="revenue" element={<RevenueManagerWrapper />} />
                        <Route path="funds" element={<FundsManagerWrapper />} />
                        <Route path="ecommerce" element={<EcommerceSettingsWrapper />} />
                        <Route path="friends" element={<FriendsPageWrapper />} />
                        <Route path="products" element={<ProductManagerWrapper />} />
                        <Route path="products/add" element={<DashboardAddProductWrapper />} />
                        <Route path="templates/CouponsManagement" element={<CouponsManagementWrapper />} />
                        <Route path="analytics/sales" element={<SalesAnalyticsWrapper />} />
                        <Route path="analytics/traffic" element={<TrafficAnalyticsWrapper />} />
                        <Route path="analytics/customer" element={<CustomerAnalyticsWrapper />} />
                        <Route path="analytics/customers" element={<CustomerAnalyticsWrapper />} />
                        <Route path="analytics/product" element={<ProductAnalyticsWrapper />} />
                        <Route path="orders/analytics" element={<OrderAnalyticsWrapper />} />
                        <Route path="pages" element={<PageManagerWrapper />} />
                        <Route path="withdraw" element={<WithdrawMoneyWrapper />} />
                        <Route path="withdraw/pending" element={<PendingWithdrawalsWrapper />} />
                        <Route path="withdraw/history" element={<WithdrawalHistoryWrapper />} />
                        <Route path="pages" element={<PageManagerWrapper />} />
                        <Route path="orders" element={<SellerOrdersWrapper />} />

                        <Route path="staff" element={<StaffLayoutWrapper />} />
                        <Route path="staff-room" element={<StaffRoomWrapper />} />
                        <Route path="apply" element={<ApplyStaffWrapper />} />
                        <Route path="hire" element={<HireStaffWrapper />} />
                        <Route path="requests" element={<MyRequestsWrapper />} />
                        <Route path="notifications" element={<NotificationsTabWrapper />} />
                        <Route path="builder" element={<StoreBuilderWrapper />} />
                        <Route path="advanced-pricing" element={<AdvancedPricingPluginWrapper />} />
                        <Route path="code-editor" element={<CodeEditorPluginWrapper />} />
                        <Route path="ai-customize" element={<AICustomizePluginWrapper />} />
                        <Route path="discord-notifications" element={<DiscordPluginWrapper />} />
                        <Route path="telegram-notifications" element={<TelegramPluginWrapper />} />
                        <Route path="inventory-radar" element={<InventoryRadarPluginWrapper />} />
                        <Route path="seo-booster" element={<SeoBoosterPluginWrapper />} />
                        <Route path="conversion-toolkit" element={<ConversionToolkitPluginWrapper />} />
                        <Route path="dropshipping/shopping" element={<DropshippingShoppingWrapper />} />
                        <Route path="dropshipping/inventory" element={<DropshippingInventoryWrapper />} />
                        <Route path="*" element={null} />
                      </Route>

                      {/* Supplier Panel — separate from store dashboard */}
                      <Route path="/supplier" element={<SupplierPanel />} />
                      <Route path="/supplier/*" element={<SupplierPanel />} />




                      <Route path="/create-store" element={

                        <ProtectedRoute>

                          <CreateStore />

                        </ProtectedRoute>

                      } />


                      <Route path="/owner/ads" element={
                        <ProtectedRoute requireAdmin={true}>
                          <OwnerAdRequests />
                        </ProtectedRoute>
                      } />



                      <Route path="/add-product" element={

                        <ProtectedRoute requireStoreOwner>

                          <AddProduct />

                        </ProtectedRoute>

                      } />






                      <Route path="/rich-text-editor" element={

                        <ProtectedRoute>

                          <RichTextEditor />

                        </ProtectedRoute>

                      } />



                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <ProfileManagement />
                        </ProtectedRoute>
                      } />
                      {/* Admin Routes */}

                      <Route path="/admin" element={

                        <ProtectedRoute requireAdmin={true}>

                          <Admin />

                        </ProtectedRoute>

                      } />



                      {/* Owner Dashboard */}

                      <Route path="/owner" element={

                        <ProtectedRoute requireOwner={true}>

                          <OwnerDashboard />

                        </ProtectedRoute>

                      } />



                      {/* Catch-all dynamic path for store frontend (e.g. revonex.store/storename) */}

                      <Route path="/:slug/pages/:pageSlug" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreFrontend />
                          </StoreLayout>
                        </CartProvider>
                      } />
                      <Route path="/:slug/cart" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreTypeGuard allowedType="physical" redirectPath="/">
                              <StoreFrontend />
                            </StoreTypeGuard>
                          </StoreLayout>
                        </CartProvider>
                      } />
                      {/* /:slug/orders — must be BEFORE /:slug/* catch-all */}
                      <Route path="/:slug/orders" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreTypeGuard allowedType="physical">
                              <StoreFrontend />
                            </StoreTypeGuard>
                          </StoreLayout>
                        </CartProvider>
                      } />
                      <Route path="/:slug/downloads" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreTypeGuard allowedType="digital">
                              <StoreFrontend />
                            </StoreTypeGuard>
                          </StoreLayout>
                        </CartProvider>
                      } />
                      <Route path="/:slug/*" element={
                        <CartProvider>
                          <StoreLayout>
                            <StoreFrontend />
                          </StoreLayout>
                        </CartProvider>
                      } />

                    </>

                  )}

                </Routes>

              </Suspense>



              {/* Global Footer - Only on main domain, not on store subdomains */}

              {!isSubdomain && shouldShowGlobalFooter(window.location.pathname) && (

                <footer className="bg-gray-800 text-white py-8">

                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                      <div>

                        <h3 className="text-xl font-bold mb-4">Marketplace</h3>

                        <p className="text-gray-300">

                          Create your own online store without coding. Sell digital and physical products with multiple payment options.

                        </p>

                      </div>

                      <div>

                        <h4 className="text-lg font-semibold mb-4">Quick Links</h4>

                        <ul className="space-y-2">

                          <li><Link to="/" className="text-gray-300 hover:text-white">Home</Link></li>

                          <li><Link to="/plans" className="text-gray-300 hover:text-white">Pricing</Link></li>

                          <li><Link to="/about-us" className="text-gray-300 hover:text-white">About Us</Link></li>
                          <li><Link to="/blog" className="text-gray-300 hover:text-white">Blog</Link></li>
                          <li><Link to="/faq" className="text-gray-300 hover:text-white">FAQs</Link></li>

                          <li><Link to="/contact" className="text-gray-300 hover:text-white">Contact</Link></li>

                        </ul>

                      </div>

                      <div>

                        <h4 className="text-lg font-semibold mb-4">Legal</h4>

                        <ul className="space-y-2 text-sm text-gray-400">

                          <li><Link to="/terms" className="hover:text-white">Terms of Service</Link></li>

                          <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>

                          <li><Link to="/refunds-and-cancelletion" className="hover:text-white">Refund & Cancellation</Link></li>

                          <li><Link to="/account-delete" className="hover:text-white">Account Deletion</Link></li>

                          <li><Link to="/disclaimer" className="hover:text-white">Disclaimer</Link></li>

                        </ul>

                      </div>

                      <div>

                        <h4 className="text-lg font-semibold mb-4">Payment Methods</h4>

                        <div className="flex flex-wrap gap-2">

                          <span className="bg-gray-700 px-3 py-1 rounded text-sm">Razorpay</span>

                          <span className="bg-gray-700 px-3 py-1 rounded text-sm">UPI</span>

                          <span className="bg-gray-700 px-3 py-1 rounded text-sm">Crypto</span>

                          <span className="bg-gray-700 px-3 py-1 rounded text-sm">Stripe</span>

                        </div>

                      </div>

                    </div>

                    <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">

                      <p>© 2026 Revonex. All rights reserved.</p>

                    </div>

                  </div>

                </footer>

              )}

            </div>

          </Router>

        </StoreProvider>

      </AuthProvider>

    </SettingsProvider>

  );

}



export default App;