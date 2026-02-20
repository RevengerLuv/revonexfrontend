import React from 'react';
import { motion } from 'framer-motion';
import { Settings, Clock, AlertTriangle } from 'lucide-react';

const MaintenancePage = ({ storeName }) => {
    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="relative mb-8 inline-block"
                >
                    <div className="absolute inset-0 bg-yellow-500/20 rounded-full blur-xl animate-pulse"></div>
                    <div className="relative w-24 h-24 bg-gray-900 rounded-full border border-yellow-500/30 flex items-center justify-center mx-auto">
                        <AlertTriangle className="w-12 h-12 text-yellow-500" />
                    </div>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-3xl font-bold text-white mb-4"
                >
                    Under Maintenance
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-gray-400 mb-8"
                >
                    {storeName || 'This store'} is currently undergoing scheduled maintenance.
                    We'll be back shortly. Thank you for your patience.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 rounded-full border border-gray-800 text-sm text-gray-500"
                >
                    <Clock className="w-4 h-4" />
                    <span>Expected back soon</span>
                </motion.div>
            </div>
        </div>
    );
};

export default MaintenancePage;
