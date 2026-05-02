// ==================== CustomDomainPage.jsx ====================

import React, { useState, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';

import { motion, AnimatePresence } from 'framer-motion';

import { toast } from 'react-hot-toast';

import axios from 'axios';

import { useAuth } from '../contexts/AuthContext';

import {

  Globe, Shield, CheckCircle, XCircle, AlertCircle,

  RefreshCw, ExternalLink, Zap, Lock, Unlock,

  CreditCard, DollarSign, Calendar, Settings,

  HelpCircle, Search, Loader, ShieldCheck,

  ShoppingBag, Tag, Star, Crown, BadgeCheck,

  Clock, Users, TrendingUp, Gift, Sparkles,

  ArrowRight, ChevronRight, Info, Eye,

  Mail, MessageSquare, FileText, Download,

  Globe as GlobeIcon, Link, Key, Server,

  Filter, SortAsc, SortDesc, Check,

  ShoppingCart, Trash2, Plus, Minus,

  Shield as ShieldIcon, Award, Target,

  Package, Rocket, TrendingDown, Bell,

  Cpu, Database, Cloud, Wifi,

  BookOpen, Code, Terminal, Hash, Headphones

} from 'lucide-react';



// Name.com API Configuration

// Sign up at: https://www.name.com/reseller

const NAME_COM_API_URL = 'https://api.name.com/v4';

const NAME_COM_USERNAME = process.env.REACT_APP_NAME_COM_USERNAME;

const NAME_COM_API_TOKEN = process.env.REACT_APP_NAME_COM_API_TOKEN;



// Common TLDs

const POPULAR_TLDS = [

  { tld: '.com', name: 'Commercial', popular: true },

  { tld: '.net', name: 'Network', popular: true },

  { tld: '.org', name: 'Organization', popular: true },

  { tld: '.io', name: 'Tech/British Indian Ocean', popular: true },
  { tld: '.co', name: 'Company', popular: true },

  { tld: '.biz', name: 'Business', popular: true },

  { tld: '.ca', name: 'Canada', popular: true },

  { tld: '.shop', name: 'Shopping', popular: true },

  { tld: '.online', name: 'Online', popular: true },

  { tld: '.store', name: 'E-commerce', popular: true },

  { tld: '.in', name: 'India', popular: true }

];



const CustomDomainPage = ({ store, user: userProp }) => {

  const navigate = useNavigate();

  const { user: authUser, loading: authLoading, refreshUserData } = useAuth();

  // Use user from auth context, fallback to prop

  const user = authUser || userProp;

  const [loading, setLoading] = useState(false);

  const [searching, setSearching] = useState(false);

  const [processingPayment, setProcessingPayment] = useState(false);

  const [isProUser, setIsProUser] = useState(true);

  const [subscriptionStatus, setSubscriptionStatus] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedTld, setSelectedTld] = useState('.com');

  const [searchResults, setSearchResults] = useState([]);

  const [selectedDomain, setSelectedDomain] = useState(null);

  const [selectedDuration, setSelectedDuration] = useState(1);

  const [domainSuggestions, setDomainSuggestions] = useState([]);

  const [purchasedDomains, setPurchasedDomains] = useState([]);

  const [showCheckout, setShowCheckout] = useState(false);

  const [cart, setCart] = useState([]);

  const [showCart, setShowCart] = useState(false);

  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);

  const [suggestionsLoading, setSuggestionsLoading] = useState(false);

  const [domainStats, setDomainStats] = useState({

    totalSearches: 0,

    domainsPurchased: 0,

    popularTlds: ['.com', '.in', '.io']

  });

  const API_URL = process.env.REACT_APP_API_URL?.replace(/\/$/, '') || 'https://revonex-backend.onrender.com';

  // Check user subscription status

  useEffect(() => {

    checkSubscriptionStatus();

    if (store) {

      fetchPurchasedDomains();

      fetchDomainStats();

    }

  }, [store]);



  const checkSubscriptionStatus = async () => {

    try {

      const token = localStorage.getItem('token');

      console.log('Token exists:', !!token); // Debug log



      const response = await axios.get(

        `${API_URL}/api/subscription/current`,

        { headers: { Authorization: `Bearer ${token}` } }

      );



      console.log('Subscription response:', response.data); // Debug log



      if (response.data.success) {

        const subscription = response.data.subscription;

        console.log('Subscription data:', subscription); // Debug log

        setIsProUser(subscription?.plan === 'pro' && subscription?.status === 'active');

        setSubscriptionStatus(subscription);

      }

    } catch (error) {

      console.error('Error checking subscription:', error);

      setIsProUser(false);

    }

  };



  const fetchPurchasedDomains = async () => {

    try {

      const token = localStorage.getItem('token');

      const response = await axios.get(

        `${API_URL}/api/user/domains`,

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        setPurchasedDomains(response.data.data);

      }

    } catch (error) {

      console.error('Error fetching domains:', error);

    }

  };



  const fetchDomainStats = async () => {

    try {

      const token = localStorage.getItem('token');

      const response = await axios.get(

        `${API_URL}/api/domains/stats`,

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        setDomainStats(response.data.data);

      }

    } catch (error) {

      console.error('Error fetching stats:', error);

    }

  };



  // Search domains using our backend API (which proxies to Name.com)

  const searchDomains = async () => {

    console.log('1. searchDomains function called');



    if (!searchQuery.trim()) {

      console.log('2. Empty search query');

      toast.error('Please enter a domain name');

      return;

    }



    console.log('3. Starting search with query:', searchQuery);

    setSearching(true);

    setSearchResults([]);

    setDomainSuggestions([]);



    try {

      const token = localStorage.getItem('token');

      console.log('4. Token:', token ? 'Exists' : 'Missing');



      const baseName = searchQuery.toLowerCase()

        .replace(/\s+/g, '')

        .replace(/https?:\/\//, '')

        .replace(/^www\./, '')

        .split('.')[0];



      console.log('5. Base name:', baseName);



      if (baseName.length < 2) {

        console.log('6. Base name too short');

        toast.error('Domain name must be at least 2 characters');

        return;

      }



      const domainToCheck = baseName + selectedTld;

      console.log('7. Making API call to:', `${API_URL}/api/domains/check`);

      console.log('8. Domain to check:', domainToCheck);



      // Use GoDaddy API to check domain availability with proper validation

      const response = await axios.post(

        `${API_URL}/api/domains/check`,

        {

          domain: domainToCheck,

          validateOnly: true,  // Enable validation

          checkType: 'FAST',   // Faster initial check

          tlds: [selectedTld]  // Include TLD in request

        },

        {

          headers: {

            Authorization: `Bearer ${token}`,

            'Content-Type': 'application/json'

          },

          timeout: 10000  // 10 second timeout

        }

      );



      console.log('9. API Response:', JSON.stringify(response.data, null, 2));



      if (response.data.success) {

        const result = response.data.data;

        console.log('10. Result data:', JSON.stringify(result, null, 2));



        // Format result for display - USE GODADDY'S AVAILABILITY DIRECTLY

        // Format result for display - USE GODADDY'S AVAILABILITY DIRECTLY

        // But use our fixed pricing instead of GoDaddy pricing

        const formattedResult = {

          domain: result.domain,

          available: result.available, // This should be DIRECT from GoDaddy

          price: getDefaultPrice(selectedTld), // Use our fixed pricing

          salePrice: getDefaultPrice(selectedTld), // Same as price

          currency: 'INR',

          tld: selectedTld,

          premium: result.premium || false,

          premiumPrice: result.premiumPrice || null,

          grade: result.grade || 'B',

          isAdult: result.isAdult || false,

          canRegister: result.available,

          definitive: result.definitive || true

        };

        console.log('11. Formatted result:', JSON.stringify(formattedResult, null, 2));

        console.log('💡 Available status:', formattedResult.available ? 'AVAILABLE' : 'NOT AVAILABLE');

        setSearchResults([formattedResult]);



        // Generate alternative suggestions with better validation

        if (result.available) {

          await generateDomainSuggestions(baseName);

        } else {

          // If primary domain is taken, generate more aggressive suggestions

          await generateDomainSuggestions(baseName, true);

        }



        // Show result with more detailed information

        if (formattedResult.available) {

          toast.success(

            <div>

              <p className="font-bold">🎉 Domain Available!</p>

              <p>{result.domain} is available for ₹{formattedResult.price}/year</p>

              {formattedResult.premium && (

                <p className="text-xs text-yellow-400">Premium domain - special pricing applies</p>

              )}

            </div>

          );

        } else {

          toast.error(

            <div>

              <p className="font-bold">😔 Domain Taken</p>

              <p>{result.domain} is not available</p>

              <p className="text-xs">Try our suggestions below or search for a different name</p>

            </div>

          );

        }

      } else {

        console.log('❌ API returned success: false');

        toast.error(response.data.error || 'Failed to check domain');

      }

    } catch (error) {

      console.error('Search error:', error);

      console.error('Error details:', error.response?.data);

      toast.error(error.response?.data?.error || 'Failed to search domain');

    } finally {

      console.log('12. Setting searching to false');

      setSearching(false);

    }

  };

  const getDefaultPrice = (tld) => {

    const prices = {

      '.com': 1899,

      '.shop': 399,

      '.store': 599,

      '.online': 430,

      '.in': 1199,

      '.net': 1799,

      '.org': 1699,

      '.ca': 1499,

      '.io': 5599,

      '.co': 3999,

      '.biz': 2999

    };

    return prices[tld] || 1899;

  };



  // Generate domain suggestions

  const generateDomainSuggestions = async (baseName) => {

    setSuggestionsLoading(true);

    const suggestions = [];



    try {

      const token = localStorage.getItem('token');



      // Get alternative TLDs (excluding current one)

      const alternativeTlds = POPULAR_TLDS

        .filter(t => t.tld !== selectedTld && t.popular)

        .slice(0, 4)

        .map(t => t.tld);



      // Bulk check alternative domains

      const domainsToCheck = alternativeTlds.map(tld => baseName + tld);



      const response = await axios.post(

        `${API_URL}/api/domains/check-bulk`,

        { domains: domainsToCheck },

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        response.data.data.forEach(result => {

          if (result.available) {

            const tld = result.tld || '.' + result.domain.split('.').pop();

            const fixedPrice = getDefaultPrice(tld);

            suggestions.push({

              domain: result.domain,

              tld: tld,

              available: true,

              price: fixedPrice,

              salePrice: fixedPrice,

              suggested: true

            });

          }

        });

      }



      setDomainSuggestions(suggestions);

    } catch (error) {

      console.error('Suggestions error:', error);

      // Generate some fallback suggestions with fixed pricing

      const fallbackTlds = ['.net', '.org', '.co', '.in'];

      fallbackTlds.forEach(tld => {

        const fixedPrice = getDefaultPrice(tld);

        suggestions.push({

          domain: baseName + tld,

          tld: tld,

          available: true,

          price: fixedPrice,

          salePrice: fixedPrice,

          suggested: true

        });

      });

      setDomainSuggestions(suggestions);

    } finally {

      setSuggestionsLoading(false);

    }

  };







  // Add domain to cart

  const addToCart = (domain) => {

    if (!isProUser) {

      toast.error('Pro subscription required to purchase domains');

      navigate('/plans');

      return;

    }



    const cartItem = {

      ...domain,

      duration: selectedDuration,

      subtotal: (domain.salePrice || domain.price) * selectedDuration,

      sslFee: 0,

      gst: 0.18,

      get total() {

        const base = this.subtotal;

        return Math.round(base + (base * this.gst));

      }

    };



    setCart([cartItem]);

    setSelectedDomain(domain);

    setShowCheckout(true);

    toast.success(`${domain.domain} added to cart`);

  };



  // Proceed to payment

  const proceedToPayment = async () => {

    if (cart.length === 0) return;



    // Validate store and user objects with defensive checks

    console.log('🔍 Validating store and user data:');

    console.log('Store:', store);

    console.log('User:', user);



    if (!store || !user) {

      const missingInfo = [];

      if (!store) missingInfo.push('store');

      if (!user) missingInfo.push('user');

      toast.error(`${missingInfo.join(' and ')} information is missing. Please refresh the page.`);

      return;

    }



    // Check for required fields - handle both _id and id

    const storeId = store?._id || store?.id;

    const userId = user?._id || user?.id;



    if (!storeId || !userId) {

      const missingFields = [];

      if (!storeId) missingFields.push('store ID');

      if (!userId) missingFields.push('user ID');

      toast.error(`Required ${missingFields.join(' and ')} is missing. Please refresh the page and try again.`);

      return;

    }



    setProcessingPayment(true);

    try {

      const token = localStorage.getItem('token');

      const domain = cart[0];



      // Create order in our database

      const orderRes = await axios.post(

        `${API_URL}/api/domains/purchase/initiate`,

        {

          domain: domain.domain,

          duration: domain.duration,

          amount: domain.total,

          storeId: storeId,

          userId: userId,

          pricing: {

            domainPrice: domain.salePrice || domain.price,

            gst: domain.gst,

            total: domain.total

          }

        },

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (orderRes.data.success) {

        // Load Razorpay script

        const script = document.createElement('script');

        script.src = 'https://checkout.razorpay.com/v1/checkout.js';

        script.async = true;



        script.onload = () => {

          const options = {

            key: process.env.REACT_APP_RAZORPAY_KEY_ID,

            amount: domain.total * 100,

            currency: 'INR',

            name: 'Revonex Domain Registration',

            description: `Domain: ${domain.domain}`,

            order_id: orderRes.data.data.orderId,

            handler: async function (response) {

              // Verify payment

              try {

                const verifyRes = await axios.post(

                  `${API_URL}/api/domains/purchase/verify`,

                  {

                    razorpay_order_id: response.razorpay_order_id,

                    razorpay_payment_id: response.razorpay_payment_id,

                    razorpay_signature: response.razorpay_signature,

                    domain: domain.domain

                  },

                  { headers: { Authorization: `Bearer ${token}` } }

                );



                if (verifyRes.data.success) {

                  toast.success('🎉 Domain purchased successfully! We will process your order and contact you within 1-2 business days for setup.');

                  setCart([]);

                  setShowCheckout(false);

                  fetchPurchasedDomains();

                }

              } catch (error) {

                toast.error('Payment verification failed');

              }

            },

            prefill: {

              name: user?.name || '',

              email: user?.email || '',

              contact: user?.phone || ''

            },

            theme: {

              color: '#8B5CF6'

            },

            modal: {

              ondismiss: function () {

                toast.info('Payment cancelled');

              }

            }

          };



          const rzp = new window.Razorpay(options);

          rzp.open();

        };



        document.body.appendChild(script);

      }

    } catch (error) {

      console.error('Payment error:', error);

      toast.error('Failed to initiate payment');

    } finally {

      setProcessingPayment(false);

    }

  };



  // Domain Status Component

  const DomainStatus = ({ available, premium, price, className = '' }) => (

    <div className={`flex items-center gap-2 ${className}`}>

      {available ? (

        <>

          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />

          <span className="text-green-400 text-sm font-medium">Available</span>

        </>

      ) : (

        <>

          <div className="w-2 h-2 rounded-full bg-red-500" />

          <span className="text-red-400 text-sm font-medium">Taken</span>

        </>

      )}

      {premium && price && price > 5000 && (

        <span className="ml-2 px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded-full text-xs">

          Premium: ₹{price}

        </span>

      )}

    </div>

  );



  // Quick Stats Component

  const QuickStats = () => (

    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">

      <div className="bg-gradient-to-br from-blue-900/20 to-cyan-900/10 border border-blue-800/30 rounded-xl p-4">

        <div className="flex items-center justify-between">

          <div>

            <div className="text-2xl font-bold">{domainStats.totalSearches || 0}</div>

            <div className="text-xs text-gray-400">Total Searches</div>

          </div>

          <Search className="w-5 h-5 text-blue-400" />

        </div>

      </div>



      <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/10 border border-green-800/30 rounded-xl p-4">

        <div className="flex items-center justify-between">

          <div>

            <div className="text-2xl font-bold">{domainStats.domainsPurchased || 0}</div>

            <div className="text-xs text-gray-400">Domains Purchased</div>

          </div>

          <Globe className="w-5 h-5 text-green-400" />

        </div>

      </div>



      <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/10 border border-purple-800/30 rounded-xl p-4">

        <div className="flex items-center justify-between">

          <div>

            <div className="text-2xl font-bold">{domainStats.popularTlds?.length || 3}</div>

            <div className="text-xs text-gray-400">Popular TLDs</div>

          </div>

          <TrendingUp className="w-5 h-5 text-purple-400" />

        </div>

      </div>

    </div>

  );



  // Cart Component

  const CartComponent = () => (

    <AnimatePresence>

      {showCart && cart.length > 0 && (

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          exit={{ opacity: 0, y: 20 }}

          className="fixed right-4 top-20 w-96 bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-xl shadow-2xl z-50"

        >

          <div className="p-4 border-b border-gray-700/50">

            <div className="flex items-center justify-between">

              <h3 className="font-bold flex items-center gap-2">

                <ShoppingCart className="w-5 h-5" />

                Cart ({cart.length})

              </h3>

              <button

                onClick={() => setShowCart(false)}

                className="p-1 hover:bg-gray-700/50 rounded"

              >

                <XCircle className="w-5 h-5" />

              </button>

            </div>

          </div>



          <div className="p-4">

            {cart.map((item, index) => (

              <div key={index} className="mb-4">

                <div className="flex items-center justify-between mb-3">

                  <div>

                    <h4 className="font-bold">{item.domain}</h4>

                    <p className="text-sm text-gray-400">{item.duration} year registration</p>

                  </div>

                  <button

                    onClick={() => {

                      setCart([]);

                      setShowCart(false);

                    }}

                    className="p-1 hover:bg-red-500/20 rounded"

                  >

                    <Trash2 className="w-4 h-4 text-red-400" />

                  </button>

                </div>



                <div className="space-y-2 text-sm">

                  <div className="flex justify-between">

                    <span>Domain Price:</span>

                    <span>₹{(item.salePrice || item.price) * item.duration}</span>

                  </div>

                  <div className="flex justify-between">

                    <span>SSL Certificate:</span>

                    <span className="text-green-400">FREE</span>

                  </div>

                  <div className="flex justify-between">

                    <span>GST (18%):</span>

                    <span>₹{(item.subtotal * item.gst).toFixed(0)}</span>

                  </div>

                  <div className="border-t border-gray-700/50 pt-2">

                    <div className="flex justify-between font-bold">

                      <span>Total:</span>

                      <span>₹{item.total}</span>

                    </div>

                  </div>

                </div>



                <button

                  onClick={() => {

                    setShowCheckout(true);

                    setShowCart(false);

                  }}

                  className="w-full mt-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-bold hover:opacity-90 transition-opacity"

                >

                  Checkout Now

                </button>

              </div>

            ))}

          </div>

        </motion.div>

      )}

    </AnimatePresence>

  );



  // Loading state for user information with timeout and error handling

  const [loadingTimeout, setLoadingTimeout] = useState(false);

  const [loadingError, setLoadingError] = useState(false);



  useEffect(() => {

    // Reset timeout when user becomes available

    if (user) {

      setLoadingTimeout(false);

      setLoadingError(false);

      return;

    }



    // Only set timeout if auth is not loading (to avoid premature timeout)

    if (!authLoading) {

      // Check if there's a token but no user - might indicate auth issue

      const token = localStorage.getItem('token');

      if (token && !user) {

        // Token exists but no user - might be auth issue, show timeout sooner

        const timeout = setTimeout(() => {

          setLoadingTimeout(true);

          setLoadingError(true);

        }, 5000); // 5 seconds timeout if token exists but no user

        return () => clearTimeout(timeout);

      } else if (!token && !user) {

        // No token and no user - normal, but still show timeout after delay

        const timeout = setTimeout(() => {

          setLoadingTimeout(true);

        }, 10000); // 10 seconds timeout

        return () => clearTimeout(timeout);

      }

    }

  }, [user, authLoading]);



  // Handle retry loading user data

  const handleRetry = async () => {

    setLoadingTimeout(false);

    setLoadingError(false);

    // Try to refresh user data from auth context

    if (refreshUserData) {

      try {

        await refreshUserData();

      } catch (error) {

        console.error('Error refreshing user data:', error);

        // If refresh fails, reload the page

        window.location.reload();

      }

    } else {

      // Fallback to page reload

      window.location.reload();

    }

  };



  if (!store) {

    return (

      <div className="p-6">

        <div className="text-center py-12">

          <Globe className="w-16 h-16 mx-auto mb-4 text-gray-400" />

          <h3 className="text-xl font-bold mb-2">No Store Selected</h3>

          <p className="text-gray-400 mb-4">

            Please select a store to purchase domains

          </p>

          <button

            onClick={() => navigate('/dashboard')}

            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-medium hover:opacity-90 transition-opacity"

          >

            Back to Dashboard

          </button>

        </div>

      </div>

    );

  }



  // Show loading only if auth is still loading AND we don't have a user yet

  // If authLoading is false but no user, show timeout after delay

  if (authLoading && !user) {

    // Still loading, show loading screen

    return (

      <div className="flex items-center justify-center min-h-screen bg-gray-900">

        <div className="text-center">

          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>

          <h2 className="text-xl font-semibold text-white mb-2">Loading User Information</h2>

          <p className="text-gray-400 mb-4">Please wait while we load your information</p>

          <div className="flex gap-3 justify-center">

            <button

              onClick={() => navigate('/dashboard')}

              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"

            >

              Back to Dashboard

            </button>

            <button

              onClick={handleRetry}

              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"

            >

              <RefreshCw className="w-4 h-4" />

              Refresh

            </button>

          </div>

        </div>

      </div>

    );

  }



  // Auth finished loading but no user - show timeout or error

  if (!user && !authLoading) {

    if (loadingTimeout) {

      return (

        <div className="flex items-center justify-center min-h-screen bg-gray-900">

          <div className="text-center max-w-md">

            <div className="w-16 h-16 rounded-full bg-red-900/20 flex items-center justify-center mx-auto mb-4">

              <AlertCircle className="w-8 h-8 text-red-400" />

            </div>

            <h2 className="text-xl font-semibold text-white mb-2">Loading Timeout</h2>

            <p className="text-gray-400 mb-4">

              We're having trouble loading your information. This might be due to a network issue or authentication problem.

            </p>

            <div className="space-y-3">

              <button

                onClick={handleRetry}

                className="w-full px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"

              >

                <RefreshCw className="w-4 h-4" />

                Try Again

              </button>

              <button

                onClick={() => navigate('/dashboard')}

                className="w-full px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"

              >

                Back to Dashboard

              </button>

            </div>

          </div>

        </div>

      );

    }



    // Show initial loading state before timeout

    return (

      <div className="flex items-center justify-center min-h-screen bg-gray-900">

        <div className="text-center">

          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>

          <h2 className="text-xl font-semibold text-white mb-2">Loading User Information</h2>

          <p className="text-gray-400 mb-4">Please wait while we load your information</p>

          <div className="flex gap-3 justify-center">

            <button

              onClick={() => navigate('/dashboard')}

              className="px-6 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"

            >

              Back to Dashboard

            </button>

            <button

              onClick={handleRetry}

              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"

            >

              <RefreshCw className="w-4 h-4" />

              Refresh

            </button>

          </div>

        </div>

      </div>

    );

  }



  return (

    <div className="p-4">

      <div className="max-w-6xl mx-auto">

        {/* Header */}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">

          <div>

            <h1 className="text-2xl font-bold flex items-center gap-2">

              <Globe className="w-6 h-6" />

              Domain Registration

            </h1>

            <p className="text-gray-400 text-sm">

              Search, purchase, and our team will set up everything for {store.storeName}

            </p>

          </div>



          <div className="flex items-center gap-2">

            {cart.length > 0 && (

              <button

                onClick={() => setShowCart(!showCart)}

                className="px-4 py-2 bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-lg hover:border-purple-500/50 transition-colors flex items-center gap-2 relative"

              >

                <ShoppingCart className="w-4 h-4" />

                Cart

                <span className="w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">

                  {cart.length}

                </span>

              </button>

            )}

            <button

              onClick={() => navigate('/dashboard')}

              className="px-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-lg hover:bg-gray-800 transition-colors text-sm"

            >

              Back to Dashboard

            </button>

          </div>

        </div>



        {/* Quick Stats */}

        <QuickStats />



        {/* Search Section */}

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-6 mb-6">

          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">

            <Search className="w-5 h-5" />

            Find Your Perfect Domain

          </h2>



          <div className="space-y-4">

            {/* Search Input */}

            <div className="flex flex-col md:flex-row gap-3">

              <div className="flex-1">

                <div className="relative">

                  <input

                    type="text"

                    value={searchQuery}

                    onChange={(e) => setSearchQuery(e.target.value)}

                    onKeyPress={(e) => e.key === 'Enter' && searchDomains()}

                    placeholder="Enter your desired domain name (e.g., mystore)"

                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-lg focus:outline-none focus:border-purple-500/50 text-sm pl-10"

                  />

                  <Globe className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                </div>

              </div>



              <div className="flex gap-2">

                <select

                  value={selectedTld}

                  onChange={(e) => setSelectedTld(e.target.value)}

                  className="px-3 py-3 bg-gray-900/50 border border-gray-700/50 rounded-lg focus:outline-none focus:border-purple-500/50 text-sm"

                >

                  {POPULAR_TLDS.filter(t => t.popular).map(tld => (

                    <option key={tld.tld} value={tld.tld}>

                      {tld.tld} ({tld.name})

                    </option>

                  ))}

                </select>



                <button

                  onClick={searchDomains}

                  disabled={searching} // <-- Check this condition

                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"

                >

                  {searching ? (

                    <>

                      <Loader className="w-4 h-4 animate-spin" />

                      Searching...

                    </>

                  ) : (

                    <>

                      <Search className="w-4 h-4" />

                      Search

                    </>

                  )}

                </button>

              </div>

            </div>



            {/* Quick TLD Buttons */}

            <div className="flex flex-wrap gap-2">

              <span className="text-sm text-gray-400">Popular:</span>

              {['.com', '.in', '.io', '.store'].map(tld => (

                <button

                  key={tld}

                  onClick={() => {

                    setSelectedTld(tld);

                    searchDomains();

                  }}

                  className={`px-3 py-1 text-sm rounded-full border ${selectedTld === tld

                    ? 'border-purple-500 bg-purple-500/10 text-purple-400'

                    : 'border-gray-700/50 hover:border-gray-600/50 text-gray-300'

                    }`}

                >

                  {tld}

                </button>

              ))}

            </div>



            {/* Search Results */}

            {searchResults.length > 0 && (

              <motion.div

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                className="mt-6"

              >

                <h3 className="font-bold mb-4">Search Results</h3>

                <div className="space-y-3">

                  {searchResults.map((result, index) => (

                    <div key={index} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-gray-800/30 rounded-lg border border-gray-700/50">

                      <div className="flex items-center gap-3 mb-3 md:mb-0">

                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">

                          <Globe className="w-5 h-5" />

                        </div>

                        <div>

                          <div className="flex items-center gap-3">

                            <h4 className="font-bold text-lg">{result.domain}</h4>

                            <DomainStatus

                              available={result.available}

                              premium={result.premium}

                            />

                          </div>

                          <p className="text-sm text-gray-400 mt-1">

                            {result.premium ? 'Premium domain - Great for branding' : 'Standard domain'}

                          </p>

                        </div>

                      </div>



                      <div className="flex items-center gap-4">

                        <div className="text-right">

                          <div className="text-2xl font-bold">₹{result.salePrice || result.price}</div>

                          <div className="text-xs text-gray-400">per year</div>

                        </div>



                        <button

                          onClick={() => addToCart(result)}

                          disabled={!result.available}

                          className={`px-6 py-2 rounded-lg font-semibold transition-opacity ${result.available

                            ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:opacity-90'

                            : 'bg-gray-700/50 cursor-not-allowed'

                            }`}

                        >

                          {result.available ? 'Add to Cart' : 'Not Available'}

                        </button>

                      </div>

                    </div>

                  ))}

                </div>

              </motion.div>

            )}



            {/* Domain Suggestions */}

            {domainSuggestions.length > 0 && (

              <motion.div

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                className="mt-6"

              >

                <h3 className="font-bold mb-4 flex items-center gap-2">

                  <Sparkles className="w-4 h-4" />

                  Alternative Suggestions

                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">

                  {domainSuggestions.map((suggestion, index) => (

                    <div key={index} className="p-3 bg-gray-800/30 rounded-lg border border-gray-700/50 hover:border-gray-600/50 transition-colors">

                      <div className="flex items-center justify-between mb-2">

                        <div className="font-medium">{suggestion.domain}</div>

                        <DomainStatus available={suggestion.available} />

                      </div>

                      <div className="flex items-center justify-between">

                        <div className="text-sm text-gray-400">{suggestion.tld}</div>

                        <div className="text-right">

                          <div className="font-bold">₹{suggestion.salePrice || suggestion.price}</div>

                          <button

                            onClick={() => addToCart(suggestion)}

                            className="mt-2 px-3 py-1 bg-gradient-to-r from-blue-600 to-cyan-600 rounded text-sm hover:opacity-90 transition-opacity"

                          >

                            Add to Cart

                          </button>

                        </div>

                      </div>

                    </div>

                  ))}

                </div>

              </motion.div>

            )}

          </div>

        </div>



        {/* Features Section */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

          <div className="bg-gradient-to-br from-blue-900/20 to-cyan-900/10 border border-blue-800/30 rounded-xl p-4">

            <div className="flex items-center gap-3 mb-3">

              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">

                <Cloud className="w-5 h-5" />

              </div>

              <h3 className="font-bold">Full Service Setup</h3>

            </div>

            <p className="text-sm text-gray-400">

              We handle DNS, SSL, hosting configuration - you get a ready-to-use domain.

            </p>

          </div>



          <div className="bg-gradient-to-br from-green-900/20 to-emerald-900/10 border border-green-800/30 rounded-xl p-4">

            <div className="flex items-center gap-3 mb-3">

              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center">

                <Lock className="w-5 h-5" />

              </div>

              <h3 className="font-bold">Free SSL Certificate</h3>

            </div>

            <p className="text-sm text-gray-400">

              Automatic https encryption with free SSL certificates for all domains.

            </p>

          </div>



          <div className="bg-gradient-to-br from-purple-900/20 to-pink-900/10 border border-purple-800/30 rounded-xl p-4">

            <div className="flex items-center gap-3 mb-3">

              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">

                <Headphones className="w-5 h-5" />

              </div>

              <h3 className="font-bold">24/7 Expert Support</h3>

            </div>

            <p className="text-sm text-gray-400">

              Our team provides ongoing support for DNS, email setup, and troubleshooting.

            </p>

          </div>

        </div>



        {/* Purchased Domains */}

        {purchasedDomains.length > 0 && (

          <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-6 mb-6">

            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">

              <Package className="w-5 h-5" />

              Your Purchased Domains

            </h2>



            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="text-left text-sm text-gray-400 border-b border-gray-800/50">

                    <th className="pb-3">Domain</th>

                    <th className="pb-3">Status</th>

                    <th className="pb-3">Expires</th>

                    <th className="pb-3">Setup Status</th>

                  </tr>

                </thead>

                <tbody>

                  {purchasedDomains.map((domain, index) => (

                    <tr key={index} className="border-b border-gray-800/30 hover:bg-gray-800/10">

                      <td className="py-3">

                        <div className="font-bold">{domain.name}</div>

                      </td>

                      <td className="py-3">

                        <span className={`px-2 py-1 rounded-full text-xs ${domain.status === 'active'

                          ? 'bg-green-500/20 text-green-400'

                          : 'bg-yellow-500/20 text-yellow-400'

                          }`}>

                          {domain.status}

                        </span>

                      </td>

                      <td className="py-3">

                        <div className="text-sm">

                          {new Date(domain.expires).toLocaleDateString()}

                        </div>

                      </td>

                      <td className="py-3">

                        <div className="flex items-center gap-2">

                          {domain.setupComplete ? (

                            <>

                              <CheckCircle className="w-4 h-4 text-green-400" />

                              <span className="text-sm">Setup Complete</span>

                            </>

                          ) : (

                            <>

                              <Clock className="w-4 h-4 text-yellow-400" />

                              <span className="text-sm">Being Setup by Team</span>

                            </>

                          )}

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}



        {/* FAQ Section */}

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-6 mb-6">

          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">

            <HelpCircle className="w-5 h-5" />

            Frequently Asked Questions

          </h2>



          <div className="space-y-4">

            <div className="border-b border-gray-800/50 pb-4">

              <h3 className="font-bold mb-2">How long does setup take?</h3>

              <p className="text-sm text-gray-400">

                Your domain will be processed and set up within 1-2 business days after payment.

                You'll receive email confirmation when your domain is ready.

              </p>

            </div>



            <div className="border-b border-gray-800/50 pb-4">

              <h3 className="font-bold mb-2">What do you set up for me?</h3>

              <p className="text-sm text-gray-400">

                We handle domain registration, DNS configuration, SSL certificate installation,

                and email forwarding setup. Your domain will be ready within 1-2 business days.

              </p>

            </div>



            <div className="border-b border-gray-800/50 pb-4">

              <h3 className="font-bold mb-2">Can I transfer my existing domain?</h3>

              <p className="text-sm text-gray-400">

                Yes! Contact support with your domain details. We handle the transfer

                process for a one-time fee of ₹499.

              </p>

            </div>



            <div>

              <h3 className="font-bold mb-2">What happens after I purchase?</h3>

              <p className="text-sm text-gray-400">

                1. You receive payment confirmation<br />

                2. We process your domain order<br />

                3. We configure DNS and SSL<br />

                4. You receive setup completion email (within 1-2 business days)<br />

                5. Your domain is ready to use!

              </p>

            </div>

          </div>

        </div>



        {/* Support Contact */}

        <div className="text-center">

          <p className="text-sm text-gray-400">

            Questions? Email our domain team at{' '}

            <a href="mailto:support@revonex.store" className="text-cyan-400 hover:text-cyan-300">

              support@revonex.store

            </a>

          </p>

        </div>

      </div>



      {/* Cart Component */}

      <CartComponent />



      {/* Checkout Modal */}

      <AnimatePresence>

        {showCheckout && (

          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">

            <motion.div

              initial={{ opacity: 0, scale: 0.9 }}

              animate={{ opacity: 1, scale: 1 }}

              exit={{ opacity: 0, scale: 0.9 }}

              className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-xl p-6 max-w-lg w-full"

            >

              <div className="flex items-center justify-between mb-6">

                <h3 className="text-xl font-bold flex items-center gap-2">

                  <ShoppingBag className="w-5 h-5" />

                  Complete Your Purchase

                </h3>

                <button

                  onClick={() => setShowCheckout(false)}

                  className="p-1 hover:bg-gray-700/50 rounded"

                >

                  <XCircle className="w-5 h-5" />

                </button>

              </div>



              {cart.map((item, index) => (

                <div key={index} className="mb-6">

                  <div className="flex items-center justify-between mb-4">

                    <div>

                      <h4 className="font-bold text-lg">{item.domain}</h4>

                      <p className="text-sm text-gray-400">{item.duration} year registration</p>

                    </div>

                    <button

                      onClick={() => {

                        setCart([]);

                        setShowCheckout(false);

                      }}

                      className="p-2 hover:bg-red-500/20 rounded-lg"

                    >

                      <Trash2 className="w-4 h-4 text-red-400" />

                    </button>

                  </div>



                  <div className="space-y-2 bg-gray-800/30 p-4 rounded-lg mb-4">

                    <div className="flex justify-between text-sm">

                      <span>Domain Registration ({item.duration} year):</span>

                      <span>₹{(item.salePrice || item.price) * item.duration}</span>

                    </div>

                    <div className="flex justify-between text-sm">

                      <span>SSL Certificate:</span>

                      <span className="text-green-400">FREE</span>

                    </div>

                    <div className="flex justify-between text-sm">

                      <span>GST (18%):</span>

                      <span>₹{(item.subtotal * item.gst).toFixed(0)}</span>

                    </div>

                    <div className="border-t border-gray-700/50 pt-2 mt-2">

                      <div className="flex justify-between font-bold">

                        <span>Total Amount:</span>

                        <span className="text-xl">₹{item.total}</span>

                      </div>

                    </div>

                  </div>



                  <div className="bg-gradient-to-r from-green-900/20 to-emerald-900/10 border border-green-800/30 rounded-lg p-4 mb-4">

                    <div className="flex items-center gap-2 mb-2">

                      <ShieldCheck className="w-4 h-4 text-green-400" />

                      <span className="font-medium">What you get:</span>

                    </div>

                    <ul className="text-sm text-gray-300 space-y-1">

                      <li className="flex items-center gap-2">

                        <CheckCircle className="w-3 h-3 text-green-400" />

                        Domain registered for {item.duration} year(s)

                      </li>

                      <li className="flex items-center gap-2">

                        <CheckCircle className="w-3 h-3 text-green-400" />

                        Free SSL certificate (https)

                      </li>

                      <li className="flex items-center gap-2">

                        <CheckCircle className="w-3 h-3 text-green-400" />

                        DNS configuration by our experts

                      </li>

                      <li className="flex items-center gap-2">

                        <CheckCircle className="w-3 h-3 text-green-400" />

                        Email forwarding setup

                      </li>

                      <li className="flex items-center gap-2">

                        <CheckCircle className="w-3 h-3 text-green-400" />

                        24/7 technical support

                      </li>

                    </ul>

                  </div>



                  <button

                    onClick={proceedToPayment}

                    disabled={processingPayment}

                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-bold hover:opacity-90 transition-opacity disabled:opacity-50"

                  >

                    {processingPayment ? (

                      <span className="flex items-center justify-center gap-2">

                        <Loader className="w-5 h-5 animate-spin" />

                        Processing...

                      </span>

                    ) : (

                      `Pay ₹${item.total} with UPI/Inr`

                    )}

                  </button>



                  <p className="text-center text-xs text-gray-400 mt-4">

                    After payment, we will process your domain order and set it up.

                    You'll receive confirmation within 1-2 business days.

                  </p>

                </div>

              ))}

            </motion.div>

          </div>

        )}

      </AnimatePresence>

    </div>

  );

};



export default CustomDomainPage;
