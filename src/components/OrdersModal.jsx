import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Download, Copy, Calendar, MoreVertical,
    Eye, Share2, HelpCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getProductImages } from '../utils/imageHelpers';

const OrdersModal = ({
    isOpen,
    onClose,
    purchasedItems = [],
    onBrowseProducts,
    onRefresh
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                            <div className="flex items-center gap-4">
                                <div className="bg-blue-50 p-3 rounded-2xl">
                                    <Download className="w-6 h-6 text-blue-600" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Your Orders</h2>
                                    <p className="text-gray-600 text-sm">Access all your purchased products</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Stats Bar */}
                        <div className="px-6 py-4 bg-gray-50/50 flex items-center gap-6 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-sm font-medium text-gray-700">
                                    {purchasedItems.length} {purchasedItems.length === 1 ? 'Product' : 'Products'}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
                                <span className="text-sm font-medium text-gray-700">
                                    Last updated: {new Date().toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                            {purchasedItems.length === 0 ? (
                                <div className="text-center py-12 px-4">
                                    <div className="relative w-32 h-32 mx-auto mb-6">
                                        <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full"></div>
                                        <Download className="relative w-full h-full p-8 text-gray-400" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No purchases yet</h3>
                                    <p className="text-gray-600 max-w-md mx-auto mb-8">
                                        Explore our digital products and start building your collection
                                    </p>
                                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                        <button
                                            onClick={() => {
                                                onClose();
                                                if (onBrowseProducts) onBrowseProducts();
                                            }}
                                            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg transition-all hover:scale-105"
                                        >
                                            Browse Products
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {purchasedItems.map(item => {
                                        const hasCredentials = item.credentials && Object.entries(item.credentials).length > 0;
                                        const isNew = new Date(item.purchaseDate).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000;

                                        return (
                                            <motion.div
                                                key={item._id || item.productId}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="group relative bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all overflow-hidden flex flex-col"
                                            >
                                                {/* New badge */}
                                                {isNew && (
                                                    <div className="absolute top-3 left-3 z-10">
                                                        <span className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold rounded-full shadow">
                                                            NEW
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Product Image */}
                                                <div className="relative h-48 overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 flex-shrink-0">
                                                    <img
                                                        src={getProductImages(item.images)[0] || 'https://via.placeholder.com/400x200'}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                                                </div>

                                                {/* Product Info */}
                                                <div className="p-5 flex flex-col flex-1">
                                                    <div className="flex items-start justify-between mb-3">
                                                        <div>
                                                            <h4 className="font-bold text-lg text-gray-900 mb-1 line-clamp-1">
                                                                {item.name}
                                                            </h4>
                                                            <div className="flex items-center gap-2">
                                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                                <p className="text-sm text-gray-600">
                                                                    Purchased: {item.purchaseDate instanceof Date ? item.purchaseDate.toLocaleDateString('en-US', {
                                                                        month: 'short',
                                                                        day: 'numeric',
                                                                        year: 'numeric'
                                                                    }) : 'Recently'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-col items-end">
                                                            {item.price && (
                                                                <span className="text-lg font-bold text-gray-900">
                                                                    {item.currencyPreference === 'USD' || item.currency === 'USD' ? '$' : '₹'}
                                                                    {parseFloat(item.price || 0).toFixed(2)}
                                                                </span>
                                                            )}
                                                            <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded">
                                                                ✓ Purchased
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Credentials Section */}
                                                    {hasCredentials && (
                                                        <div className="mb-4 bg-gray-50 rounded-lg p-3 border border-gray-100">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500">Credentials</h5>
                                                                <button
                                                                    onClick={() => {
                                                                        const allCreds = Object.entries(item.credentials)
                                                                            .map(([k, v]) => `${k}: ${v}`)
                                                                            .join('\n');
                                                                        navigator.clipboard.writeText(allCreds);
                                                                        toast.success('All credentials copied!');
                                                                    }}
                                                                    className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                                                                >
                                                                    <Copy className="w-3 h-3" /> Copy All
                                                                </button>
                                                            </div>
                                                            <div className="space-y-2">
                                                                {Object.entries(item.credentials).map(([key, value]) => (
                                                                    <div key={key} className="flex items-center gap-2 bg-white rounded border border-gray-200 p-1.5 shadow-sm">
                                                                        <span className="text-xs font-medium text-gray-500 min-w-[60px] uppercase">{key}:</span>
                                                                        <code className="flex-1 text-xs font-mono text-gray-800 truncate select-all">
                                                                            {value}
                                                                        </code>
                                                                        <button
                                                                            onClick={() => {
                                                                                navigator.clipboard.writeText(value);
                                                                                toast.success(`${key} copied!`);
                                                                            }}
                                                                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                                                                            title={`Copy ${key}`}
                                                                        >
                                                                            <Copy className="w-3 h-3 text-gray-400 hover:text-blue-500" />
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Action Buttons */}
                                                    <div className="flex gap-2 mt-auto pt-4 border-t border-gray-100">
                                                        <a
                                                            href={item.downloadUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-lg flex items-center justify-center gap-2 font-bold text-sm hover:bg-gray-800 transition-all hover:shadow-lg"
                                                        >
                                                            <Download className="w-4 h-4" />
                                                            <span>Download</span>
                                                        </a>

                                                        {/* Additional Actions Dropdown */}
                                                        <div className="relative group/actions">
                                                            <button className="px-3 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                                                                <MoreVertical className="w-4 h-4" />
                                                            </button>
                                                            <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 opacity-0 invisible group-hover/actions:opacity-100 group-hover/actions:visible transition-all z-20 overflow-hidden transform origin-bottom-right">
                                                                <button
                                                                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 text-sm font-medium text-gray-700"
                                                                >
                                                                    <Eye className="w-4 h-4 text-gray-400" /> View Details
                                                                </button>
                                                                <button
                                                                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 text-sm font-medium text-gray-700"
                                                                >
                                                                    <Share2 className="w-4 h-4 text-gray-400" /> Share
                                                                </button>
                                                                <div className="h-px bg-gray-100 mx-3"></div>
                                                                <button
                                                                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 text-sm font-medium text-red-600"
                                                                >
                                                                    <HelpCircle className="w-4 h-4 text-red-400" /> Report Issue
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {purchasedItems.length > 0 && (
                            <div className="bg-gray-50 border-t border-gray-200 p-4 sticky bottom-0 z-10">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-gray-500">
                                        Need help? <a href="#" className="text-blue-600 hover:text-blue-700 font-bold">Contact Support</a>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors text-sm font-bold">
                                            Export History
                                        </button>
                                        <button
                                            onClick={() => onRefresh && onRefresh()}
                                            className="px-4 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg transition-colors text-sm font-bold"
                                        >
                                            Refresh List
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default OrdersModal;
