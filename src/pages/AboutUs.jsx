import React from 'react';
import { motion } from 'framer-motion';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white pt-24 pb-16">
      {/* SEO Meta Data */}
      <title>About Us - Revonex | The Future of E-Commerce</title>
      <meta name="description" content="Discover Revonex, the all-in-one e-commerce builder empowering entrepreneurs globally to launch their digital empires with zero coding." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <span className="text-pink-400 font-semibold tracking-wider uppercase text-sm mb-4 block">Our Story</span>
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 text-white">
            Building the Digital <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">Empire</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Revonex is a next-generation platform designed to democratize e-commerce. We believe that technology should empower, not hinder, the entrepreneurs shaping tomorrow's economy.
          </p>
        </motion.div>

        {/* The Problem / Solution Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="space-y-6"
          >
            <h2 className="text-3xl md:text-4xl font-bold">Why We Started Revonex</h2>
            <p className="text-gray-300 leading-relaxed text-lg">
              For too long, launching an online store meant dealing with fragmented tools, expensive developers, and confusing plugins. Founded by Luv Kumar, Revonex was built to eliminate these barriers entirely. 
            </p>
            <p className="text-gray-300 leading-relaxed text-lg">
              We asked a simple question: What if you could build a world-class storefront in minutes, completely visually, without ever touching a single line of code? Today, Revonex serves as the foundational infrastructure for thousands of businesses doing exactly that.
            </p>
            <ul className="space-y-4 pt-4">
              <li className="flex items-center text-gray-300">
                <svg className="w-6 h-6 text-pink-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Zero transaction fees on premium plans
              </li>
              <li className="flex items-center text-gray-300">
                <svg className="w-6 h-6 text-pink-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Sell physical and digital goods side-by-side
              </li>
              <li className="flex items-center text-gray-300">
                <svg className="w-6 h-6 text-pink-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Built-in global payment gateways
              </li>
            </ul>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/10 border border-gray-700"
          >
            <img 
              src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="E-commerce Analytics on Laptop" 
              className="w-full h-auto object-cover"
            />
          </motion.div>
        </div>

        {/* Core Values Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mb-24"
        >
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Core Values</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">The principles that guide our product development and customer support.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 hover:border-purple-500 transition-colors">
              <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-3">Hyper Speed</h3>
              <p className="text-gray-400">We optimize everything for speed. Fast loading stores mean higher conversions for our merchants.</p>
            </div>
            
            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 hover:border-pink-500 transition-colors">
              <div className="w-14 h-14 bg-pink-500/20 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-3">Extreme Security</h3>
              <p className="text-gray-400">Enterprise-grade infrastructure ensures that all data, transactions, and user information are locked down.</p>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 hover:border-purple-500 transition-colors">
              <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-3">Merchant First</h3>
              <p className="text-gray-400">Your success is our success. We provide 24/7 dedicated support and continuous feature rollouts driven by user feedback.</p>
            </div>
          </div>
        </motion.div>

        {/* Global Impact Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-3xl p-8 md:p-12 border border-gray-700 text-center"
        >
          <h2 className="text-3xl font-bold mb-10">Our Global Footprint</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-white mb-2">10k+</div>
              <div className="text-gray-400 font-medium">Active Stores</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-2">99.9%</div>
              <div className="text-gray-400 font-medium">Uptime Guaranteed</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-white mb-2">150+</div>
              <div className="text-gray-400 font-medium">Countries Served</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-2">$50M+</div>
              <div className="text-gray-400 font-medium">Merchant Revenue</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AboutUs;
