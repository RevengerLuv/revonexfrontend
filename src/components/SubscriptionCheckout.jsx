import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  FiCreditCard, FiCheck, FiArrowLeft, FiShield,
  FiCalendar, FiPackage, FiGlobe, FiServer,
  FiUsers, FiZap, FiLock, FiLoader,
  FiClock, FiPercent, FiTag, FiRefreshCw
} from 'react-icons/fi';

const SubscriptionCheckout = () => {
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [plan, setPlan] = useState(null);
  const [selectedValidity, setSelectedValidity] = useState(1); // Default 1 month
  const [calculatedPrice, setCalculatedPrice] = useState(0);
  const { updateUser } = useAuth();
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedMethod, setSelectedMethod] = useState('razorpay');


  // Validity options with discounts
  const validityOptions = [
    { months: 1, label: '1 Month', discount: 0 },
    { months: 3, label: '3 Months', discount: 10 }, // 10% discount
    { months: 6, label: '6 Months', discount: 20 }, // 20% discount
    { months: 12, label: '12 Months', discount: 30 }, // 30% discount
    { months: 24, label: '24 Months', discount: 40 }, // 40% discount
  ];

  // Plan details mapping
  const planDetails = {
    starter: {
      name: 'Starter',
      basePrice: 149,
      features: [
        'Add Up to 30 products',
        'Run 15 Fully-Managed Stores',
        'Custom Sub-domain',
        'Larger file upload: 30MB',
        'Standard support',
        'Data export & backup',
        'Secure & Optimized Checkout',
        'Manual + automatic delivery',
        'Discount codes & coupons',
        'Basic SEO settings',
        'Basic Analytics',
        'Basic Security',
        'Basic Support',
      ],
      icon: '𓆩⚝𓆪',
      color: 'from-blue-500 to-cyan-500'
    },
    pro: {
      name: 'Pro',
      basePrice: 349,
      features: [
        'Add Upto 30 products',
        'Manage up to 15 stores',
        'Custom domain',
        '0% Transaction Fee',
        '5× VIP Cards',
        'Larger file upload: 60MB',
        'Data export & backup',
        'Drag & drop store builder',
        'Fully automated delivery',
        'Upto 15 Stores',
        'Advanced SEO tools',
        'Custom integrations'
      ],
      icon: '𖤐',
      color: 'from-purple-500 to-pink-500'
    },
    enterprise: {
      name: 'Enterprise',
      basePrice: 799,
      features: [
        'Everything in Pro +',
        'Add Up to 80 Products',
        'Manage up to 50 stores',
        'Custom domain',
        '0% Transaction Fee',
        '15× VIP Cards',
        'Larger file upload: 200MB',
        'Data export & backup',
        'Fully automated delivery',
        'Advanced SEO tools',
        'Priority support',
        'Unlimited Customer Queries',
        'Fully automated delivery',
        'Advanced Analytics Dashboard',
      ],
      icon: '🐦‍🔥',
      color: 'from-gray-600 to-gray-800'
    }
  };

  // Calculate price based on validity
  const calculatePrice = (basePrice, months, discountPercent) => {
    const totalMonthsPrice = basePrice * months;
    const discountAmount = (totalMonthsPrice * discountPercent) / 100;
    const finalPrice = totalMonthsPrice - discountAmount;
    return {
      monthlyPrice: (finalPrice / months).toFixed(2),
      totalPrice: finalPrice.toFixed(2),
      discountAmount: discountAmount.toFixed(2),
      originalPrice: totalMonthsPrice.toFixed(2)
    };
  };

  useEffect(() => {
    // Get plan from URL parameters
    const planId = searchParams.get('plan');
    const billing = searchParams.get('billing') || 'monthly';

    if (!planId || !planDetails[planId]) {
      toast.error('Invalid plan selected');
      navigate('/plans');
      return;
    }

    // Get user data
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');

    if (!token) {
      toast.error('Please login to purchase a subscription');
      navigate('/login');
      return;
    }

    setUser(userData);
    const selectedPlan = planDetails[planId];
    const priceCalc = calculatePrice(selectedPlan.basePrice, 1, 0);

    setPlan({
      ...selectedPlan,
      id: planId,
      billingCycle: billing,
      price: planId === 'enterprise' ? 'Custom' : priceCalc.totalPrice,
      basePrice: selectedPlan.basePrice
    });

    setCalculatedPrice(priceCalc);

    // Store plan data for later use
    localStorage.setItem('selected_plan', JSON.stringify({
      id: planId,
      name: selectedPlan.name,
      price: priceCalc.totalPrice,
      basePrice: selectedPlan.basePrice,
      billingCycle: billing,
      validity: 1,
      timestamp: Date.now()
    }));
  }, [searchParams, navigate]);

  // Handle validity change
  const handleValidityChange = (months) => {
    setSelectedValidity(months);
    const selectedOption = validityOptions.find(opt => opt.months === months);
    const priceCalc = calculatePrice(plan.basePrice, months, selectedOption.discount);
    setCalculatedPrice(priceCalc);

    // Update plan price
    setPlan(prev => ({
      ...prev,
      price: priceCalc.totalPrice
    }));

    // Update stored plan data
    const storedPlan = JSON.parse(localStorage.getItem('selected_plan') || '{}');
    localStorage.setItem('selected_plan', JSON.stringify({
      ...storedPlan,
      price: priceCalc.totalPrice,
      validity: months
    }));
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        console.log('✅ Razorpay script loaded');
        resolve(true);
      };
      script.onerror = () => {
        console.error('❌ Failed to load Razorpay script');
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  const handleRazorpayPayment = async () => {
    setProcessing(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error('Failed to load payment gateway');
        setProcessing(false);
        return;
      }

      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const token = localStorage.getItem('token');

      if (!token) {
        toast.error('Please login to make a payment');
        setProcessing(false);
        navigate('/login');
        return;
      }

      const selectedOption = validityOptions.find(opt => opt.months === selectedValidity);
      const description = `${plan.name} Plan - ${selectedOption.label} (${selectedOption.discount}% off)`;

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID || 'rzp_test_ROG7kfTcj6YdM3',
        amount: Math.round(calculatedPrice.totalPrice * 100), // Convert to paise
        currency: 'INR',
        name: 'Revonex',
        description: description,
        handler: async (paymentResponse) => {
          try {
            console.log('Payment successful:', paymentResponse);

            try {
              const upgradeResponse = await api.post('/api/subscription/upgrade', {
                planId: plan.id,
                planName: plan.name,
                price: calculatedPrice.totalPrice,
                basePrice: plan.basePrice,
                billingCycle: plan.billingCycle,
                validityMonths: selectedValidity,
                discount: selectedOption.discount,
                monthlyPrice: calculatedPrice.monthlyPrice,
                razorpayPaymentId: paymentResponse.razorpay_payment_id,
                razorpayOrderId: paymentResponse.razorpay_order_id
              });

              if (upgradeResponse.data.success) {
                handleSuccessfulUpgrade(upgradeResponse.data.subscription);
                return;
              }
            } catch (apiError) {
              console.log('API upgrade failed, trying fallback:', apiError.message);
              updateSubscriptionLocally(paymentResponse);
            }
          } catch (error) {
            console.error('Payment verification error:', error);
            updateSubscriptionLocally(paymentResponse);
          }
        },
        prefill: {
          name: userData?.name || '',
          email: userData?.email || '',
          contact: userData?.phone || '9999999999'
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: () => {
            toast.error('Payment cancelled');
            setProcessing(false);
          }
        },
        notes: {
          plan: plan.name,
          billing: plan.billingCycle,
          validity: selectedValidity,
          discount: selectedOption.discount,
          userId: userData?._id || 'unknown',
          type: 'subscription'
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();

    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
      setProcessing(false);
    }
  };





  const handleSuccessfulUpgrade = async (subscription) => {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const selectedOption = validityOptions.find(opt => opt.months === selectedValidity);

      const completeSubscription = {
        plan: subscription.plan || plan.id,
        planName: subscription.planName || plan.name,
        price: subscription.price || calculatedPrice.totalPrice,
        basePrice: plan.basePrice,
        status: subscription.status || 'active',
        startDate: subscription.startDate || new Date().toISOString(),
        endDate: subscription.endDate ||
          new Date(Date.now() + selectedValidity * 30 * 24 * 60 * 60 * 1000).toISOString(),
        validityMonths: subscription.validityMonths || selectedValidity,
        discount: subscription.discount || selectedOption.discount,
        monthlyPrice: subscription.monthlyPrice || calculatedPrice.monthlyPrice,
        billingCycle: subscription.billingCycle || plan.billingCycle,
        razorpayPaymentId: subscription.razorpayPaymentId,
        razorpayOrderId: subscription.razorpayOrderId,
        transactionId: subscription.transactionId || `SUB_${Date.now()}`,
        features: subscription.features || plan.features || []
      };

      const updatedUser = {
        ...userData,
        subscription: completeSubscription
      };

      localStorage.setItem('user', JSON.stringify(updatedUser));

      if (updateUser) {
        updateUser(updatedUser);
      }

      try {
        await api.put('/api/profile', {
          subscription: completeSubscription
        });
      } catch (profileError) {
        console.log('Profile update failed:', profileError);
      }

      toast.success(`🎉 Successfully upgraded to ${plan.name} plan for ${selectedOption.label}!`);
      localStorage.removeItem('selected_plan');

      setTimeout(() => {
        navigate('/profile?section=subscription&payment_success=true&plan=' + plan.id + '&timestamp=' + Date.now());
      }, 1500);

    } catch (error) {
      console.error('Upgrade handling error:', error);
      toast.error('Upgrade completed but refresh failed');
    } finally {
      setProcessing(false);
    }
  };

  const updateSubscriptionLocally = (paymentResponse) => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const selectedOption = validityOptions.find(opt => opt.months === selectedValidity);

    const updatedUser = {
      ...userData,
      subscription: {
        plan: plan.id,
        planName: plan.name,
        price: calculatedPrice.totalPrice,
        basePrice: plan.basePrice,
        status: 'active',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + selectedValidity * 30 * 24 * 60 * 60 * 1000).toISOString(),
        validityMonths: selectedValidity,
        durationMonths: selectedValidity,
        discount: selectedOption.discount,
        monthlyPrice: calculatedPrice.monthlyPrice,
        billingCycle: plan.billingCycle,
        razorpayPaymentId: paymentResponse.razorpay_payment_id,
        razorpayOrderId: paymentResponse.razorpay_order_id,
        transactionId: `SUB_${Date.now()}`,
        features: plan.features || []
      }
    };

    localStorage.setItem('user', JSON.stringify(updatedUser));

    if (updateUser) {
      updateUser(updatedUser);
    }

    toast.success(`Payment successful! ${plan.name} plan activated for ${selectedOption.label}.`);
    setTimeout(() => {
      navigate('/profile?section=subscription');
    }, 1500);

    setProcessing(false);
  };

  // Render validity options component
  const ValiditySelector = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <FiClock className="text-blue-500" />
        Select Subscription Duration
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {validityOptions.map((option) => {
          const isSelected = selectedValidity === option.months;
          const priceCalc = calculatePrice(plan.basePrice, option.months, option.discount);

          return (
            <motion.button
              key={option.months}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleValidityChange(option.months)}
              className={`
                relative p-4 rounded-xl border-2 transition-all duration-300
                ${isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-100'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }
              `}
            >
              {/* Discount badge */}
              {option.discount > 0 && (
                <div className={`
                  absolute -top-2 -right-2 px-3 py-1 rounded-full text-xs font-bold
                  ${isSelected ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' : 'bg-green-100 text-green-800'}
                  shadow-sm flex items-center gap-1
                `}>
                  <FiPercent size={10} />
                  {option.discount}% OFF
                </div>
              )}

              <div className="text-center">
                <div className={`text-lg font-bold mb-1 ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>
                  {option.label}
                </div>

                <div className="space-y-1">
                  {/* Monthly Price */}
                  <div className="text-sm font-medium text-gray-700">
                    ₹{priceCalc.monthlyPrice}/mo
                  </div>

                  {/* Total Price */}
                  <div className={`
                    text-xs ${isSelected ? 'text-blue-600 font-semibold' : 'text-gray-600'}
                  `}>
                    Total: ₹{priceCalc.totalPrice}
                  </div>

                  {/* Original Price with strikethrough */}
                  {option.discount > 0 && (
                    <div className="text-xs text-gray-500 line-through">
                      ₹{priceCalc.originalPrice}
                    </div>
                  )}
                </div>

                {/* Savings indicator */}
                {option.discount > 0 && (
                  <div className="mt-2 text-xs font-medium text-green-600 flex items-center justify-center gap-1">
                    <FiTag size={10} />
                    Save ₹{priceCalc.discountAmount}
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Savings Summary */}
      {selectedValidity > 1 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <FiPercent className="text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-green-800">Great Choice!</h4>
                <p className="text-sm text-green-600">
                  You're saving {validityOptions.find(opt => opt.months === selectedValidity)?.discount}% with this duration
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-700">
                ₹{calculatedPrice.discountAmount}
              </div>
              <div className="text-sm text-green-600">Total Savings</div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  if (!plan) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  const selectedOption = validityOptions.find(opt => opt.months === selectedValidity);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <button
            onClick={handleGoBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
          >
            <FiArrowLeft /> Back to Plans
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Subscription Checkout</h1>
          <p className="text-gray-600">Complete your subscription purchase</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Plan Details */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-xl p-8"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${plan.color} flex items-center justify-center text-3xl`}>
                  {plan.icon}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{plan.name} Plan</h2>
                  <p className="text-gray-600">
                    Billed {plan.billingCycle === 'yearly' ? 'yearly' : 'monthly'} •
                    <span className="ml-2 text-blue-600 font-medium">
                      Base Price: ₹{plan.basePrice}/month
                    </span>
                  </p>
                </div>
              </div>

              {/* Validity Selector */}
              {plan.id !== 'enterprise' && <ValiditySelector />}

              {/* Features */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Plan Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <FiCheck className="text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Billing Information */}
              <div className="border-t pt-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Subscription Details</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <FiCalendar className="text-gray-400" />
                      <span className="text-gray-700">Duration</span>
                    </div>
                    <span className="font-semibold">{selectedOption.label}</span>
                  </div>
                  {plan.id !== 'enterprise' && (
                    <>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <FiTag className="text-gray-400" />
                          <span className="text-gray-700">Monthly Rate</span>
                        </div>
                        <div className="text-right">
                          <span className="font-semibold">₹{calculatedPrice.monthlyPrice}</span>
                          <span className="text-gray-600 block text-sm">per month effective</span>
                        </div>
                      </div>
                      {selectedOption.discount > 0 && (
                        <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <FiPercent className="text-green-500" />
                            <span className="text-green-700">Discount Applied</span>
                          </div>
                          <span className="font-bold text-green-700">{selectedOption.discount}% OFF</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </motion.div>

            {/* User Information */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-xl p-8"
            >
              <h3 className="text-xl font-semibold text-gray-800 mb-6">Account Information</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{user?.name || 'User'}</p>
                    <p className="text-gray-600">{user?.email || 'No email provided'}</p>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  Your subscription will be active for {selectedOption.label}. You can manage it anytime in your profile.
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Payment */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Order Summary */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">Order Summary</h3>

              <div className="space-y-4 mb-6">
                <div className="space-y-3 pb-4 border-b">
                  {/* Plan and Duration */}
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-gray-800">{plan.name} Subscription</p>
                      <p className="text-sm text-gray-600">{selectedOption.label}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-800">₹{calculatedPrice.totalPrice}</p>
                    </div>
                  </div>

                  {/* Monthly breakdown */}
                  <div className="text-sm text-gray-600 pl-4 border-l-2 border-blue-200">
                    <div className="flex justify-between">
                      <span>Base price ({selectedValidity} months × ₹{plan.basePrice})</span>
                      <span>₹{calculatedPrice.originalPrice}</span>
                    </div>
                    {selectedOption.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount ({selectedOption.discount}%)</span>
                        <span>-₹{calculatedPrice.discountAmount}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Savings Highlight */}
                {selectedOption.discount > 0 && (
                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <FiZap className="text-green-600" />
                      <span className="font-semibold text-green-700">You're Saving {selectedOption.discount}%!</span>
                    </div>
                    <p className="text-sm text-green-600">
                      Effective monthly rate: ₹{calculatedPrice.monthlyPrice}/mo
                      <span className="ml-2 line-through text-green-500">₹{plan.basePrice}/mo</span>
                    </p>
                  </div>
                )}
              </div>

              {/* Price Summary */}
              <div className="space-y-3 border-t pt-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{calculatedPrice.originalPrice}</span>
                </div>
                {selectedOption.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{calculatedPrice.discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold border-t pt-3">
                  <span>Total Amount</span>
                  <span className="text-blue-600">
                    ₹{calculatedPrice.totalPrice}
                  </span>
                </div>
                <div className="text-sm text-gray-500 text-center pt-2">
                  One-time payment for {selectedOption.label}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-6">Payment Method</h3>

              <div className="mb-6">
                <div className="grid grid-cols-1 gap-4">
                  <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${selectedMethod === 'razorpay' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}>
                    <input type="radio" value="razorpay" checked={selectedMethod === 'razorpay'} onChange={() => setSelectedMethod('razorpay')} className="hidden" />
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center ${selectedMethod === 'razorpay' ? 'border-purple-500' : 'border-gray-300'}`}>
                        {selectedMethod === 'razorpay' && <div className="w-2 h-2 bg-purple-600 rounded-full" />}
                      </div>
                      <FiCreditCard className="text-blue-600 text-xl" />
                      <div>
                        <p className="font-semibold text-gray-800">Credit/Debit Card & UPI</p>
                        <p className="text-sm text-gray-600">Secure payment via Razorpay</p>
                      </div>
                    </div>
                  </label>


                </div>

                <div className="space-y-3 mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Provider</span>
                    <span className="font-medium">Razorpay</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Security</span>
                    <span className="font-medium flex items-center gap-1">
                      <FiShield className="text-green-500" /> PCI-DSS Compliant
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleRazorpayPayment}
                disabled={processing || !user}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg hover:shadow-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Pay ₹{(parseFloat(calculatedPrice.totalPrice)).toFixed(2)}
              </button>



              <p className="text-center text-sm text-gray-500 mt-4">
                By proceeding, you agree to our Terms of Service
              </p>
            </div>

            {/* Security Badges */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-4 text-center shadow-sm border">
                <div className="text-2xl mb-2">🔒</div>
                <p className="text-sm font-medium">SSL Secure</p>
              </div>
              <div className="bg-white rounded-xl p-4 text-center shadow-sm border">
                <div className="text-2xl mb-2">💳</div>
                <p className="text-sm font-medium">PCI DSS</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Additional Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center gap-3 mb-3">
              <FiShield className="text-green-500" />
              <h4 className="font-semibold text-gray-800">Flexible Duration</h4>
            </div>
            <p className="text-sm text-gray-600">
              Choose from 1 to 24 months. Longer durations get bigger discounts!
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center gap-3 mb-3">
              <FiCalendar className="text-blue-500" />
              <h4 className="font-semibold text-gray-800">Auto-Renewal</h4>
            </div>
            <p className="text-sm text-gray-600">
              Get notified before renewal. Cancel or change plan anytime.
            </p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border">
            <div className="flex items-center gap-3 mb-3">
              <FiUsers className="text-purple-500" />
              <h4 className="font-semibold text-gray-800">24/7 Support</h4>
            </div>
            <p className="text-sm text-gray-600">
              Premium support included for your entire subscription period.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const handleGoBack = () => {
  // Implement navigation logic here
  window.history.back();
};

export default SubscriptionCheckout;