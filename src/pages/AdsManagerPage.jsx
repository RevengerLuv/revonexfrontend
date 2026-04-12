import React from 'react';
import AdsManager from '../components/ads/AdsManager';
import { Rocket, Target, TrendingUp } from 'lucide-react';

const AdsManagerPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white mb-6">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                <Rocket className="w-8 h-8" />
                            </div>
                            <div>
                                <h1 className="text-4xl font-bold">Ads Manager</h1>
                                <p className="text-blue-100 text-lg mt-2">
                                    Create and manage high-performance Meta (Facebook & Instagram) ad campaigns
                                </p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <Target className="w-5 h-5" />
                                    <h3 className="font-bold">Smart Targeting</h3>
                                </div>
                                <p className="text-sm text-blue-100">Reach your ideal audience with precision</p>
                            </div>
                            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <TrendingUp className="w-5 h-5" />
                                    <h3 className="font-bold">Real-time Analytics</h3>
                                </div>
                                <p className="text-sm text-blue-100">Track performance and optimize campaigns</p>
                            </div>
                            <div className="bg-white/10 p-4 rounded-xl backdrop-blur-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <Rocket className="w-5 h-5" />
                                    <h3 className="font-bold">AI Optimization</h3>
                                </div>
                                <p className="text-sm text-blue-100">Automated optimization for best results</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ads Manager Component */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                    <AdsManager />
                </div>
            </div>
        </div>
    );
};

export default AdsManagerPage;
