import { useState, useEffect, useRef } from 'react';

import { useAuth } from '../contexts/AuthContext';

import { useNavigate } from 'react-router-dom';

import axios from 'axios';

import { motion, AnimatePresence } from 'framer-motion';

import {

  FiSettings, FiUser, FiLock, FiBriefcase,

  FiBell, FiShield, FiTrash2, FiUpload,

  FiEye, FiEyeOff, FiCheck, FiX, FiSave,

  FiCamera, FiGlobe, FiCreditCard,

  FiMenu, FiClock,

  FiCheckCircle, FiXCircle, FiAlertCircle,

  FiPackage, FiStar, FiZap, FiLoader,

  FiDatabase, FiRefreshCw, FiLogOut,

  FiShoppingCart, FiInfo,

  FiCalendar, FiDollarSign, FiPercent, FiTag,

  FiFileText, FiMail, FiPhone,

  FiMapPin, FiGrid, FiEdit2

} from 'react-icons/fi';



// ==================== API CONFIGURATION ====================

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com/';



const api = axios.create({

  baseURL: API_BASE_URL,

  timeout: 10000,

  headers: {

    'Content-Type': 'application/json',

  },

});



api.interceptors.request.use(

  (config) => {

    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    if (token) {

      config.headers.Authorization = `Bearer ${token}`;

    }

    return config;

  },

  (error) => {

    return Promise.reject(error);

  }

);



// ==================== HELPER FUNCTIONS ====================

const calculateSubscriptionEndDate = (startDate, validityMonths = 1) => {

  const start = new Date(startDate);

  let endDate = new Date(start);

  endDate.setMonth(start.getMonth() + validityMonths);

  return endDate;

};



const getTimeRemaining = (endDate) => {

  if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };



  const end = new Date(endDate);

  const now = new Date();

  const totalMs = end.getTime() - now.getTime();



  if (totalMs <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };



  const days = Math.floor(totalMs / (1000 * 60 * 60 * 24));

  const hours = Math.floor((totalMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  const minutes = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));

  const seconds = Math.floor((totalMs % (1000 * 60)) / 1000);



  return { days, hours, minutes, seconds, totalMs };

};



const validityOptions = [

  { months: 1, label: '1 Month', discount: 0 },

  { months: 3, label: '3 Months', discount: 10 },

  { months: 6, label: '6 Months', discount: 20 },

  { months: 12, label: '1 Year', discount: 30 },

  { months: 24, label: '2 Years', discount: 40 },

];



// ==================== NOTIFICATION COMPONENT ====================

const NotificationPopup = ({ message, type, onClose }) => {

  useEffect(() => {

    const timer = setTimeout(() => onClose(), 5000);

    return () => clearTimeout(timer);

  }, [onClose]);



  const getIcon = () => {

    switch (type) {

      case 'success': return <FiCheckCircle className="text-green-500 text-xl" />;

      case 'error': return <FiXCircle className="text-red-500 text-xl" />;

      default: return <FiCheckCircle className="text-blue-500 text-xl" />;

    }

  };



  return (

    <motion.div

      initial={{ opacity: 0, x: 100 }}

      animate={{ opacity: 1, x: 0 }}

      exit={{ opacity: 0, x: 100 }}

      className={`fixed top-4 right-4 z-50 bg-gray-800 rounded-xl shadow-2xl p-4 max-w-md border border-gray-700`}

    >

      <div className="flex items-center gap-3">

        {getIcon()}

        <div className="flex-1">

          <p className="font-medium text-white">

            {message}

          </p>

        </div>

        <button

          onClick={onClose}

          className="text-gray-400 hover:text-gray-200"

        >

          <FiX />

        </button>

      </div>

    </motion.div>

  );

};



// ==================== SECTION COMPONENT ====================

const Section = ({ title, children, icon, isActive }) => (

  <motion.div

    initial={{ opacity: 0, y: 20 }}

    animate={{ opacity: 1, y: 0 }}

    transition={{ duration: 0.3 }}

    className={`bg-gray-800 rounded-2xl shadow-2xl transition-all duration-300 ${isActive ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-gray-900' : ''

      }`}

  >

    <div className="p-8">

      <div className="flex items-center gap-4 mb-8">

        <motion.div

          className="p-3 bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-xl shadow-lg"

          whileHover={{ scale: 1.1, rotate: 5 }}

          transition={{ type: "spring", stiffness: 300 }}

        >

          {icon}

        </motion.div>

        <h2 className="text-2xl font-bold text-white">{title}</h2>

      </div>

      <div className="space-y-8">

        {children}

      </div>

    </div>

  </motion.div>

);



