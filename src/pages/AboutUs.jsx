import React from 'react';
import { motion } from 'framer-motion';

const AboutUs = () => {
  return (
    <div className="min-h-screen bg-gray-900 text-white pt-24 pb-16">
      {/* SEO Meta Data directly in HTML for some crawlers, though it's an SPA */}
      <title>About Us - Revonex</title>
      <meta name="description" content="Learn about Revonex, the leading e-commerce platform founded by Luv Kumar, dedicated to revolutionizing online stores." />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            About Revonex
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-3xl mx-auto">
            We are empowering entrepreneurs worldwide to launch, manage, and scale their businesses with next-generation e-commerce technology.
          </p>
        </motion.div>

        {/* Founder Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="rounded-2xl overflow-hidden shadow-2xl shadow-purple-500/20 relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent z-10 opacity-60"></div>
            <img 
              src="https://images.unsplash.com/photo-1556761175-5973dc0f32d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="Luv Kumar - Founder of Revonex" 
              className="w-full h-[500px] object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute bottom-6 left-6 z-20">
              <h2 className="text-3xl font-bold text-white mb-2">Luv Kumar</h2>
              <p className="text-pink-400 font-semibold tracking-wider uppercase text-sm">Founder & Chairman</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="space-y-6"
          >
            <h3 className="text-2xl md:text-4xl font-bold">The Visionary Behind Revonex</h3>
            <p className="text-gray-300 leading-relaxed text-lg">
              Founded by visionary entrepreneur <strong>Luv Kumar</strong>, Revonex was born out of a simple idea: democratizing digital commerce. Luv realized that the technical barriers to entry were holding back millions of brilliant minds from launching their dream businesses.
            </p>
            <p className="text-gray-300 leading-relaxed text-lg">
              As the Chairman and Founder, Luv has steered Revonex to become a leading tech-forward platform that combines extreme ease of use with unparalleled power. Under his leadership, we continue to push the boundaries of what's possible on the web.
            </p>
            <div className="pt-4 flex gap-4">
              <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700 backdrop-blur-sm">
                <div className="text-purple-400 text-3xl font-bold mb-1">10k+</div>
                <div className="text-gray-400 text-sm">Stores Created</div>
              </div>
              <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700 backdrop-blur-sm">
                <div className="text-pink-400 text-3xl font-bold mb-1">24/7</div>
                <div className="text-gray-400 text-sm">Expert Support</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mission Section */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-3xl p-8 md:p-12 border border-gray-700 text-center"
        >
          <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
          <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            To build the internet's most powerful, yet beautifully simple, e-commerce ecosystem. We believe that anyone with an idea should have the tools to build an empire, without needing to write a single line of code.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default AboutUs;
