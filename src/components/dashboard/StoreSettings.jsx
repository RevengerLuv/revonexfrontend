import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, AlertTriangle, CreditCard, Lock, Globe, CheckCircle, Loader, Shield, DollarSign } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const StoreSettings = ({ onUpdate }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        maintenanceMode: false,
        paymentSettings: {
            enableVip: true,
            enableUpi: true,
            enableCrypto: false
        },
        paymentGateways: {
            nowpayments: { apiKey: '', ipnSecret: '' },
            razorpay: { keyId: '', keySecret: '' },
            paypal: { clientId: '', clientSecret: '' }
        }
    });

    useEffect(() => {
        const fetchGlobalSettings = async () => {
            try {
                const response = await api.get('/api/profile');
                if (response.data.success && response.data.user) {
                    const user = response.data.user;
                    setFormData({
                        maintenanceMode: user.globalSettings?.maintenanceMode || false,
                        paymentSettings: {
                            enableVip: user.globalSettings?.paymentSettings?.enableVip !== undefined ? user.globalSettings.paymentSettings.enableVip : true,
                            enableUpi: user.globalSettings?.paymentSettings?.enableUpi !== undefined ? user.globalSettings.paymentSettings.enableUpi : true,
                            enableCrypto: user.globalSettings?.paymentSettings?.enableCrypto !== undefined ? user.globalSettings.paymentSettings.enableCrypto : false
                        },
                        paymentGateways: user.paymentGateways || {
                            nowpayments: { apiKey: '', ipnSecret: '' },
                            razorpay: { keyId: '', keySecret: '' },
                            paypal: { clientId: '', clientSecret: '' }
                        }
                    });
                }
            } catch (error) {
                console.error('Failed to fetch global settings:', error);
            }
        };

        fetchGlobalSettings();
    }, []);

    const handleToggle = (key) => {
        setFormData(prev => ({
            ...prev,
            paymentSettings: {
                ...prev.paymentSettings,
                [key]: !prev.paymentSettings[key]
            }
        }));
    };

    const handleGatewayChange = (gateway, field, value) => {
        setFormData(prev => ({
            ...prev,
            paymentGateways: {
                ...prev.paymentGateways,
                [gateway]: {
                    ...prev.paymentGateways[gateway],
                    [field]: value
                }
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const globalSettings = {
                maintenanceMode: formData.maintenanceMode,
                paymentSettings: {
                    enableVip: formData.enableVip,
                    enableUpi: formData.enableUpi,
                    enableCrypto: formData.enableCrypto
                }
            };

            const response = await api.put('/api/profile/settings', {
                globalSettings,
                paymentGateways: formData.paymentGateways
            });

            if (response.data.success) {
                toast.success('Global account settings updated successfully');
                // We might need to refresh user context here if needed
            }
        } catch (error) {
            console.error('Failed to update settings:', error);
            toast.error('Failed to update settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Store Settings</h1>
                    <p className="text-gray-400">Manage your store's availability and payment methods</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    disabled={loading}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl font-medium text-white shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all flex items-center gap-2"
                >
                    {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save Changes
                </motion.button>
            </div>

            {/* Maintenance Mode Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-2xl p-6 overflow-hidden relative"
            >
                <div className="absolute top-0 right-0 p-6 opacity-10">
                    <Lock className="w-24 h-24 text-white" />
                </div>

                <div className="flex items-start gap-4 relative z-10">
                    <div className={`p-3 rounded-xl ${formData.maintenanceMode ? 'bg-orange-500/20 text-orange-400' : 'bg-green-500/20 text-green-400'}`}>
                        {formData.maintenanceMode ? <AlertTriangle className="w-6 h-6" /> : <Globe className="w-6 h-6" />}
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-2">Maintenance Mode</h3>
                        <p className="text-gray-400 mb-4 max-w-2xl">
                            When enabled, your store will be inaccessible to customers and will show a "Under Maintenance" page.
                            Use this when you are updating your inventory or design.
                        </p>

                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={formData.maintenanceMode}
                                onChange={() => {
                                    setFormData(prev => ({
                                        ...prev,
                                        maintenanceMode: !prev.maintenanceMode
                                    }));
                                }}
                            />
                            <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                            <span className="ml-3 text-sm font-medium text-gray-300">
                                {formData.maintenanceMode ? 'Maintenance Mode Enabled' : 'Store is Live'}
                            </span>
                        </label>
                    </div>
                </div>
            </motion.div>

            {/* Payment Settings Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-2xl p-6"
            >
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
                        <CreditCard className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Payment Methods</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* VIP Card Toggle */}
                    <div className="p-4 rounded-xl border border-gray-800 bg-black/20 hover:border-gray-700 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-yellow-400" />
                                <span className="font-medium text-white">VIP Card</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={formData.paymentSettings.enableVip}
                                    onChange={() => handleToggle('enableVip')}
                                />
                                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-500"></div>
                            </label>
                        </div>
                        <p className="text-xs text-gray-400">Allow customers to pay using their Revonex VIP Balance.</p>
                    </div>

                    {/* UPI/Netbanking Toggle */}
                    <div className="p-4 rounded-xl border border-gray-800 bg-black/20 hover:border-gray-700 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-green-400" />
                                <span className="font-medium text-white">UPI / Netbanking</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={formData.paymentSettings.enableUpi}
                                    onChange={() => handleToggle('enableUpi')}
                                />
                                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                            </label>
                        </div>
                        <p className="text-xs text-gray-400">Enable standard payment gateways like UPI/INR.</p>
                    </div>

                    {/* Crypto Toggle */}
                    <div className="p-4 rounded-xl border border-gray-800 bg-black/20 hover:border-gray-700 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center text-white text-[10px] font-bold">₿</div>
                                <span className="font-medium text-white">Crypto</span>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={formData.paymentSettings.enableCrypto}
                                    onChange={() => handleToggle('enableCrypto')}
                                />
                                <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
                            </label>
                        </div>
                        <p className="text-xs text-gray-400">Accept payments in Bitcoin, Ethereum, and other cryptocurrencies.</p>
                    </div>
                </div>
            </motion.div>

            {/* Payment Gateways Configuration Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-2xl p-6"
            >
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                        <Lock className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">Payment Gateway Configuration</h3>
                </div>

                <div className="space-y-6">
                    {/* Razorpay Config */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <span className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-[10px] text-white">R</span>
                            Razorpay Settings
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Key ID</label>
                                <input
                                    type="text"
                                    value={formData.paymentGateways?.razorpay?.keyId || ''}
                                    onChange={(e) => handleGatewayChange('razorpay', 'keyId', e.target.value)}
                                    className="w-full bg-black/30 border border-gray-800 rounded-lg px-4 py-2 text-sm text-white focus:border-blue-500 transition-colors"
                                    placeholder="rzp_live_..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Key Secret</label>
                                <input
                                    type="password"
                                    value={formData.paymentGateways?.razorpay?.keySecret || ''}
                                    onChange={(e) => handleGatewayChange('razorpay', 'keySecret', e.target.value)}
                                    className="w-full bg-black/30 border border-gray-800 rounded-lg px-4 py-2 text-sm text-white focus:border-blue-500 transition-colors"
                                    placeholder="••••••••••••"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-gray-800 shadow-sm"></div>

                    {/* NOWPayments Config */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <span className="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center text-[10px] text-white">N</span>
                            NOWPayments Settings
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">API Key</label>
                                <input
                                    type="text"
                                    value={formData.paymentGateways?.nowpayments?.apiKey || ''}
                                    onChange={(e) => handleGatewayChange('nowpayments', 'apiKey', e.target.value)}
                                    className="w-full bg-black/30 border border-gray-800 rounded-lg px-4 py-2 text-sm text-white focus:border-blue-500 transition-colors"
                                    placeholder="API Key"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">IPN Secret</label>
                                <input
                                    type="password"
                                    value={formData.paymentGateways?.nowpayments?.ipnSecret || ''}
                                    onChange={(e) => handleGatewayChange('nowpayments', 'ipnSecret', e.target.value)}
                                    className="w-full bg-black/30 border border-gray-800 rounded-lg px-4 py-2 text-sm text-white focus:border-blue-500 transition-colors"
                                    placeholder="••••••••••••"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-gray-800 shadow-sm"></div>

                    {/* PayPal Config */}
                    <div className="space-y-4">
                        <h4 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <span className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center text-[10px] text-white">P</span>
                            PayPal Settings
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Client ID</label>
                                <input
                                    type="text"
                                    value={formData.paymentGateways?.paypal?.clientId || ''}
                                    onChange={(e) => handleGatewayChange('paypal', 'clientId', e.target.value)}
                                    className="w-full bg-black/30 border border-gray-800 rounded-lg px-4 py-2 text-sm text-white focus:border-blue-500 transition-colors"
                                    placeholder="Client ID"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-500 mb-1">Client Secret</label>
                                <input
                                    type="password"
                                    value={formData.paymentGateways?.paypal?.clientSecret || ''}
                                    onChange={(e) => handleGatewayChange('paypal', 'clientSecret', e.target.value)}
                                    className="w-full bg-black/30 border border-gray-800 rounded-lg px-4 py-2 text-sm text-white focus:border-blue-500 transition-colors"
                                    placeholder="••••••••••••"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default StoreSettings;