// ==================== SUBSCRIPTION STATUS COMPONENT ====================

const SubscriptionStatus = ({ subscription, timeRemaining }) => {

  const isFreePlan = !subscription?.plan || subscription?.plan === 'free';



  const formatTimeRemaining = () => {

    if (isFreePlan) return 'Infinite';



    const { days, hours, minutes, seconds } = timeRemaining;



    if (days > 0) {

      return `${days}d ${hours}h ${minutes}m`;

    } else if (hours > 0) {

      return `${hours}h ${minutes}m ${seconds}s`;

    } else if (minutes > 0) {

      return `${minutes}m ${seconds}s`;

    } else {

      return `${seconds}s`;

    }

  };



  const getPlanColor = (plan) => {

    if (isFreePlan) return 'from-gray-700 to-gray-800';

    switch (plan) {

      case 'pro': return 'from-purple-600 to-pink-600';

      case 'starter': return 'from-blue-600 to-cyan-600';

      default: return 'from-gray-600 to-gray-700';

    }

  };



  return (

    <div className={`p-6 bg-gradient-to-r ${getPlanColor(subscription?.plan)} rounded-2xl shadow-xl shadow-black/20`}>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">

        <div>

          <h3 className="text-2xl font-bold text-white">

            {subscription?.planName || 'Free'} Plan

          </h3>

          <p className="text-blue-100/70">

            {isFreePlan ? 'Infinite • ACTIVE' : `${subscription?.durationMonths || subscription?.validityMonths || 1} ${subscription?.durationMonths === 1 || subscription?.validityMonths === 1 ? 'Month' : 'Months'} • ${subscription?.status?.toUpperCase() || 'ACTIVE'}`}

          </p>

        </div>

        {!isFreePlan && (

          <span className={`px-4 py-2 text-sm font-semibold rounded-full ${subscription?.status === 'active' ? 'bg-green-900/30 text-green-300' :

            subscription?.status === 'expired' ? 'bg-red-900/30 text-red-300' :

              'bg-yellow-900/30 text-yellow-300'

            }`}>

            {subscription?.status?.toUpperCase() || 'ACTIVE'}

          </span>

        )}

      </div>



      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        {!isFreePlan && (

          <div className="p-4 bg-black/20 backdrop-blur-sm rounded-xl">

            <div className="flex items-center gap-2 mb-2">

              <FiDollarSign className="text-green-400" />

              <span className="text-sm text-gray-300">Amount Paid</span>

            </div>

            <p className="text-2xl font-bold text-white">₹{subscription?.price || 0}</p>

            <p className="text-xs text-gray-400">total payment</p>

          </div>

        )}



        <div className="p-4 bg-black/20 backdrop-blur-sm rounded-xl">

          <div className="flex items-center gap-2 mb-2">

            <FiCalendar className="text-blue-400" />

            <span className="text-sm text-gray-300">Valid Until</span>

          </div>

          <p className="text-lg font-bold text-white">

            {isFreePlan ? 'Infinite' : (subscription?.endDate ? new Date(subscription.endDate).toLocaleDateString() : 'N/A')}

          </p>

          <p className="text-xs text-gray-400">

            {isFreePlan ? 'Permanent Access' : `${subscription?.durationMonths || subscription?.validityMonths || 1} ${subscription?.durationMonths === 1 || subscription?.validityMonths === 1 ? 'month' : 'months'}`}

          </p>

        </div>



        <div className="p-4 bg-black/20 backdrop-blur-sm rounded-xl">

          <div className="flex items-center gap-2 mb-2">

            <FiClock className="text-purple-400" />

            <span className="text-sm text-gray-300">Time Remaining</span>

          </div>

          <p className="text-2xl font-bold text-white font-mono">

            {isFreePlan ? 'Infinite' : formatTimeRemaining()}

          </p>

          <p className="text-xs text-gray-400">{isFreePlan ? 'Never Expires' : 'days:hours:minutes'}</p>

        </div>



        {!isFreePlan && (

          <div className="p-4 bg-black/20 backdrop-blur-sm rounded-xl">

            <div className="flex items-center gap-2 mb-2">

              <FiPercent className="text-yellow-400" />

              <span className="text-sm text-gray-300">Discount</span>

            </div>

            <p className="text-2xl font-bold text-white">

              {subscription?.discount || 0}%

            </p>

            <p className="text-xs text-gray-400">saved</p>

          </div>

        )}

      </div>

    </div>

  );

};



