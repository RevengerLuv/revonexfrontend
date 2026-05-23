import React, { useEffect, useState, useRef } from 'react';

import { useNavigate, Link } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';

import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion';

import {

  Sparkles,

  Shield,

  Zap,

  BarChart3,

  Globe,

  Users,

  Rocket,

  CreditCard,

  CheckCircle,

  ArrowRight,

  ChevronRight,

  Cpu,

  Lock,

  Cloud,

  Brain,

  TrendingUp,

  Store,

  ShoppingBag,

  Palette,

  Headphones

} from 'lucide-react';



const Home = () => {

  const { isAuthenticated } = useAuth();

  const navigate = useNavigate();

  const containerRef = useRef(null);

  const [isVisible, setIsVisible] = useState(false);

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });



  const { scrollYProgress } = useScroll({

    target: containerRef,

    offset: ["start start", "end end"]

  });



  const smoothProgress = useSpring(scrollYProgress, {

    stiffness: 100,

    damping: 30,

    restDelta: 0.001

  });



  const heroY = useTransform(smoothProgress, [0, 1], [0, -100]);

  const featuresY = useTransform(smoothProgress, [0, 0.5], [0, -50]);

  const opacity = useTransform(smoothProgress, [0, 0.2], [1, 0]);



  useEffect(() => {

    const handleMouseMove = (e) => {

      setMousePosition({ x: e.clientX, y: e.clientY });

    };

    window.addEventListener('mousemove', handleMouseMove);

    setIsVisible(true);



    return () => {

      window.removeEventListener('mousemove', handleMouseMove);

    };

  }, []);



  const features = [

    {

      icon: <Brain className="w-6 h-6" />,

      title: 'Automated Store & Delivery',

      description: 'Sell digital products with instant, hands-free delivery.',

      gradient: 'from-purple-600 to-pink-600',

      benefits: ['Fully automated order processing', 'Instant delivery after payment', 'Stock & product management dashboard', 'No manual work, no delays']

    },

    {

      icon: <Lock className="w-6 h-6" />,

      title: 'Secure & Private by Design',

      description: 'Your data and customers are protected at every step.',

      gradient: 'from-blue-600 to-cyan-600',

      benefits: ['Military-grade encryption', 'DDoS protection', 'Secure payment integrations', 'Regular security monitoring', 'Anti-fraud & abuse protection']

    },

    {

      icon: <Zap className="w-6 h-6" />,

      title: 'Sales & Customer Insights',

      description: 'Know exactly how your store is performing.',

      gradient: 'from-orange-600 to-red-600',

      benefits: ['Growth-focused analytics', 'Customer behavior insights', 'Product & revenue tracking', 'Real-time sales dashboard']

    },

    {

      icon: <TrendingUp className="w-6 h-6" />,

      title: 'Revenue Analytics',

      description: 'Advanced insights to maximize your earnings.',

      gradient: 'from-green-600 to-emerald-600',

      benefits: ['Real-time dashboard', 'Revenue forecasting', 'Customer insights']

    }

  ];



  const stats = [

    { value: '10K+', label: 'Active Stores', icon: <Store className="w-5 h-5" />, suffix: 'and growing' },

    { value: '$50M+', label: 'Monthly Sales', icon: <ShoppingBag className="w-5 h-5" />, suffix: 'processed' },

    { value: '99.9%', label: 'Uptime', icon: <Cloud className="w-5 h-5" />, suffix: 'guaranteed' },

    { value: '150+', label: 'Countries', icon: <Globe className="w-5 h-5" />, suffix: 'served' }

  ];







  const pricingTiers = [

    {

      name: 'Free Plan',

      price: '₹0',

      period: '/forever',

      description: 'Perfect for getting started',

      features: [

        'Launch 18 Digital Products',

        'Manage 5 Active Stores',

        'Basic Store Builder',

        'Order Management',

        'Essential Analytics',

        'Email Support'

      ],

      cta: 'Start Free',

      popular: false,

      gradient: 'from-gray-800 to-gray-900',

      border: 'border-gray-800',

    },

    {

      name: 'Starter',

      price: '₹249',

      period: '/month',

      description: 'For growing businesses',

      features: [

        'Sell 30 High-Value Products',

        'Run 15 Managed Stores',

        'Advanced Analytics',

        'Auto Order Processing',

        'Custom Branding',

        'Optimized Checkout',

        'Priority Support',

        'Performance Boost'

      ],

      cta: 'Get Started',

      popular: false,

      gradient: 'from-purple-900/30 to-gray-900',

      border: 'border-purple-900/50'

    },

    {

      name: 'Pro',

      price: '₹549',

      period: '/month',

      description: 'For serious entrepreneurs',

      features: [

        '50 Premium Products',

        '30 Scalable Stores',

        'Custom Store Subdomain',

        'Revenue Analytics',

        '0% Transaction Fees',

        'Priority Processing',

        'Dedicated Support',

        'Empire Features'

      ],

      cta: 'Go Pro',

      popular: true,

      gradient: 'from-purple-600/20 to-pink-600/20',

      border: 'border-purple-500/50'

    }

  ];



  return (

    <div ref={containerRef} className="min-h-screen bg-gradient-to-b from-gray-950 via-black to-gray-950 text-white overflow-hidden">

      {/* Enhanced Animated Background */}

      <div className="fixed inset-0 z-0 overflow-hidden">

        <div className="absolute inset-0 bg-gradient-to-b from-gray-950 via-black to-gray-950" />



        {/* Animated Grid */}

        <div className="absolute inset-0 opacity-20">

          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />

        </div>



        {/* Floating Particles */}

        <div className="absolute inset-0">

          {Array.from({ length: 20 }).map((_, i) => (

            <motion.div

              key={i}

              className="absolute w-1 h-1 bg-purple-500 rounded-full"

              initial={{

                x: Math.random() * 100 + '%',

                y: Math.random() * 100 + '%',

                opacity: 0.3

              }}

              animate={{

                y: [null, -20, 0],

                opacity: [0.3, 0.8, 0.3]

              }}

              transition={{

                duration: 3 + Math.random() * 2,

                repeat: Infinity,

                delay: Math.random() * 2,

                ease: "easeInOut"

              }}

            />

          ))}

        </div>



        {/* Dynamic Gradient Orbs */}

        <motion.div

          className="absolute w-[600px] h-[600px] rounded-full opacity-10 blur-3xl"

          animate={{

            x: mousePosition.x - 300,

            y: mousePosition.y - 300,

          }}

          transition={{ type: "spring", stiffness: 50, damping: 20 }}

          style={{

            background: 'radial-gradient(circle, rgba(147, 51, 234, 0.4) 0%, rgba(236, 72, 153, 0.3) 50%, transparent 70%)'

          }}

        />

      </div>



      {/* Hero Section */}

      <motion.section

        style={{ y: heroY, opacity }}

        className="relative z-10 min-h-screen flex items-center"

      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">

          <AnimatePresence>

            {isVisible && (

              <motion.div

                initial={{ opacity: 0, y: 40 }}

                animate={{ opacity: 1, y: 0 }}

                transition={{ duration: 0.8 }}

                className="text-center"

              >

                {/* Badge */}

                <motion.div

                  initial={{ opacity: 0, scale: 0.9 }}

                  animate={{ opacity: 1, scale: 1 }}

                  transition={{ duration: 0.5, delay: 0.2 }}

                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900/50 backdrop-blur-lg border border-gray-800 mb-8 group cursor-pointer hover:border-purple-500/50 transition-all"

                >

                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />

                  <span className="text-sm font-medium text-gray-300">Revonex v1.0 Live</span>

                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />

                </motion.div>



                {/* Main Heading */}

                <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold mb-6 leading-tight">

                  <motion.span

                    initial={{ opacity: 0, y: 20 }}

                    animate={{ opacity: 1, y: 0 }}

                    transition={{ duration: 0.8, delay: 0.3 }}

                    className="block bg-gradient-to-r from-purple-300 via-white to-pink-300 bg-clip-text text-transparent"

                  >

                    Build Your Digital

                  </motion.span>

                  <motion.span

                    initial={{ opacity: 0, y: 20 }}

                    animate={{ opacity: 1, y: 0 }}

                    transition={{ duration: 0.8, delay: 0.4 }}

                    className="block mt-2 text-white"

                  >

                    Empire Today

                  </motion.span>

                </h1>



                {/* Subtitle */}

                <motion.p

                  initial={{ opacity: 0 }}

                  animate={{ opacity: 1 }}

                  transition={{ duration: 0.8, delay: 0.5 }}

                  className="text-xl md:text-2xl text-gray-400 mb-10 max-w-3xl mx-auto"

                >

                  The all-in-one platform to launch, manage, and scale your

                  <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent font-semibold"> digital business empire</span>

                </motion.p>



                {/* CTA Buttons */}

                <motion.div

                  initial={{ opacity: 0, y: 20 }}

                  animate={{ opacity: 1, y: 0 }}

                  transition={{ duration: 0.8, delay: 0.6 }}

                  className="flex flex-col sm:flex-row gap-4 justify-center mb-16"

                >

                  <motion.button

                    whileHover={{ scale: 1.05 }}

                    whileTap={{ scale: 0.95 }}

                    onClick={() => navigate(isAuthenticated ? "/dashboard" : "/register")}

                    className="group relative px-8 py-4 text-lg font-semibold rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-2xl shadow-purple-500/25 flex items-center justify-center gap-3"

                  >

                    <Rocket className="w-5 h-5 group-hover:rotate-45 transition-transform" />

                    <span>Start Building Free</span>

                    <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />

                  </motion.button>



                  <motion.button

                    whileHover={{ scale: 1.05 }}

                    whileTap={{ scale: 0.95 }}

                    onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}

                    className="px-8 py-4 text-lg font-semibold rounded-2xl bg-gray-900/40 backdrop-blur-lg border border-gray-800 hover:border-purple-500/50 hover:bg-gray-800/50 transition-all flex items-center justify-center gap-3"

                  >

                    <Zap className="w-5 h-5" />

                    <span>See Features</span>

                  </motion.button>

                </motion.div>



                {/* Stats */}

                <motion.div

                  initial={{ opacity: 0, y: 20 }}

                  animate={{ opacity: 1, y: 0 }}

                  transition={{ duration: 0.8, delay: 0.7 }}

                  className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto"

                >

                  {stats.map((stat, index) => (

                    <motion.div

                      key={index}

                      initial={{ opacity: 0, y: 20 }}

                      animate={{ opacity: 1, y: 0 }}

                      transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}

                      whileHover={{ y: -5 }}

                      className="relative group"

                    >

                      <div className="relative p-6 rounded-2xl bg-gray-900/30 backdrop-blur-lg border border-gray-800 hover:border-purple-500/30 transition-all duration-300 overflow-hidden">

                        <div className="relative flex items-center gap-4">

                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">

                            <div className="text-purple-400">

                              {stat.icon}

                            </div>

                          </div>

                          <div>

                            <div className="text-2xl font-bold mb-1">{stat.value}</div>

                            <div className="text-gray-400 text-sm">{stat.label}</div>

                          </div>

                        </div>

                      </div>

                    </motion.div>

                  ))}

                </motion.div>

              </motion.div>

            )}

          </AnimatePresence>

        </div>

      </motion.section>



      {/* Features Section */}

      <motion.section

        id="features"

        style={{ y: featuresY }}

        className="relative z-10 py-32"

      >

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <motion.div

            initial={{ opacity: 0 }}

            whileInView={{ opacity: 1 }}

            transition={{ duration: 0.8 }}

            viewport={{ once: true }}

            className="text-center mb-16"

          >

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900/50 backdrop-blur-lg border border-gray-800 mb-6">

              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />

              <span className="text-sm font-medium text-gray-300">WHY REVONEX</span>

            </div>

            <h2 className="text-4xl md:text-5xl font-bold mb-6">

              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">

                Everything You Need

              </span>

              {' '}to Succeed

            </h2>

            <p className="text-xl text-gray-400 max-w-2xl mx-auto">

              Built with cutting-edge technology to power your digital empire

            </p>

          </motion.div>



          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

            {features.map((feature, index) => (

              <motion.div

                key={index}

                initial={{ opacity: 0, y: 50 }}

                whileInView={{ opacity: 1, y: 0 }}

                transition={{ duration: 0.6, delay: index * 0.1 }}

                viewport={{ once: true }}

                whileHover={{ y: -10 }}

                className="relative group"

              >

                <div className="relative bg-gray-900/30 backdrop-blur-lg border border-gray-800 rounded-2xl p-6 h-full transition-all duration-300 group-hover:border-purple-500/50 group-hover:shadow-2xl group-hover:shadow-purple-500/10">

                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>

                    <div className="text-white">

                      {feature.icon}

                    </div>

                  </div>



                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>

                  <p className="text-gray-400 mb-4 text-sm">{feature.description}</p>



                  <div className="space-y-2">

                    {feature.benefits.map((benefit, i) => (

                      <div key={i} className="flex items-center gap-2 text-sm text-gray-400">

                        <CheckCircle className="w-4 h-4 text-green-500" />

                        <span>{benefit}</span>

                      </div>

                    ))}

                  </div>

                </div>

              </motion.div>

            ))}

          </div>

        </div>

      </motion.section>



      {/* Revonex System Section */}

      <section className="relative z-10 py-32">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <motion.div

            initial={{ opacity: 0, y: 30 }}

            whileInView={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.8 }}

            viewport={{ once: true }}

            className="flex justify-center"

          >

            <div className="w-full max-w-6xl">

              <img

                src="/revonex-global-system.png"

                alt="The Revonex System - Built to Scale - 150+ Countries, 99.9% Uptime"

                className="w-full h-auto rounded-2xl shadow-2xl shadow-purple-500/20 hover:shadow-purple-500/30 transition-shadow duration-300 object-contain"

              />

            </div>

          </motion.div>

        </div>

      </section>



      {/* Pricing Section */}

      <section className="relative z-10 py-32">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <motion.div

            initial={{ opacity: 0 }}

            whileInView={{ opacity: 1 }}

            transition={{ duration: 0.8 }}

            viewport={{ once: true }}

            className="text-center mb-16"

          >

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900/50 backdrop-blur-lg border border-gray-800 mb-6">

              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />

              <span className="text-sm font-medium text-gray-300">PRICING</span>

            </div>

            <h2 className="text-4xl md:text-5xl font-bold mb-6">

              Simple,{' '}

              <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">

                Fair

              </span>

              {' '}Pricing

            </h2>

            <p className="text-xl text-gray-400 max-w-2xl mx-auto">

              Start free. Scale as you grow. No hidden fees, ever.

            </p>

          </motion.div>



          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">

            {pricingTiers.map((tier, index) => (

              <motion.div

                key={index}

                initial={{ opacity: 0, y: 50 }}

                whileInView={{ opacity: 1, y: 0 }}

                transition={{ duration: 0.5, delay: index * 0.1 }}

                viewport={{ once: true }}

                whileHover={{ y: -10 }}

                className="relative group"

              >

                {tier.popular && (

                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 px-6 py-1.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full text-xs font-semibold z-20">

                    MOST POPULAR

                  </div>

                )}



                <div className={`relative bg-gradient-to-b ${tier.gradient} to-black/50 backdrop-blur-lg border ${tier.border} rounded-2xl p-8 h-full transition-all duration-300 group-hover:shadow-2xl group-hover:shadow-purple-500/10`}>

                  <div className="mb-8">

                    <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>

                    <div className="flex items-baseline gap-2 mb-4">

                      <span className="text-4xl font-bold">{tier.price}</span>

                      <span className="text-gray-400">{tier.period}</span>

                    </div>

                    <p className="text-gray-400 text-sm">{tier.description}</p>

                  </div>



                  <div className="space-y-4 mb-8">

                    {tier.features.map((feature, i) => (

                      <div key={i} className="flex items-center gap-3">

                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />

                        <span className="text-gray-300 text-sm">{feature}</span>

                      </div>

                    ))}

                  </div>



                  <button

                    onClick={() => navigate('/plans')}

                    className={`w-full py-3.5 rounded-xl font-semibold transition-all ${tier.popular

                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'

                      : 'bg-gray-800 hover:bg-gray-700'

                      }`}

                  >

                    {tier.cta}

                  </button>

                </div>

              </motion.div>

            ))}

          </div>



          <motion.div

            initial={{ opacity: 0 }}

            whileInView={{ opacity: 1 }}

            transition={{ duration: 0.8, delay: 0.5 }}

            viewport={{ once: true }}

            className="text-center mt-12"

          >

            <p className="text-gray-400 flex items-center justify-center gap-2">

              <CheckCircle className="w-5 h-5 text-green-500" />

              Free Forever 💗

            </p>

          </motion.div>

        </div>

      </section>



      {/* Final CTA */}

      <section className="relative z-10 py-32">

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          <motion.div

            initial={{ opacity: 0, scale: 0.95 }}

            whileInView={{ opacity: 1, scale: 1 }}

            transition={{ duration: 0.8 }}

            viewport={{ once: true }}

            className="relative rounded-3xl overflow-hidden"

          >

            <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-pink-900/20 to-purple-900/20" />



            <div className="relative z-10 text-center p-12 md:p-16">

              <h2 className="text-4xl md:text-5xl font-bold mb-8">

                Ready to Build Your{' '}

                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">

                  Empire?

                </span>

              </h2>



              <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto">

                Join the future of digital commerce today. No coding required.

              </p>



              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">

                <motion.button

                  whileHover={{ scale: 1.05 }}

                  whileTap={{ scale: 0.95 }}

                  onClick={() => navigate('/plans')}

                  className="group relative px-10 py-4 text-lg font-semibold rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-2xl shadow-purple-500/25 flex items-center justify-center gap-3"

                >

                  <Rocket className="w-6 h-6 group-hover:rotate-45 transition-transform" />

                  <span>Start Free Trial</span>

                </motion.button>



                <button

                  onClick={() => navigate('/create-store')}

                  className="px-10 py-4 text-lg font-semibold rounded-2xl bg-gray-900/50 backdrop-blur-lg border border-gray-800 hover:border-purple-500/50 hover:bg-gray-800/50 transition-all duration-300 flex items-center justify-center gap-3"

                >

                  <Headphones className="w-6 h-6" />

                  <span>Book a Demo</span>

                </button>

              </div>

            </div>

          </motion.div>

        </div>

      </section>



      {/* Footer */}

      <footer className="relative z-10 border-t border-gray-800/50 bg-gray-900/20 backdrop-blur-lg py-12">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex flex-col lg:flex-row justify-between items-center gap-8 mb-8">

            <div className="flex items-center gap-4">

              <img src="/revonexLogo.jpg" alt="Revonex Logo" className="w-12 h-12 rounded-xl" />

              <div>

                <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">

                  Revonex

                </span>

                <p className="text-gray-400 text-sm">Build Your Digital Empire</p>

              </div>

            </div>



            <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm font-medium">

              <Link to="/" className="text-gray-400 hover:text-white transition-colors">Home</Link>

              <Link to="/plans" className="text-gray-400 hover:text-white transition-colors">Pricing</Link>

              <Link to="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</Link>

              <Link to="/terms" className="text-gray-400 hover:text-white transition-colors border-l border-gray-800 pl-8">Terms</Link>

              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy</Link>

              <Link to="/refunds-and-cancelletion" className="text-gray-400 hover:text-white transition-colors">Refunds</Link>

              <Link to="/account-delete" className="text-gray-400 hover:text-white transition-colors">Account Removal</Link>

              <Link to="/disclaimer" className="text-gray-400 hover:text-white transition-colors">Disclaimer</Link>

            </div>



            <div className="flex gap-6">

              <a href="https://discord.gg/6rtYZ8HbKK" className="text-gray-400 hover:text-white transition-colors">

                Discord

              </a>

            </div>

          </div>



          <div className="pt-8 border-t border-gray-800/50 text-center">

            <p className="text-gray-500 text-sm">

              © 2026 Revonex. All rights reserved. Built for the next generation of digital entrepreneurs.

            </p>

          </div>

        </div>

      </footer>

    </div>

  );

};



export default Home;
