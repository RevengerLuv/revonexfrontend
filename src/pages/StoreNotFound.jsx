import React from 'react';

import { motion } from 'framer-motion';

import { ShoppingBag, ArrowRight, Globe, Zap, Shield, Sparkles } from 'lucide-react';

import { Link } from 'react-router-dom';



const StoreNotFound = () => {

    return (

        <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden font-['Outfit',sans-serif]">

            {/* Animated Background Elements */}

            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">

                <motion.div

                    animate={{

                        scale: [1, 1.2, 1],

                        opacity: [0.1, 0.2, 0.1]

                    }}

                    transition={{ duration: 10, repeat: Infinity }}

                    className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-purple-600 rounded-full blur-[120px]"

                />

                <motion.div

                    animate={{

                        scale: [1, 1.5, 1],

                        opacity: [0.1, 0.3, 0.1]

                    }}

                    transition={{ duration: 15, repeat: Infinity, delay: 2 }}

                    className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-blue-600 rounded-full blur-[120px]"

                />

            </div>



            <motion.div

                initial={{ opacity: 0, y: 20 }}

                animate={{ opacity: 1, y: 0 }}

                className="max-w-2xl w-full text-center relative z-10"

            >

                {/* Logo/Icon Section */}
                https://revonex-backend.onrender.com
                <motion.div

                    initial={{ scale: 0 }}

                    animate={{ scale: 1 }}

                    transition={{ type: "spring", stiffness: 260, damping: 20 }}

                    className="mb-8 flex justify-center"

                >

                    <div className="relative">

                        <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 p-1 animate-pulse">

                            <div className="w-full h-full bg-[#0f172a] rounded-[1.4rem] flex items-center justify-center backdrop-blur-xl">

                                <ShoppingBag className="w-16 h-16 text-white" />

                            </div>

                        </div>

                        <motion.div

                            animate={{ rotate: 360 }}

                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}

                            className="absolute -top-4 -right-4 w-12 h-12 bg-white/5 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-center"

                        >

                            <Sparkles className="w-6 h-6 text-yellow-400" />

                        </motion.div>

                    </div>

                </motion.div>



                <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter bg-gradient-to-r from-white via-gray-400 to-gray-600 bg-clip-text text-transparent">

                    STORE NOT FOUND

                </h1>



                <p className="text-xl md:text-2xl text-gray-400 mb-12 font-light leading-relaxed">

                    Oops! The digital storefront you're looking for doesn't exist. Maybe you made a mistake or the store has moved into the future.
                    https://revonex-backend.onrender.com
                </p>



                {/* Main CTA */}

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">

                    <motion.a

                        href="https://revonex-backend.onrender.com"

                        whileHover={{ scale: 1.05 }}

                        whileTap={{ scale: 0.95 }}

                        className="group px-8 py-4 bg-white text-black rounded-2xl font-bold flex items-center gap-3 transition-all hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]"

                    >

                        Visit revonex.store

                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />

                    </motion.a>



                    <motion.div

                        whileHover={{ scale: 1.05 }}

                        whileTap={{ scale: 0.95 }}

                    >

                        <Link

                            to="/"

                            className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-bold backdrop-blur-xl hover:bg-white/10 transition-all flex items-center gap-3"

                        >

                            Back to Home

                        </Link>

                    </motion.div>

                </div>



                {/* "Want your own?" Section */}

                <motion.div

                    initial={{ opacity: 0 }}

                    animate={{ opacity: 1 }}

                    transition={{ delay: 0.5 }}

                    className="mt-20 p-8 rounded-3xl bg-white/[0.02] border border-white/[0.05] backdrop-blur-sm"

                >

                    <h3 className="text-2xl font-bold mb-4">Want your own website for free?</h3>

                    <p className="text-gray-400 mb-8 max-w-lg mx-auto">

                        Join 2,000+ creators and launch your premium digital storefront in seconds. No coding required.

                    </p>



                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                        <div className="flex flex-col items-center gap-2">

                            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">

                                <Globe className="w-5 h-5 text-blue-400" />

                            </div>

                            <span className="text-sm font-medium">Custom Subdomain</span>

                        </div>

                        <div className="flex flex-col items-center gap-2">

                            <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">

                                <Zap className="w-5 h-5 text-purple-400" />

                            </div>

                            <span className="text-sm font-medium">Instant Setup</span>

                        </div>

                        <div className="flex flex-col items-center gap-2">

                            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">

                                <Shield className="w-5 h-5 text-green-400" />

                            </div>

                            <span className="text-sm font-medium">Secure Payments</span>

                        </div>

                    </div>



                    <a

                        href="https://revonex-backend.onrender.com"

                        className="mt-8 inline-block text-purple-400 font-bold hover:text-purple-300 transition-colors border-b border-purple-400/30 pb-1"

                    >

                        Get Started for Free at revonex.store

                    </a>

                </motion.div>

            </motion.div>



            {/* Footer Text */}

            <p className="absolute bottom-8 text-gray-600 text-sm tracking-widest uppercase">

                Powered by Revonex Digital

            </p>

        </div>

    );

};



export default StoreNotFound;