// ==================== DASHBOARD NAVBAR ====================

// ==================== DASHBOARD NAVBAR ====================

const DashboardNavbar = ({ user, onMenuClick, onRefresh, isLoading, subscription }) => {

  const [time, setTime] = useState(new Date());

  const navigate = useNavigate(); // Add this line



  useEffect(() => {

    const timer = setInterval(() => setTime(new Date()), 60000);

    return () => clearInterval(timer);

  }, []);



  const handleLogout = () => {

    localStorage.removeItem('token');

    sessionStorage.removeItem('token');

    localStorage.removeItem('user');

    window.location.href = '/login';

  };



  return (

    <motion.nav

      initial={{ y: -100 }}

      animate={{ y: 0 }}

      transition={{ type: "spring", stiffness: 100 }}

      className="bg-gray-800 shadow-2xl rounded-2xl p-6 mb-8"

    >

      <div className="flex flex-col md:flex-row justify-between items-center gap-6">

        <div className="flex items-center gap-6">

          <button

            onClick={onMenuClick}

            className="lg:hidden p-3 rounded-xl hover:bg-gray-700 transition-colors"

          >

            <FiMenu className="text-2xl text-white" />

          </button>



          {/* Revonex Logo/Name - Now Clickable */}

          <motion.div

            className="flex items-center gap-4 cursor-pointer group"

            whileHover={{ scale: 1.05 }}

            onClick={() => navigate('/')}

          >

            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl group-hover:shadow-purple-500/30 transition-all duration-300">

              <span className="text-white font-bold text-2xl">

                <img src="/revonexLogo.jpg" alt="Revonex Logo" />

              </span>

            </div>

            <div>

              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent group-hover:from-blue-300 group-hover:to-purple-300 transition-all duration-300">

                Revonex

              </h1>

              <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors duration-300">

                Profile Dashboard

              </p>

            </div>

          </motion.div>

        </div>



        <div className="flex items-center gap-6">

          {/* User Profile */}

          <motion.div

            className="flex items-center gap-4"

            whileHover={{ scale: 1.05 }}

          >

            <div className="relative">

              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-lg">

                {user?.name?.charAt(0) || 'U'}

              </div>

              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-gray-800 rounded-full"></div>

            </div>



            <div className="hidden md:block">

              <div className="font-semibold text-white">{user?.name || 'User'}</div>

              <div className="text-sm text-gray-400">

                <div className="flex items-center gap-2">

                  <span className="font-medium">{subscription?.planName?.toUpperCase() || 'FREE'} PLAN</span>

                  {subscription?.price > 0 && (

                    <span className="px-2 py-1 bg-green-900/30 text-green-400 text-xs rounded-full">

                      ₹{subscription?.price}

                    </span>

                  )}

                </div>

              </div>

            </div>



            <div className="flex items-center gap-2">

              <motion.button

                onClick={onRefresh}

                disabled={isLoading}

                whileHover={{ scale: 1.1 }}

                whileTap={{ scale: 0.9 }}

                className="p-2 text-gray-400 hover:text-blue-400 disabled:opacity-50"

                title="Refresh Data"

              >

                <FiRefreshCw className={`text-xl ${isLoading ? 'animate-spin' : ''}`} />

              </motion.button>

              <motion.button

                onClick={handleLogout}

                whileHover={{ scale: 1.05 }}

                whileTap={{ scale: 0.95 }}

                className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 rounded-xl transition-all"

                title="Logout"

              >

                <FiLogOut className="text-lg" />

                <span className="hidden sm:inline font-medium">Logout</span>

              </motion.button>

            </div>

          </motion.div>

        </div>

      </div>

    </motion.nav>

  );

};



// ==================== PROFILE IMAGE UPLOADER ====================

