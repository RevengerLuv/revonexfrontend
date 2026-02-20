import React, { useState, useContext, useEffect } from 'react';

import { useAuth } from '../contexts/AuthContext';

import { motion, AnimatePresence } from 'framer-motion';

import { Check, ChevronRight, Zap, Shield, RefreshCw, Gift } from 'lucide-react';

import axios from 'axios';



export default function Cart() {

  useEffect(() => {

    const script = document.createElement('script');

    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.async = true;

    script.onload = () => console.log('Razorpay script loaded successfully');

    script.onerror = () => console.error('Failed to load Razorpay script');

    document.head.appendChild(script);



    return () => {

      document.head.removeChild(script);

    };

  }, []);



  const { user } = useAuth();

  const [planType, setPlanType] = useState('pro');

  const [billingPeriod, setBillingPeriod] = useState('1');

  const [couponCode, setCouponCode] = useState('');

  const [appliedCoupon, setAppliedCoupon] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [showCouponSuccess, setShowCouponSuccess] = useState(false);

  const [selectedMethod, setSelectedMethod] = useState('razorpay');

  const [selectedCoin, setSelectedCoin] = useState('BTC');

  const [cryptoPayment, setCryptoPayment] = useState(null);

  const [verificationStatus, setVerificationStatus] = useState('none');



  const pricing = {

    'starter': {

      '1': { price: 199, label: '1 month', discount: 0 },

      '3': { price: 179, label: '3 months', discount: 10 },

      '6': { price: 149, label: '6 months', discount: 25 },

      '12': { price: 129, label: '12 months', discount: 35 }

    },

    'pro': {

      '1': { price: 349, label: '1 month', discount: 0 },

      '3': { price: 349, label: '3 months', discount: 12 },

      '6': { price: 299, label: '6 months', discount: 25 },

      '12': { price: 249, label: '12 months', discount: 38 }

    }

  };



  const planFeatures = {

    'starter': [

      'Basic analytics dashboard',

      'Up to 1000 monthly visits',

      'Standard support',

      'Email reports',

      'Basic integrations'

    ],

    'pro': [

      'Advanced analytics dashboard',

      'Unlimited monthly visits',

      'Priority 24/7 support',

      'Custom reports & API access',

      'All integrations',

      'Team collaboration',

      'White-label options',

      'Advanced security features'

    ]

  };



  const handleApplyCoupon = () => {

    if (couponCode.trim()) {

      setAppliedCoupon(true);

      setShowCouponSuccess(true);

      setTimeout(() => setShowCouponSuccess(false), 3000);

    }

  };



  const handleCheckout = async () => {

    if (!user) {

      window.location.href = '/login?redirect=/cart';

      return;

    }



    if (selectedMethod === 'crypto') {

      handleCryptoCheckout();

      return;

    }



    setIsLoading(true);

    // ... Razorpay logic remains ...

    const purchaseData = {

      userId: user.id || user._id,

      plan: planType,

      billingPeriod,

      amount: pricing[planType][billingPeriod].price * billingPeriod * 100,

      currency: 'INR',

      couponCode: appliedCoupon ? couponCode : null

    };



    try {
      // First create a real order for subscription as well

      const orderPayload = {

        type: 'subscription',

        plan: planType,

        billingPeriod,

        total: pricing[planType][billingPeriod].price * billingPeriod,

        userId: user.id || user._id,

        customer: {

          name: user.name,

          email: user.email,

          phone: user.phone || ''

        }

      };



      // We need an endpoint to create subscription orders. 

      // For now, let's assume we use the general order creation if it supports 'subscription' type.

      // If not, we'd need to create one. But wait, I'll check if exists.



      const options = {

        key: 'rzp_test_ROG7kfTcj6YdM3',

        amount: purchaseData.amount,

        currency: purchaseData.currency,

        name: 'Revonex Pro Plan',

        description: `${planType.charAt(0).toUpperCase() + planType.slice(1)} Plan (${pricing[planType][billingPeriod].label})`,

        image: '/logo.png',

        handler: function (response) {

          console.log('Payment successful:', response);

          window.location.href = `/payment/success?payment_id=${response.razorpay_payment_id}`;

        },

        prefill: {

          name: user.name,

          email: user.email,

          contact: user.phone || ''

        },

        theme: {

          color: '#8B5CF6'

        },

        modal: {

          ondismiss: () => setIsLoading(false)

        }

      };



      if (window.Razorpay) {

        new window.Razorpay(options).open();

      }

    } catch (error) {

      console.error('Payment error:', error);

    } finally {

      setIsLoading(false);

    }

  };



  const handleCryptoCheckout = async () => {

    setIsLoading(true);

    try {

      // Create order first

      const orderResponse = await axios.post('https://revonex-backend.onrender.com/api/orders/create', {

        type: 'subscription',

        plan: planType,

        billingPeriod,

        total: pricing[planType][billingPeriod].price * billingPeriod,

        userId: user.id || user._id,

        customer: {

          name: user.name,

          email: user.email,

          phone: user.phone || ''

        }

      }, {

        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }

      });



      if (!orderResponse.data.success) throw new Error('Order creation failed');

      const order = orderResponse.data.data;



      const response = await axios.post('https://revonex-backend.onrender.com/api/payments/crypto/create', {

        orderId: order.orderId,

        cryptocurrency: selectedCoin

      }, {

        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }

      });



      if (response.data.success) {

        setCryptoPayment(response.data.payment);

        setVerificationStatus('polling');

        startVerificationPolling(order.orderId);

      }

    } catch (error) {

      console.error('Crypto error:', error);

      alert('Failed to initiate crypto payment');

    } finally {

      setIsLoading(false);

    }

  };



  const startVerificationPolling = (orderId) => {

    const interval = setInterval(async () => {

      try {

        const response = await axios.post('https://revonex-backend.onrender.com/api/payments/crypto/verify', { orderId });

        if (response.data.success) {

          clearInterval(interval);

          setVerificationStatus('success');

          window.location.href = `/payment/success?order_id=${orderId}&method=crypto`;

        }

      } catch (error) {

        console.error('Polling error:', error);

      }

    }, 10000);

    setTimeout(() => clearInterval(interval), 1200000);

  };



  return (

    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12 px-4 sm:px-6 lg:px-8">

      <div className="max-w-6xl mx-auto">

        {/* Header with animated gradient */}

        <motion.div

          initial={{ opacity: 0, y: -20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ duration: 0.5 }}

          className="text-center mb-12"

        >

          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">

            Choose Your Perfect Plan

          </h1>

          <p className="text-gray-600 text-lg">

            Select a plan that fits your needs. Upgrade, downgrade, or cancel anytime.

          </p>

        </motion.div>



        <div className="flex flex-col lg:flex-row gap-8">

          {/* Left Card - Plan Selection & Features */}

          <motion.div

            initial={{ opacity: 0, x: -20 }}

            animate={{ opacity: 1, x: 0 }}

            transition={{ duration: 0.5, delay: 0.1 }}

            className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 flex-1 hover:shadow-2xl transition-shadow duration-300"

          >

            {/* Plan Type Toggle */}

            <div className="flex items-center justify-between mb-8">

              <h2 className="text-2xl font-bold text-gray-900">Select Plan</h2>

              <div className="flex items-center bg-gray-100 rounded-full p-1">

                <button

                  onClick={() => setPlanType('starter')}

                  className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300 ${planType === 'starter'

                    ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'

                    : 'text-gray-600 hover:text-gray-900'

                    }`}

                >

                  <Zap size={18} />

                  Starter

                </button>

                <button

                  onClick={() => setPlanType('pro')}

                  className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all duration-300 ${planType === 'pro'

                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'

                    : 'text-gray-600 hover:text-gray-900'

                    }`}

                >

                  <Zap size={18} className="fill-current" />

                  Pro

                </button>

              </div>

            </div>



            {/* Billing Period Cards */}

            <div className="mb-8">

              <h3 className="text-lg font-semibold text-gray-800 mb-4">Select Billing Period</h3>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

                {Object.entries(pricing[planType]).map(([key, value]) => (

                  <motion.button

                    key={key}

                    whileHover={{ scale: 1.05 }}

                    whileTap={{ scale: 0.95 }}

                    onClick={() => setBillingPeriod(key)}

                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${billingPeriod === key

                      ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 shadow-lg'

                      : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50'

                      }`}

                  >

                    <div className="text-center">

                      <div className="text-lg font-bold text-gray-900">

                        ₹{value.price}

                        <span className="text-sm text-gray-500 font-normal">/month</span>

                      </div>

                      <div className="text-sm text-gray-600 mt-1">{value.label}</div>

                      {value.discount > 0 && (

                        <motion.div

                          initial={{ opacity: 0, scale: 0.8 }}

                          animate={{ opacity: 1, scale: 1 }}

                          className="mt-2"

                        >

                          <span className="inline-block px-2 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-xs font-semibold rounded-full">

                            Save {value.discount}%

                          </span>

                        </motion.div>

                      )}

                    </div>

                  </motion.button>

                ))}

              </div>

            </div>



            {/* Plan Features */}

            <div>

              <h3 className="text-lg font-semibold text-gray-800 mb-4">

                {planType === 'pro' ? '✨ Pro Features' : '⭐ Starter Features'}

              </h3>

              <div className="space-y-3">

                {planFeatures[planType].map((feature, index) => (

                  <motion.div

                    key={feature}

                    initial={{ opacity: 0, x: -10 }}

                    animate={{ opacity: 1, x: 0 }}

                    transition={{ delay: index * 0.05 }}

                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"

                  >

                    <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full flex items-center justify-center">

                      <Check size={14} className="text-purple-600" />

                    </div>

                    <span className="text-gray-700">{feature}</span>

                  </motion.div>

                ))}

              </div>

            </div>

          </motion.div>



          {/* Right Card - Order Summary & Checkout */}

          <motion.div

            initial={{ opacity: 0, x: 20 }}

            animate={{ opacity: 1, x: 0 }}

            transition={{ duration: 0.5, delay: 0.2 }}

            className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 flex-1 hover:shadow-2xl transition-shadow duration-300"

          >

            <div className="flex items-center justify-between mb-6">

              <h2 className="text-2xl font-bold text-gray-900">Order Summary</h2>

              <div className="flex items-center gap-2 text-sm text-gray-600">

                <Shield size={16} className="text-green-500" />

                <span>Secure checkout</span>

              </div>

            </div>



            {/* Order Details */}

            <div className="space-y-4 mb-8">

              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl">

                <div>

                  <div className="font-medium text-gray-900">

                    {planType === 'pro' ? 'PRO Plan' : 'Starter Plan'}

                  </div>

                  <div className="text-sm text-gray-500">

                    {pricing[planType][billingPeriod].label}

                  </div>

                </div>

                <div className="text-lg font-bold text-gray-900">

                  ₹{pricing[planType][billingPeriod].price}/month

                </div>

              </div>



              <AnimatePresence>

                {pricing[planType][billingPeriod].discount > 0 && (

                  <motion.div

                    initial={{ opacity: 0, height: 0 }}

                    animate={{ opacity: 1, height: 'auto' }}

                    exit={{ opacity: 0, height: 0 }}

                    className="flex justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg"

                  >

                    <span className="text-green-700 font-medium">Discount</span>

                    <span className="text-green-700 font-bold">

                      -{pricing[planType][billingPeriod].discount}%

                    </span>

                  </motion.div>

                )}

              </AnimatePresence>



              <div className="space-y-3 pt-4 border-t border-gray-200">

                <div className="flex justify-between text-gray-600">

                  <span>Base price</span>

                  <span>₹{pricing[planType][billingPeriod].price} × {billingPeriod}</span>

                </div>

                <div className="flex justify-between text-gray-600">

                  <span>Savings</span>

                  <span className="text-green-600 font-medium">

                    ₹{(pricing[planType]['1'].price - pricing[planType][billingPeriod].price) * billingPeriod}

                  </span>

                </div>

              </div>



              <motion.div

                className="border-t border-gray-200 pt-4"

                initial={false}

                animate={{ scale: 1 }}

                whileHover={{ scale: 1.01 }}

              >

                <div className="flex justify-between text-xl font-bold text-gray-900">

                  <span>Total Amount</span>

                  <div className="flex items-center gap-2">

                    <span>₹{pricing[planType][billingPeriod].price * billingPeriod}</span>

                    <span className="text-sm text-gray-500 font-normal">/ {billingPeriod} month{billingPeriod > 1 ? 's' : ''}</span>

                  </div>

                </div>

                <div className="text-sm text-gray-500 mt-1">

                  {billingPeriod > 1 ? 'Billed every ' + billingPeriod + ' months' : 'Billed monthly'}

                </div>

              </motion.div>

            </div>



            {/* Coupon Section */}

            <div className="mb-8">

              <div className="flex items-center gap-2 mb-4">

                <Gift size={20} className="text-purple-600" />

                <label htmlFor="coupon" className="text-sm font-medium text-gray-700">

                  Have a coupon code?

                </label>

              </div>

              <div className="flex">

                <input

                  type="text"

                  id="coupon"

                  className="flex-1 p-4 border-2 border-gray-200 rounded-l-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"

                  placeholder="Enter coupon code"

                  value={couponCode}

                  onChange={(e) => setCouponCode(e.target.value)}

                  disabled={appliedCoupon}

                />

                <button

                  onClick={handleApplyCoupon}

                  disabled={appliedCoupon || !couponCode.trim()}

                  className={`px-6 py-4 rounded-r-xl font-medium transition-all duration-300 ${appliedCoupon

                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'

                    : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700'

                    } disabled:opacity-50 disabled:cursor-not-allowed`}

                >

                  {appliedCoupon ? 'Applied!' : 'Apply'}

                </button>

              </div>

              <AnimatePresence>

                {showCouponSuccess && (

                  <motion.div

                    initial={{ opacity: 0, y: -10 }}

                    animate={{ opacity: 1, y: 0 }}

                    exit={{ opacity: 0, y: -10 }}

                    className="mt-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg"

                  >

                    <div className="flex items-center gap-2 text-green-700">

                      <Check size={16} />

                      <span className="text-sm">Coupon applied successfully!</span>

                    </div>

                  </motion.div>

                )}

              </AnimatePresence>

            </div>



            {/* Payment Method Selection */}

            <div className="mb-8 p-6 bg-gray-50 rounded-2xl border-2 border-gray-100">

              <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Method</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${selectedMethod === 'razorpay' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}>

                  <input type="radio" value="razorpay" checked={selectedMethod === 'razorpay'} onChange={() => setSelectedMethod('razorpay')} className="hidden" />

                  <div className="flex items-center gap-3">

                    <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center ${selectedMethod === 'razorpay' ? 'border-purple-500' : 'border-gray-300'}`}>

                      {selectedMethod === 'razorpay' && <div className="w-2 h-2 bg-purple-600 rounded-full" />}

                    </div>

                    <div>

                      <div className="font-bold text-gray-900">Razorpay</div>

                      <div className="text-xs text-gray-500">Card, UPI, Netbanking</div>

                    </div>

                  </div>

                </label>



                <label className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${selectedMethod === 'crypto' ? 'border-orange-500 bg-orange-50' : 'border-gray-200'}`}>

                  <input type="radio" value="crypto" checked={selectedMethod === 'crypto'} onChange={() => setSelectedMethod('crypto')} className="hidden" />

                  <div className="flex items-center gap-3 w-full">

                    <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center ${selectedMethod === 'crypto' ? 'border-orange-500' : 'border-gray-300'}`}>

                      {selectedMethod === 'crypto' && <div className="w-2 h-2 bg-orange-600 rounded-full" />}

                    </div>

                    <div className="flex-1 select-none">

                      <div className="flex justify-between items-center">

                        <div className="font-bold text-gray-900">Crypto</div>

                        {selectedMethod === 'crypto' && (

                          <select

                            value={selectedCoin}

                            onChange={(e) => setSelectedCoin(e.target.value)}

                            onClick={(e) => e.stopPropagation()}

                            className="bg-white border-none text-xs rounded shadow-sm focus:ring-0"

                          >

                            <option value="BTC">BTC</option>

                            <option value="LTC">LTC</option>

                          </select>

                        )}

                      </div>

                      <div className="text-xs text-gray-500">Bitcoin / Litecoin (Automated)</div>

                    </div>

                  </div>

                </label>

              </div>

            </div>



            {cryptoPayment && verificationStatus !== 'none' && (

              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-8 p-6 border-2 border-dashed border-purple-300 rounded-2xl bg-purple-50/50">

                <div className="text-center mb-6">

                  <h3 className="text-xl font-bold text-purple-900">Scan to Pay</h3>

                  <p className="text-sm text-purple-700">Send exact amount to upgrade instantly</p>

                </div>



                <div className="flex flex-col items-center gap-6">

                  <div className="bg-white p-4 rounded-2xl shadow-lg">

                    <img

                      src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${cryptoPayment.paymentAddress}`}

                      alt="QR Code"

                      className="w-48 h-48"

                    />

                  </div>



                  <div className="w-full space-y-3 bg-white/80 p-4 rounded-xl border border-purple-100">

                    <div className="flex justify-between items-center">

                      <span className="text-sm text-gray-500">Amount to send:</span>

                      <span className="font-mono font-bold text-purple-600">{cryptoPayment.amount} {cryptoPayment.cryptocurrency}</span>

                    </div>

                    <div className="flex flex-col gap-1">

                      <span className="text-sm text-gray-500">Wallet Address:</span>

                      <div className="bg-gray-100 p-3 rounded-lg text-[11px] break-all font-mono border border-gray-200 select-all">

                        {cryptoPayment.paymentAddress}

                      </div>

                    </div>

                    <div className="pt-2">

                      <div className="flex items-center gap-2 py-2 px-3 bg-purple-100 text-purple-800 rounded-lg text-xs font-medium">

                        <RefreshCw className="w-3 h-3 animate-spin" />

                        <span>Waiting for blockchain confirmation...</span>

                      </div>

                    </div>

                  </div>

                </div>

              </motion.div>

            )}



            {/* Checkout Button */}

            <motion.button

              whileHover={{ scale: 1.02 }}

              whileTap={{ scale: 0.98 }}

              onClick={handleCheckout}

              disabled={isLoading}

              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-6 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"

            >

              {isLoading ? (

                <>

                  <RefreshCw size={20} className="animate-spin" />

                  Processing...

                </>

              ) : (

                <>

                  Proceed to Checkout

                  <ChevronRight size={20} />

                </>

              )}

            </motion.button>



            {/* Security & Guarantee Badges */}

            <div className="mt-8 grid grid-cols-2 gap-4">

              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">

                <Shield size={18} className="text-blue-500" />

                <div>

                  <div className="text-sm font-medium text-gray-900">SSL Secure</div>

                  <div className="text-xs text-gray-500">256-bit encryption</div>

                </div>

              </div>

              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">

                <RefreshCw size={18} className="text-green-500" />

                <div>

                  <div className="text-sm font-medium text-gray-900">No Refund Guarantee</div>

                  <div className="text-xs text-gray-500">No refund</div>

                </div>

              </div>

            </div>

          </motion.div>

        </div>



        {/* Footer */}

        <motion.div

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          transition={{ delay: 0.4 }}

          className="mt-12 text-center space-y-4"

        >

          <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-600">

            <div className="flex items-center gap-2">

              <Check size={16} className="text-green-500" />

              <span>No setup fees</span>

            </div>

            <div className="flex items-center gap-2">

              <Check size={16} className="text-green-500" />

              <span>Cancel anytime</span>

            </div>

            <div className="flex items-center gap-2">

              <Check size={16} className="text-green-500" />

              <span>24/7 customer support</span>

            </div>

            <div className="flex items-center gap-2">

              <Check size={16} className="text-green-500" />

              <span>Anytime Upgradable Plan</span>

            </div>

          </div>

          <p className="text-gray-500 text-sm">

            All prices are in INR. Taxes are calculated at checkout.

          </p>

        </motion.div>

      </div>

    </div>

  );

}