import React, { useState, useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import { useLocation, useNavigate } from 'react-router-dom';

import {

  FiCheck, FiZap, FiShield, FiClock, FiHelpCircle, FiServer,

  FiDatabase, FiCpu, FiGlobe, FiUsers, FiBarChart2, FiMail,

  FiLock, FiChevronDown, FiChevronUp, FiStar, FiTrendingUp,

  FiCreditCard, FiGlobe as FiGlobeIcon, FiArrowRight,

  FiShoppingCart, FiPackage, FiAward, FiTarget, FiTool

} from 'react-icons/fi';



const Plans = () => {

  const location = useLocation();
  const navigate = useNavigate();

  const [selectedPlan, setSelectedPlan] = useState('pro');

  const [showComparison, setShowComparison] = useState(false);

  const [hoveredPlan, setHoveredPlan] = useState(null);

  const [billingCycle, setBillingCycle] = useState('monthly');



  // Scroll to top on route change

  useEffect(() => {

    window.scrollTo(0, 0);

  }, [location.pathname]);



  // Pricing data with yearly calculations

  const plans = [

    {

      id: 'free',

      title: 'Free',

      subtitle: 'Perfect for getting started',

      price: '₹0',

      monthlyPrice: 0,

      yearlyPrice: 0,

      period: '/month',

      yearlyPeriod: '/year',

      cta: 'Get Started Free',

      ctaStyle: 'outline',

      icon: '🌱',

      features: [

        { text: 'Forever', icon: <FiClock />, included: true },

        { text: 'Up to 18 products', icon: <FiDatabase />, included: true },

        { text: 'Manage up to 5 stores', icon: <FiUsers />, included: true },

        { text: 'Community support', icon: <FiServer />, included: true },

        { text: 'Larger file upload: 15B', icon: <FiDatabase />, included: true },

        { text: '0% Transaction Fee', icon: <FiCreditCard />, included: true },

        { text: 'Decent Store Performance', icon: <FiBarChart2 />, included: true },

        { text: 'Smart Order Management', icon: <FiGlobeIcon />, included: true },

        { text: 'Manual order delivery', icon: <FiMail />, included: true },

        { text: 'Limited customization', icon: <FiCpu />, included: true },

        { text: 'Basic protection', icon: <FiShield />, included: true },

      ],

      gradient: 'from-gray-100 to-gray-50',

      badge: null,

      savings: null

    },

    {

      id: 'starter',

      title: 'Starter',

      subtitle: 'For growing businesses',

      price: '₹149',

      monthlyPrice: 149,

      yearlyPrice: 149 * 12 * 0.75, // 25% discount

      period: '/month',

      yearlyPeriod: '/year',

      cta: 'Buy Starter',

      ctaStyle: 'gradient',

      icon: '𓆩⚝𓆪',

      features: [

        { text: 'Billed monthly', icon: <FiClock />, included: true },

        { text: 'Up to 30 products', icon: <FiDatabase />, included: true },

        { text: 'Run 15 Fully-Managed Stores', icon: <FiBarChart2 />, included: true },

        { text: 'Larger file upload: 30MB', icon: <FiDatabase />, included: true },

        { text: '0% Transaction Fee', icon: <FiCreditCard />, included: true },

        { text: 'Standard support', icon: <FiMail />, included: true },

        { text: 'Custom Sub-domain', icon: <FiServer />, included: true },

        { text: 'Standard themes', icon: <FiGlobeIcon />, included: true },

        { text: 'Expert Analytics Dashboard', icon: <FiDatabase />, included: true },

        { text: 'Secure & Optimized Checkout', icon: <FiGlobe />, included: true },

        { text: 'Manual + semi-automatic delivery', icon: <FiMail />, included: true },

        { text: 'Discount codes & coupons', icon: <FiCreditCard />, included: true },

        { text: 'Basic SEO settings', icon: <FiTrendingUp />, included: true },

      ],

      gradient: 'from-blue-50 to-cyan-50',

      badge: 'RECOMMENDED',

      savings: 'Save 25% annually'

    },

    {

      id: 'pro',

      title: 'Pro',

      subtitle: 'Scale your business',

      price: '₹349',

      monthlyPrice: 349,

      yearlyPrice: 349 * 12 * 0.75, // 25% discount

      period: '/month',

      yearlyPeriod: '/year',

      cta: 'Buy Pro',

      ctaStyle: 'gradient',

      icon: '𖤐',

      features: [

        { text: 'Billed monthly', icon: <FiClock />, included: true },

        { text: 'Unlock 50 Premium Products', icon: <FiDatabase />, included: true },

        { text: 'Manage up to 30 stores', icon: <FiBarChart2 />, included: true },

        { text: 'Larger file upload: 60MB', icon: <FiDatabase />, included: true },

        { text: 'Custom Domain', icon: <FiHelpCircle />, included: true },

        { text: 'Advanced Analytics Dashboard', icon: <FiServer />, included: true },

        { text: '0% Transaction Fee', icon: <FiGlobeIcon />, included: true },

        { text: '5× VIP Cards', icon: <FiCpu />, included: true },

        { text: 'Priority support (24/7)', icon: <FiMail />, included: true },

        { text: 'Custom Domain integrations', icon: <FiCpu />, included: true },

      ],

      gradient: 'from-purple-50 to-pink-50',

      badge: 'MOST POPULAR',

      savings: 'Save 25% annually',

      popular: true

    },

    {

      id: 'enterprise',

      title: 'Enterprise',

      subtitle: 'Advanced features for teams',

      price: '₹799',

      monthlyPrice: 799,

      yearlyPrice: 799 * 12 * 0.70, // 30% discount

      period: '/month',

      yearlyPeriod: '/year',

      cta: 'Buy Enterprise', // Changed from 'Contact Sales'

      ctaStyle: 'gradient', // Changed from 'outline'

      icon: '🐦‍🔥',

      features: [

        { text: 'Billed monthly', icon: <FiClock />, included: true },

        { text: 'Unlock 80 Premium Products', icon: <FiDatabase />, included: true },

        { text: 'Enterprise analytics dashboard', icon: <FiBarChart2 />, included: true },

        { text: 'Manage up to 50 stores', icon: <FiUsers />, included: true },

        { text: 'Larger file upload: 200MB', icon: <FiDatabase />, included: true },

        { text: 'Custom Domain', icon: <FiServer />, included: true },

        { text: '0% Transaction Fee', icon: <FiGlobeIcon />, included: true },

        { text: 'Dedicated Priority Support', icon: <FiCpu />, included: true },

        { text: 'Super Fast & High Performance Store', icon: <FiUsers />, included: true },

        { text: 'Top Notch SEO', icon: <FiTool />, included: true },

        { text: 'Custom Integrations', icon: <FiShield />, included: true },

      ],

      gradient: 'from-amber-50 to-orange-50',

      badge: 'PREMIUM',

      savings: 'Save 30% annually',

      popular: false

    },

    {

      id: 'custom',

      title: 'Custom',

      subtitle: 'For large scale businesses',

      price: 'Custom',

      monthlyPrice: null,

      yearlyPrice: null,

      period: 'pricing',

      yearlyPeriod: 'pricing',

      cta: 'Contact Sales',

      ctaStyle: 'outline',

      icon: '👑',

      features: [

        { text: 'Everything in Enterprise +', icon: <FiCheck />, included: true },

        { text: 'Unlimited storage & bandwidth', icon: <FiServer />, included: true },

        { text: 'Full white-label solution', icon: <FiGlobeIcon />, included: true },

        { text: 'Multiple dedicated account managers', icon: <FiUsers />, included: true },

        { text: 'Custom SLA agreements', icon: <FiShield />, included: true },

        { text: 'Enterprise-grade security', icon: <FiLock />, included: true },

        { text: 'On-premise deployment', icon: <FiDatabase />, included: true },

        { text: 'Custom development', icon: <FiCpu />, included: true },

      ],

      gradient: 'from-gray-50 to-gray-100',

      badge: 'ENTERPRISE',

      savings: 'Volume discounts available'

    }

  ];



  const trustIndicators = [

    {

      icon: <FiClock />,

      text: 'Cancel anytime',

      description: 'No lock-in contracts'

    },

    {

      icon: <FiHelpCircle />,

      text: 'Quality support',

      description: 'Always here to help'

    },

    {

      icon: <FiServer />,

      text: '99.9% uptime',

      description: 'Enterprise reliability'

    }

  ];

  const handlePlanSelect = (planId) => {
    if (planId === 'free') {
      navigate('/dashboard');
    } else if (planId === 'custom') { // Changed from 'enterprise' to 'custom'
      navigate('/contact');
    } else {
      // Get plan details
      const plan = plans.find(p => p.id === planId);
      const price = billingCycle === 'yearly' ? Math.round(plan.yearlyPrice) : plan.monthlyPrice;

      // Check if user is logged in
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');

      if (token) {
        // User is logged in, redirect to subscription checkout
        navigate(`/subscription-checkout?plan=${planId}&billing=${billingCycle}&price=${price}`);
      } else {
        // User not logged in, redirect to LOGIN with plan info as explicitly requested
        navigate(`/login?plan=${planId}&billing=${billingCycle}&price=${price}`);
      }
    }
  };



  const getDisplayPrice = (plan) => {

    if (plan.id === 'custom') return 'Custom';



    if (billingCycle === 'yearly') {

      return `₹${Math.round(plan.yearlyPrice)}`;

    }

    return `₹${plan.monthlyPrice}`;

  };



  const getDisplayPeriod = (plan) => {

    if (plan.id === 'custom') return 'pricing';



    if (billingCycle === 'yearly') {

      return '/year';

    }

    return '/month';

  };



  return (

    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">

      {/* Hero Section */}

      <motion.div

        initial={{ opacity: 0, y: -20 }}

        animate={{ opacity: 1, y: 0 }}

        transition={{ duration: 0.6 }}

        className="relative overflow-hidden"

      >

        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/5 to-pink-600/5" />



        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center">

          <motion.span

            initial={{ opacity: 0, scale: 0.9 }}

            animate={{ opacity: 1, scale: 1 }}

            transition={{ delay: 0.2 }}

            className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 text-sm font-medium mb-6"

          >

            <FiStar className="mr-2" />

            No credit card required for free plan

          </motion.span>



          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">

            Pricing Plans That <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Scale With You</span>

          </h1>



          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10">

            Start free, upgrade when you're ready. All plans include our core features.

          </p>



          {/* Billing Toggle - Fixed */}

          <motion.div

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            transition={{ delay: 0.4 }}

            className="mb-8"

          >

            <div className="inline-flex items-center bg-gray-100 rounded-full p-1">

              <button

                onClick={() => setBillingCycle('monthly')}

                className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 ${billingCycle === 'monthly'

                  ? 'bg-white text-gray-900 shadow-lg'

                  : 'text-gray-600 hover:text-gray-900'

                  }`}

              >

                Monthly billing

              </button>

              <button

                onClick={() => setBillingCycle('yearly')}

                className={`px-6 py-3 rounded-full text-sm font-medium transition-all duration-300 ${billingCycle === 'yearly'

                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'

                  : 'text-gray-600 hover:text-gray-900'

                  }`}

              >

                Yearly billing <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Save 25%+</span>

              </button>

            </div>



            {/* Price Comparison Note */}

            {billingCycle === 'yearly' && (

              <motion.p

                initial={{ opacity: 0, y: -10 }}

                animate={{ opacity: 1, y: 0 }}

                className="mt-4 text-sm text-gray-600"

              >

                Get 2-3 months free when you pay yearly

              </motion.p>

            )}

          </motion.div>



          {/* Trust Indicators */}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12">

            {trustIndicators.map((item, index) => (

              <motion.div

                key={index}

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                transition={{ delay: 0.2 + index * 0.1 }}

                className="flex flex-col items-center p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300"

              >

                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center text-purple-600 mb-3">

                  {item.icon}

                </div>

                <div className="text-center">

                  <div className="font-semibold text-gray-900">{item.text}</div>

                  <div className="text-sm text-gray-500 mt-1">{item.description}</div>

                </div>

              </motion.div>

            ))}

          </div>

        </div>

      </motion.div>



      {/* Plans Grid */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {plans.map((plan, index) => (

            <motion.div

              key={plan.id}

              initial={{ opacity: 0, y: 30, scale: 0.95 }}

              animate={{ opacity: 1, y: 0, scale: 1 }}

              whileHover={{ scale: 1.02 }}

              transition={{

                delay: 0.1 * index,

                type: 'spring',

                stiffness: 100,

                damping: 10

              }}

              className={`plan-card relative ${plan.popular ? 'lg:-translate-y-4' : ''}`}

              onMouseEnter={() => setHoveredPlan(plan.id)}

              onMouseLeave={() => setHoveredPlan(null)}

            >

              {/* Popular Badge */}

              {plan.popular && (

                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">

                  <div className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold rounded-full shadow-lg">

                    {plan.badge}

                  </div>

                </div>

              )}



              {/* Premium Badge for Enterprise */}

              {plan.id === 'enterprise' && (

                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">

                  <div className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white text-sm font-semibold rounded-full shadow-lg">

                    {plan.badge}

                  </div>

                </div>

              )}



              {/* Plan Card */}

              <div className={`h-full rounded-2xl border-2 overflow-hidden transition-all duration-500 ${plan.popular

                ? 'border-purple-500 shadow-xl'

                : plan.id === 'enterprise'

                  ? 'border-amber-500 shadow-xl'

                  : 'border-gray-200 hover:border-purple-300 hover:shadow-lg'

                }`}>

                {/* Header */}

                <div className={`p-8 ${plan.popular ? 'bg-gradient-to-br from-purple-50 to-pink-50' :

                  plan.id === 'enterprise' ? 'bg-gradient-to-br from-amber-50 to-orange-50' :

                    'bg-white'

                  }`}>

                  {plan.badge && !plan.popular && plan.id !== 'enterprise' && (

                    <span className="inline-block px-3 py-1 mb-4 text-xs font-semibold bg-blue-100 text-blue-700 rounded-full">

                      {plan.badge}

                    </span>

                  )}



                  <div className="flex items-start justify-between mb-4">

                    <div>

                      <div className="flex items-center gap-2 mb-2">

                        <span className="text-2xl">{plan.icon}</span>

                        <h3 className="text-2xl font-bold text-gray-900">{plan.title}</h3>

                      </div>

                      <p className="text-gray-600">{plan.subtitle}</p>

                    </div>

                  </div>



                  {/* Price */}

                  <div className="mb-6">

                    <div className="flex items-baseline">

                      <span className="text-4xl font-bold text-gray-900">

                        {getDisplayPrice(plan)}

                      </span>

                      <span className="text-gray-500 ml-2">

                        {getDisplayPeriod(plan)}

                      </span>

                    </div>



                    {/* Yearly Savings Display */}

                    {billingCycle === 'yearly' && plan.monthlyPrice && plan.id !== 'free' && plan.id !== 'custom' && (

                      <motion.div

                        initial={{ opacity: 0, scale: 0.9 }}

                        animate={{ opacity: 1, scale: 1 }}

                        className="mt-2"

                      >

                        <div className="flex items-center gap-2">

                          <span className="text-sm text-gray-500 line-through">

                            ₹{plan.monthlyPrice * 12}

                          </span>

                          <span className="inline-flex items-center px-2 py-1 text-xs bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 rounded-full">

                            <FiTrendingUp className="mr-1" />

                            Save ₹{plan.monthlyPrice * 12 - Math.round(plan.yearlyPrice)}

                          </span>

                        </div>

                        <p className="text-xs text-gray-500 mt-1">

                          Equivalent to ₹{Math.round(plan.yearlyPrice / 12)}/month

                        </p>

                      </motion.div>

                    )}

                  </div>



                  {/* CTA Button */}

                  <button

                    onClick={() => handlePlanSelect(plan.id)}

                    className={`group w-full py-4 px-6 rounded-xl font-semibold mb-6 transition-all duration-300 transform ${plan.ctaStyle === 'gradient'

                      ? plan.id === 'enterprise'

                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 hover:shadow-lg hover:scale-[1.02]'

                        : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 hover:shadow-lg hover:scale-[1.02]'

                      : plan.id === 'free'

                        ? 'bg-gradient-to-r from-gray-800 to-gray-900 text-white hover:from-gray-900 hover:to-black hover:shadow-lg hover:scale-[1.02]'

                        : 'border-2 border-purple-600 text-purple-600 hover:bg-purple-50 hover:shadow-md'

                      } ${hoveredPlan === plan.id ? 'scale-[1.02]' : ''}`}

                  >

                    <div className="flex items-center justify-center gap-2">

                      {plan.id === 'free' ? plan.cta : (

                        <>

                          <FiShoppingCart className="transition-transform duration-300 group-hover:scale-110" />

                          {plan.cta}

                          <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />

                        </>

                      )}

                    </div>

                  </button>



                  {/* Features List */}

                  <ul className="space-y-3">

                    {plan.features.slice(0, 6).map((feature, idx) => (

                      <motion.li

                        key={idx}

                        initial={{ opacity: 0, x: -10 }}

                        animate={{ opacity: 1, x: 0 }}

                        whileHover={{

                          x: 5,

                          backgroundColor: 'rgba(243, 244, 246, 0.5)'

                        }}

                        transition={{

                          delay: idx * 0.05,

                          type: 'spring',

                          stiffness: 200,

                          damping: 15

                        }}

                        className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"

                      >

                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${feature.included

                          ? 'bg-gradient-to-r from-green-100 to-emerald-100'

                          : 'bg-gray-100'

                          }`}>

                          {feature.included ? (

                            <FiCheck className="text-green-600 w-3 h-3" />

                          ) : (

                            <span className="text-gray-400 text-xs">✗</span>

                          )}

                        </div>

                        <span className={`${feature.included ? 'text-gray-700' : 'text-gray-400'}`}>

                          {feature.text}

                        </span>

                      </motion.li>

                    ))}



                    {/* Show more indicator */}

                    {plan.features.length > 6 && (

                      <li className="text-sm text-purple-600 font-medium text-center pt-2">

                        + {plan.features.length - 6} more features

                      </li>

                    )}

                  </ul>

                </div>



                {/* Plan-specific highlights */}

                <div className="p-4 bg-gradient-to-r from-gray-50 to-white border-t border-gray-100">

                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600">

                    <FiCheck className="text-green-500" />

                    {plan.id === 'free' ? (

                      <span>Start building today</span>

                    ) : plan.id === 'custom' ? (

                      <span>Custom solution for your business</span>

                    ) : plan.id === 'enterprise' ? (

                      <span>Advanced features for teams</span>

                    ) : (

                      <span>{billingCycle === 'yearly' ? '2-3 months free with yearly billing' : 'No setup fees, cancel anytime'}</span>

                    )}

                  </div>

                </div>

              </div>

            </motion.div>

          ))}

        </div>



        {/* Simple Comparison */}

        <motion.div

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          transition={{ delay: 0.8 }}

          className="mt-16"

        >

          <div className="text-center mb-8">

            <h3 className="text-2xl font-bold text-gray-900">All plans include:</h3>

          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            {[

              { icon: <FiShield />, text: 'SSL Security', desc: '256-bit encryption' },

              { icon: <FiServer />, text: '99.9% Uptime', desc: 'Reliable hosting' },

              { icon: <FiDatabase />, text: 'Daily Backups', desc: 'Automatic backups' },

              { icon: <FiGlobe />, text: 'Global CDN', desc: 'Fast worldwide access' },

            ].map((item, idx) => (

              <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 text-center">

                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 flex items-center justify-center text-purple-600 mx-auto mb-3">

                  {item.icon}

                </div>

                <div className="font-semibold text-gray-900">{item.text}</div>

                <div className="text-sm text-gray-500 mt-1">{item.desc}</div>

              </div>

            ))}

          </div>

        </motion.div>



        {/* FAQ Section */}

        <motion.div

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          transition={{ delay: 1 }}

          className="mt-16 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8"

        >

          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Frequently Asked Questions</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {[

              {

                q: 'How does billing work?',

                a: billingCycle === 'monthly'

                  ? 'You\'ll be billed monthly on the same date each month. You can cancel anytime.'

                  : 'You\'ll be billed once a year and get 2-3 months free compared to monthly billing.'

              },

              {

                q: 'Can I switch between monthly and yearly billing?',

                a: 'Yes! You can switch billing cycles anytime. Any unused time will be credited to your account.'

              },

              {

                q: 'What happens after I click "Buy [Plan]"?',

                a: 'You\'ll be redirected to the checkout page where you can review your order and complete payment.'

              },

              {

                q: 'Do prices include GST?',

                a: 'All prices shown exclude GST. Applicable taxes will be calculated at checkout.'

              },

              {

                q: 'What\'s the difference between Enterprise and Custom plans?',

                a: 'Enterprise (₹799) includes advanced team features. Custom is for large businesses needing personalized solutions.'

              },

              {

                q: 'Can I upgrade from Enterprise to Custom later?',

                a: 'Yes, you can upgrade to a Custom plan anytime. Contact our sales team for custom pricing.'

              },

            ].map((faq, idx) => (

              <div key={idx} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300">

                <h4 className="font-semibold text-gray-900 mb-2">{faq.q}</h4>

                <p className="text-gray-600">{faq.a}</p>

              </div>

            ))}

          </div>

        </motion.div>



        {/* CTA Section */}

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ delay: 1.2 }}

          className="mt-16 text-center"

        >

          <div className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl p-8 shadow-xl max-w-2xl">

            <h3 className="text-2xl font-bold mb-4">Ready to get started?</h3>

            <p className="text-purple-100 mb-6">

              Join thousands of businesses already using our platform.

            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">

              <button

                onClick={() => window.location.href = '/dashboard'}

                className="px-8 py-3 bg-white text-purple-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors duration-300"

              >

                Start Free Plan

              </button>

              <button

                onClick={() => handlePlanSelect('pro')}

                className="px-8 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors duration-300 flex items-center justify-center gap-2"

              >

                <FiShoppingCart />

                Buy Pro Plan

              </button>

              <button

                onClick={() => handlePlanSelect('enterprise')}

                className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold rounded-lg hover:from-amber-600 hover:to-orange-700 transition-colors duration-300 flex items-center justify-center gap-2"

              >

                <FiAward />

                Buy Enterprise

              </button>

            </div>

          </div>

        </motion.div>

      </div>

    </div>

  );

};



export default Plans;
