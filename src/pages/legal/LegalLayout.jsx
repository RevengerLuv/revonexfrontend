import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

const LegalLayout = ({ title, lastUpdated, children }) => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen bg-gray-950 text-gray-300 py-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
                        {title}
                    </h1>
                    {lastUpdated && (
                        <p className="text-gray-500 mb-12">Last Updated: {lastUpdated}</p>
                    )}

                    <div className="prose prose-invert prose-purple max-w-none space-y-8">
                        {children}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default LegalLayout;