const ProfileImageUploader = ({ currentImage, onImageChange, name }) => {

  const fileInputRef = useRef(null);

  const [preview, setPreview] = useState(currentImage);



  const handleImageClick = () => {

    fileInputRef.current.click();

  };



  const handleFileChange = (e) => {

    const file = e.target.files[0];

    if (file) {

      const reader = new FileReader();

      reader.onloadend = () => {

        setPreview(reader.result);

        onImageChange(reader.result);

      };

      reader.readAsDataURL(file);

    }

  };

};



// ==================== VALIDITY SELECTOR ====================

const ValiditySelector = ({ selectedValidity, onValidityChange, planBasePrice }) => {

  const calculatePrice = (months, discount) => {

    const totalMonthsPrice = planBasePrice * months;

    const discountAmount = (totalMonthsPrice * discount) / 100;

    const finalPrice = totalMonthsPrice - discountAmount;

    return {

      monthlyPrice: (finalPrice / months).toFixed(2),

      totalPrice: finalPrice.toFixed(2),

      discountAmount: discountAmount.toFixed(2),

      originalPrice: totalMonthsPrice.toFixed(2)

    };

  };



  return (

    <div className="mb-8">

      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-3">

        <FiClock className="text-blue-400" />

        Select Duration

      </h3>



      <div className="grid grid-cols-5 gap-3 mb-6">

        {validityOptions.map((option) => {

          const isSelected = selectedValidity === option.months;

          const priceCalc = calculatePrice(option.months, option.discount);



          return (

            <motion.button

              key={option.months}

              whileHover={{ scale: 1.02 }}

              whileTap={{ scale: 0.98 }}

              onClick={() => onValidityChange(option.months)}

              className={`

                relative p-4 rounded-xl border-2 transition-all duration-300

                ${isSelected

                  ? 'border-blue-500 bg-gradient-to-b from-blue-900/30 to-blue-800/20 shadow-xl'

                  : 'border-gray-700 hover:border-blue-700 hover:bg-gray-800/50'

                }

              `}

            >

              {option.discount > 0 && (

                <div className={`

                  absolute -top-2 -right-2 px-3 py-1 rounded-full text-xs font-bold

                  ${isSelected ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' : 'bg-green-900/30 text-green-400'}

                  shadow-lg flex items-center gap-1

                `}>

                  <FiPercent size={10} />

                  {option.discount}% OFF

                </div>

              )}



              <div className="text-center">

                <div className={`text-lg font-bold mb-2 ${isSelected ? 'text-blue-400' : 'text-white'}`}>

                  {option.label}

                </div>



                <div className="space-y-1">

                  <div className="text-sm font-medium text-gray-300">

                    ₹{priceCalc.monthlyPrice}/mo

                  </div>



                  <div className={`text-xs ${isSelected ? 'text-blue-400 font-semibold' : 'text-gray-400'}`}>

                    Total: ₹{priceCalc.totalPrice}

                  </div>



                  {option.discount > 0 && (

                    <div className="text-xs text-gray-500 line-through">

                      ₹{priceCalc.originalPrice}

                    </div>

                  )}

                </div>

              </div>

            </motion.button>

          );

        })}

      </div>

    </div>

  );

};



// ==================== MAIN COMPONENT ====================

const ProfileManagement = () => {

  const { user, updateUser, logout } = useAuth();

  const navigate = useNavigate();



  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [activeSection, setActiveSection] = useState('personal');

  const [showPassword, setShowPassword] = useState(false);

  const [notification, setNotification] = useState(null);

  const [isLoading, setIsLoading] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  const [timeRemaining, setTimeRemaining] = useState({

    days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0

  });



  const [personalInfo, setPersonalInfo] = useState({

    name: '',

    email: '',

    phone: '',

    profilePhoto: null

  });



  const [accountSecurity, setAccountSecurity] = useState({

    currentPassword: '',

    newPassword: '',

    confirmPassword: '',

    twoFactorEnabled: false

  });



  const [businessInfo, setBusinessInfo] = useState({

    businessName: '',

    address: '',

    city: '',

    state: '',

    zipCode: '',

    taxId: '',

    website: ''

  });



  const [subscription, setSubscription] = useState(null);

  const [selectedValidity, setSelectedValidity] = useState(1);



  const showNotification = (message, type = 'success') => {

    setNotification({ message, type });

  };



  const loadInitialData = async () => {

    try {

      setIsLoading(true);



      const token = localStorage.getItem('token') || sessionStorage.getItem('token');

      if (!token) {

        navigate('/login');

        return;

      }



      const profileResponse = await api.get('/api/profile');

      if (profileResponse.data.success) {

        const userData = profileResponse.data.user;



        setPersonalInfo({

          name: userData.name || '',

          email: userData.email || '',

          phone: userData.phone || '',

          profilePhoto: userData.profilePhoto || null

        });



        if (userData.business) {

          setBusinessInfo({

            businessName: userData.business.name || '',

            address: userData.business.address || '',

            city: userData.business.city || '',

            state: userData.business.state || '',

            zipCode: userData.business.zipCode || '',

            taxId: userData.business.taxId || '',

            website: userData.business.website || ''

          });

        }



        if (userData.subscription) {

          setSubscription(userData.subscription);

          startSubscriptionTimer(userData.subscription);

        } else {

          const endDate = calculateSubscriptionEndDate(new Date(), 1);

          setSubscription({

            plan: 'free',

            planName: 'Free',

            price: 0,

            status: 'active',

            startDate: new Date().toISOString(),

            endDate: endDate.toISOString(),

            validityMonths: 1,

            discount: 0,

            features: []

          });

        }



        if (updateUser) {

          updateUser(userData);

        }

      }

    } catch (error) {

      console.error('Failed to load profile:', error);

      const localUser = JSON.parse(localStorage.getItem('user') || '{}');

      if (localUser.subscription) {

        setSubscription(localUser.subscription);

      }

    } finally {

      setIsLoading(false);

    }

  };



  const startSubscriptionTimer = (sub) => {

    if (!sub || !sub.endDate || sub.status !== 'active') return;



    const updateTimer = () => {

      const remaining = getTimeRemaining(sub.endDate);

      setTimeRemaining(remaining);



      if (remaining.totalMs <= 0) {

        setSubscription(prev => ({

          ...prev,

          status: 'expired'

        }));

      }

    };



    updateTimer();

    const timerId = setInterval(updateTimer, 1000);

    return () => clearInterval(timerId);

  };



  const savePersonalInfo = async () => {

    try {

      setIsSaving(true);

      const response = await api.put('/api/profile/personal', personalInfo);

      if (response.data.success) {

        showNotification('Profile updated successfully!', 'success');



        const updatedUser = { ...user, ...personalInfo };

        localStorage.setItem('user', JSON.stringify(updatedUser));

        if (updateUser) updateUser(updatedUser);

      }

    } catch (error) {

      showNotification('Failed to update profile', 'error');

    } finally {

      setIsSaving(false);

    }

  };



  const saveBusinessInfo = async () => {

    try {

      setIsSaving(true);

      const response = await api.put('/api/profile/business', businessInfo);

      if (response.data.success) {

        showNotification('Business information saved!', 'success');

      }

    } catch (error) {

      showNotification('Failed to save business information', 'error');

    } finally {

      setIsSaving(false);

    }

  };



  const changePassword = async () => {

    if (accountSecurity.newPassword !== accountSecurity.confirmPassword) {

      showNotification('Passwords do not match', 'error');

      return;

    }



    try {

      setIsSaving(true);

      const response = await api.put('/api/profile/password', {

        currentPassword: accountSecurity.currentPassword,

        newPassword: accountSecurity.newPassword

      });



      if (response.data.success) {

        showNotification('Password changed successfully!', 'success');

        setAccountSecurity({

          currentPassword: '',

          newPassword: '',

          confirmPassword: '',

          twoFactorEnabled: accountSecurity.twoFactorEnabled

        });

      }

    } catch (error) {

      showNotification(error.response?.data?.error || 'Failed to change password', 'error');

    } finally {

      setIsSaving(false);

    }

  };



  const handleUpgradePlan = async (planId, validityMonths = 1) => {

    try {

      setIsLoading(true);



      const planMap = {

        'free': { name: 'Free', price: 0, basePrice: 0 },

        'starter': { name: 'Starter', price: 149, basePrice: 149 },

        'pro': { name: 'Pro', price: 349, basePrice: 349 },

        'enterprise': { name: 'Enterprise', price: 999, basePrice: 999 }

      };



      const selectedPlan = planMap[planId];

      if (!selectedPlan) {

        showNotification('Invalid plan selected', 'error');

        return;

      }



      if (planId === 'free') {

        const endDate = calculateSubscriptionEndDate(new Date(), 1);

        const newSubscription = {

          plan: 'free',

          planName: 'Free',

          price: 0,

          status: 'active',

          startDate: new Date().toISOString(),

          endDate: endDate.toISOString(),

          validityMonths: 1,

          discount: 0

        };



        const response = await api.post('/api/subscription/downgrade', { planId: 'free' });



        if (response.data.success) {

          setSubscription(newSubscription);

          showNotification('Downgraded to Free plan', 'success');



          const updatedUser = { ...user, subscription: newSubscription };

          localStorage.setItem('user', JSON.stringify(updatedUser));

          if (updateUser) updateUser(updatedUser);

        }



        setIsLoading(false);

        return;

      }



      const selectedOption = validityOptions.find(opt => opt.months === validityMonths);

      const totalPrice = selectedPlan.basePrice * validityMonths;

      const discountAmount = (totalPrice * selectedOption.discount) / 100;

      const finalPrice = totalPrice - discountAmount;



      if (!window.Razorpay) {

        const script = document.createElement('script');

        script.src = 'https://checkout.razorpay.com/v1/checkout.js';

        script.onload = () => initiatePayment(planId, selectedPlan, validityMonths, finalPrice, selectedOption.discount);

        document.body.appendChild(script);

      } else {

        initiatePayment(planId, selectedPlan, validityMonths, finalPrice, selectedOption.discount);

      }



    } catch (error) {

      console.error('Upgrade failed:', error);

      showNotification('Failed to process payment', 'error');

      setIsLoading(false);

    }

  };



  const initiatePayment = async (planId, plan, validityMonths, price, discount) => {

    try {

      const orderResponse = await api.post('/payments/razorpay/create', {

        amount: Math.round(price * 100),

        currency: 'INR',

        planId: planId,

        planName: plan.name,

        validityMonths: validityMonths,

        discount: discount,

        customerEmail: user?.email,

        customerName: user?.name

      });



      if (!orderResponse.data.success) {

        throw new Error('Failed to create order');

      }



      const orderData = orderResponse.data.data;



      const options = {

        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_ROG7kfTcj6YdM3',

        amount: orderData.amount,

        currency: orderData.currency,

        name: 'Revonex',

        description: `${plan.name} Plan - ${validityMonths} Month${validityMonths > 1 ? 's' : ''}`,

        order_id: orderData.id,

        handler: async (response) => {

          try {

            const verifyResponse = await api.post('/payments/razorpay/verify', {

              razorpay_payment_id: response.razorpay_payment_id,

              razorpay_order_id: response.razorpay_order_id,

              razorpay_signature: response.razorpay_signature,

              planId: planId,

              planName: plan.name,

              validityMonths: validityMonths,

              discount: discount,

              price: price

            });



            if (verifyResponse.data.success) {

              const upgradeResponse = await api.post('/api/subscription/upgrade', {

                planId: planId,

                planName: plan.name,

                price: price,

                validityMonths: validityMonths,

                discount: discount,

                billingCycle: validityMonths >= 12 ? 'yearly' : 'monthly',

                razorpayPaymentId: response.razorpay_payment_id,

                razorpayOrderId: response.razorpay_order_id,

                transactionId: `SUB_${Date.now()}`

              });



              if (upgradeResponse.data.success) {

                const newSubscription = upgradeResponse.data.subscription;

                setSubscription(newSubscription);



                const updatedUser = { ...user, subscription: newSubscription };

                localStorage.setItem('user', JSON.stringify(updatedUser));

                if (updateUser) updateUser(updatedUser);



                showNotification(`Successfully upgraded to ${plan.name} plan!`, 'success');

                setActiveSection('subscription');

              }

            }

          } catch (error) {

            showNotification('Payment verification failed', 'error');

          } finally {

            setIsLoading(false);

          }

        },

        prefill: {

          name: user?.name || '',

          email: user?.email || '',

          contact: user?.phone || ''

        },

        theme: { color: '#3B82F6' },

        modal: { ondismiss: () => setIsLoading(false) }

      };



      const razorpay = new window.Razorpay(options);

      razorpay.open();



    } catch (error) {

      showNotification('Payment initialization failed', 'error');

      setIsLoading(false);

    }

  };



  const handleCancelSubscription = async () => {

    // Hard confirmation - double check

    const firstConfirm = window.confirm(

      '⚠️ WARNING: You are about to cancel your subscription.\n\nThis action CANNOT be undone!\n\nYou will lose access to all premium features immediately.\n\nAre you absolutely sure you want to proceed?'

    );



    if (!firstConfirm) return;



    // Second confirmation for extra safety

    const secondConfirm = window.confirm(

      'Final Confirmation: This is your last chance.\n\nCancelling will:\n- End your premium access immediately\n- Remove all premium features\n- Cannot be reversed\n\nClick OK ONLY if you are 100% certain.'

    );



    if (!secondConfirm) return;



    try {

      setIsLoading(true);

      const response = await api.post('/api/subscription/cancel');



      if (response.data.success) {

        const cancelledSub = {

          ...subscription,

          status: 'cancelled',

          cancelledAt: new Date().toISOString()

        };



        setSubscription(cancelledSub);



        const updatedUser = { ...user, subscription: cancelledSub };

        localStorage.setItem('user', JSON.stringify(updatedUser));

        if (updateUser) updateUser(updatedUser);



        showNotification('Subscription cancelled successfully!', 'success');

      }

    } catch (error) {

      showNotification('Failed to cancel subscription', 'error');

    } finally {

      setIsLoading(false);

    }

  };



  const handleDeleteAccount = async () => {

    try {

      setIsLoading(true);

      const response = await api.delete('/api/profile');



      if (response.data.success) {

        showNotification('Account deleted successfully!', 'success');

        setTimeout(() => {

          logout();

          navigate('/');

        }, 2000);

      }

    } catch (error) {

      showNotification('Failed to delete account', 'error');

      setIsLoading(false);

    }

  };



  const handleRefreshData = async () => {

    await loadInitialData();

  };



  useEffect(() => {

    loadInitialData();

  }, []);



  useEffect(() => {

    if (subscription && subscription.status === 'active') {

      const cleanup = startSubscriptionTimer(subscription);

      return cleanup;

    }

  }, [subscription]);



  const navItems = [

    { id: 'personal', label: 'Personal Info', icon: <FiUser /> },

    { id: 'subscription', label: 'Subscription', icon: <FiCreditCard /> },

  ];



  if (isLoading && !subscription) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">

        <div className="text-center">

          <motion.div

            animate={{ rotate: 360 }}

            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}

            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"

          />

          <p className="text-gray-400">Loading profile...</p>

        </div>

      </div>

    );

  }



  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">

      <AnimatePresence>

        {notification && (

          <NotificationPopup

            message={notification.message}

            type={notification.type}

            onClose={() => setNotification(null)}

          />

        )}

      </AnimatePresence>



      <DashboardNavbar

        user={user}

        onMenuClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}

        onRefresh={handleRefreshData}

        isLoading={isLoading}

        subscription={subscription}

      />



      <div className="container mx-auto px-4 py-6">

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          className="mb-8"

        >

          <h1 className="text-4xl font-bold text-white mb-2">

            Profile Management

          </h1>

          <p className="text-gray-400">

            Manage your account settings and subscription

          </p>

        </motion.div>



        <div className="flex flex-col lg:flex-row gap-8">

          {/* Sidebar Navigation */}

          <motion.div

            initial={{ opacity: 0, x: -20 }}

            animate={{ opacity: 1, x: 0 }}

            transition={{ delay: 0.1 }}

            className={`lg:w-80 ${isMobileMenuOpen ? 'block' : 'hidden'} lg:block`}

          >

            <div className="bg-gray-800 rounded-2xl shadow-xl p-6 sticky top-8 h-fit">

              <h2 className="text-xl font-semibold mb-6 text-white">Profile Settings</h2>

              <nav className="space-y-2">

                {navItems.map((item) => (

                  <motion.button

                    key={item.id}

                    whileHover={{ x: 10 }}

                    whileTap={{ scale: 0.95 }}

                    className={`w-full text-left px-5 py-4 rounded-xl transition-all duration-300 flex items-center gap-3 group ${activeSection === item.id

                      ? item.danger

                        ? 'bg-red-900/20 text-red-400 font-semibold ring-2 ring-red-800'

                        : 'bg-gradient-to-r from-blue-900/20 to-blue-800/20 text-blue-400 font-semibold ring-2 ring-blue-800'

                      : 'text-gray-400 hover:bg-gray-700'

                      }`}

                    onClick={() => setActiveSection(item.id)}

                  >

                    <span className={`text-xl transition-transform duration-300 ${activeSection === item.id ? 'scale-110' : 'group-hover:scale-110'

                      }`}>

                      {item.icon}

                    </span>

                    <span className="flex-1 text-base">{item.label}</span>

                    {item.danger && (

                      <span className="ml-auto text-xs px-2 py-1 bg-red-900 text-red-400 rounded-full">

                        ⚠️

                      </span>

                    )}

                  </motion.button>

                ))}

              </nav>

            </div>

          </motion.div>



          {/* Main Content */}

          <div className="flex-1 lg:flex-[3] space-y-8">

            {/* Personal Info Section */}

            {activeSection === 'personal' && (

              <Section title="Personal Information" icon={<FiUser />}>

                <ProfileImageUploader

                  currentImage={personalInfo.profilePhoto}

                  onImageChange={(image) => setPersonalInfo({ ...personalInfo, profilePhoto: image })}

                  name={personalInfo.name}

                />



                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Full Name

                    </label>

                    <input

                      type="text"

                      readOnly

                      value={personalInfo.name}

                      onChange={(e) => setPersonalInfo({ ...personalInfo, name: e.target.value })}

                      className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-white placeholder-gray-500"

                      placeholder="Enter your full name"

                    />

                    <p className="text-xs text-gray-500 mt-1">Name cannot be changed</p>

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Email Address

                    </label>

                    <input

                      type="email"

                      value={personalInfo.email}

                      readOnly

                      className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg cursor-not-allowed text-gray-400"

                    />

                    <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>

                  </div>

                </div>



                <motion.button

                  onClick={savePersonalInfo}

                  disabled={isSaving}

                  whileHover={{ scale: 1.05 }}

                  whileTap={{ scale: 0.95 }}

                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg flex items-center gap-2"

                >

                  {isSaving ? <FiLoader className="animate-spin" /> : <FiSave />}

                  {isSaving ? 'Saving...' : 'Save Changes'}

                </motion.button>

              </Section>

            )}



            {/* Account Security Section */}



            {/* Subscription Section */}

            {activeSection === 'subscription' && (

              <Section title="Subscription" icon={<FiCreditCard />}>

                {subscription && (

                  <SubscriptionStatus

                    subscription={subscription}

                    timeRemaining={timeRemaining}

                  />

                )}



                {subscription?.status === 'active' && subscription?.plan !== 'free' && (

                  <div className="mt-8 p-6 bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl border border-gray-700">

                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">

                      <div>

                        <h4 className="text-xl font-semibold text-white mb-2">Manage Subscription</h4>

                        <p className="text-gray-400">

                          Your subscription will remain active until {new Date(subscription.endDate).toLocaleDateString()}

                        </p>

                      </div>

                      <div className="flex gap-3">

                        <motion.button

                          onClick={handleCancelSubscription}

                          whileHover={{ scale: 1.05 }}

                          whileTap={{ scale: 0.95 }}

                          className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all duration-300 shadow-lg flex items-center gap-2"

                        >

                          <FiXCircle /> Cancel

                        </motion.button>

                        <motion.button

                          onClick={() => navigate('/plans')}

                          whileHover={{ scale: 1.05 }}

                          whileTap={{ scale: 0.95 }}

                          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg flex items-center gap-2"

                        >

                          <FiPackage /> Change Plan

                        </motion.button>

                      </div>

                    </div>

                  </div>

                )}



                {subscription?.plan === 'free' && (

                  <div className="mt-8">

                    <div className="p-6 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-2xl border border-gray-700">

                      <div className="flex flex-col md:flex-row justify-between items-center gap-6">

                        <div>

                          <h4 className="text-xl font-semibold text-white mb-2">Ready to Upgrade?</h4>

                          <p className="text-gray-400">

                            Unlock premium features and increase your store limits

                          </p>

                        </div>

                        <motion.button

                          onClick={() => navigate('/plans')}

                          whileHover={{ scale: 1.05 }}

                          whileTap={{ scale: 0.95 }}

                          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg flex items-center gap-3 text-lg"

                        >

                          <FiZap /> View Available Plans

                        </motion.button>

                      </div>

                    </div>

                  </div>

                )}

              </Section>

            )}

          </div>

        </div>

      </div>

    </div>

  );

};



export default ProfileManagement;
