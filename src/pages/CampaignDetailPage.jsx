import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft, TrendingUp, Eye, MousePointerClick, ShoppingCart,
    DollarSign, Pause, Play, Edit, RefreshCw, Calendar, Target,
    Facebook, Instagram, BarChart2, Activity, Settings, Users, Globe,
    TrendingDown, Target as TargetIcon, Zap, LineChart as LineChartIcon
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar
} from 'recharts';

const CampaignDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [campaign, setCampaign] = useState(null);
    const [timeSeries, setTimeSeries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeChart, setActiveChart] = useState('impressions');

    useEffect(() => {
        fetchCampaignDetails();
    }, [id]);

    const fetchCampaignDetails = async () => {
        try {
            const res = await api.get(`/api/ads/${id}/metrics`);
            setCampaign(res.data.data.campaign);
            setTimeSeries(res.data.data.timeSeries);
        } catch (error) {
            console.error(error);
            toast.error('Failed to load campaign details');
            navigate('/dashboard/ads');
        } finally {
            setLoading(false);
        }
    };

    const handlePause = async () => {
        setActionLoading(true);
        try {
            await api.put(`/api/ads/${id}/pause`);
            toast.success('Campaign paused successfully');
            fetchCampaignDetails();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to pause campaign');
        } finally {
            setActionLoading(false);
        }
    };

    const handleResume = async () => {
        setActionLoading(true);
        try {
            await api.put(`/api/ads/${id}/resume`);
            toast.success('Campaign resumed successfully');
            fetchCampaignDetails();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to resume campaign');
        } finally {
            setActionLoading(false);
        }
    };

    const handleSync = async () => {
        setSyncing(true);
        try {
            await api.post(`/api/ads/${id}/sync`);
            toast.success('Metrics synced successfully');
            fetchCampaignDetails();
        } catch (error) {
            toast.error('Failed to sync metrics');
        } finally {
            setSyncing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mb-4"></div>
                    <p className="text-gray-600 font-medium">Loading campaign details...</p>
                </div>
            </div>
        );
    }

    if (!campaign) return null;

    const getStatusColor = (status) => {
        const colors = {
            pending: 'bg-gradient-to-r from-yellow-500 to-amber-500',
            approved: 'bg-gradient-to-r from-green-500 to-emerald-500',
            running: 'bg-gradient-to-r from-blue-500 to-cyan-500',
            paused: 'bg-gradient-to-r from-orange-500 to-amber-500',
            completed: 'bg-gradient-to-r from-gray-500 to-gray-600',
            rejected: 'bg-gradient-to-r from-red-500 to-pink-500'
        };
        return colors[status] || colors.pending;
    };

    const getPlatformIcon = (platform) => {
        switch (platform?.toLowerCase()) {
            case 'facebook': return <Facebook className="w-6 h-6 text-blue-600" />;
            case 'instagram': return <Instagram className="w-6 h-6 text-pink-600" />;
            default: return <Globe className="w-6 h-6 text-gray-600" />;
        }
    };

    const totalBudget = campaign.budget.dailyBudget * campaign.budget.durationDays;
    const budgetRemaining = totalBudget - (campaign.analytics?.spend || 0);
    const budgetSpentPercent = ((campaign.analytics?.spend || 0) / totalBudget) * 100;

    // Calculate performance metrics
    const ctr = campaign.analytics?.impressions > 0 
        ? ((campaign.analytics?.clicks || 0) / campaign.analytics?.impressions * 100).toFixed(2)
        : 0;
    const cpc = campaign.analytics?.clicks > 0 
        ? ((campaign.analytics?.spend || 0) / campaign.analytics?.clicks).toFixed(2)
        : 0;
    const conversionRate = campaign.analytics?.clicks > 0
        ? ((campaign.analytics?.conversions || 0) / campaign.analytics?.clicks * 100).toFixed(2)
        : 0;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <Link
                            to="/dashboard/ads"
                            className="inline-flex items-center gap-3 px-4 py-2.5 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all text-gray-700 font-medium"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Back to Campaigns
                        </Link>
                        
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleSync}
                                disabled={syncing}
                                className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-all text-sm font-medium disabled:opacity-50"
                            >
                                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                                {syncing ? 'Syncing...' : 'Refresh Data'}
                            </button>

                            {campaign.status === 'running' && (
                                <button
                                    onClick={handlePause}
                                    disabled={actionLoading}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl hover:shadow-xl hover:scale-[1.02] transition-all font-medium disabled:opacity-50"
                                >
                                    <Pause className="w-5 h-5" />
                                    Pause Campaign
                                </button>
                            )}

                            {campaign.status === 'paused' && (
                                <button
                                    onClick={handleResume}
                                    disabled={actionLoading}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-xl hover:scale-[1.02] transition-all font-medium disabled:opacity-50"
                                >
                                    <Play className="w-5 h-5" />
                                    Resume Campaign
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white mb-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                                        {getPlatformIcon(campaign.platform)}
                                    </div>
                                    <span className={`px-4 py-2 rounded-xl font-bold text-sm ${getStatusColor(campaign.status)}`}>
                                        {campaign.status.toUpperCase()}
                                    </span>
                                </div>
                                <h1 className="text-4xl font-bold mb-2">
                                    {campaign.store?.storeName}
                                    {campaign.product && ` - ${campaign.product.name}`}
                                </h1>
                                <p className="text-blue-100 text-lg">Campaign Analytics & Performance Dashboard</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-blue-100 rounded-xl">
                                <Eye className="w-6 h-6 text-blue-600" />
                            </div>
                            <TrendingUp className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="text-gray-600 text-sm font-medium mb-1">Impressions</p>
                        <div className="text-3xl font-bold text-gray-900 mb-2">
                            {(campaign.analytics?.impressions || 0).toLocaleString()}
                        </div>
                        {campaign.performance?.cpm > 0 && (
                            <div className="text-sm text-blue-600 font-medium">
                                CPM: ₹{campaign.performance.cpm.toFixed(2)}
                            </div>
                        )}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-green-100 rounded-xl">
                                <MousePointerClick className="w-6 h-6 text-green-600" />
                            </div>
                            <TrendingUp className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="text-gray-600 text-sm font-medium mb-1">Clicks</p>
                        <div className="text-3xl font-bold text-gray-900 mb-2">
                            {(campaign.analytics?.clicks || 0).toLocaleString()}
                        </div>
                        {ctr > 0 && (
                            <div className="text-sm text-green-600 font-medium">
                                CTR: {ctr}%
                            </div>
                        )}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-purple-100 rounded-xl">
                                <ShoppingCart className="w-6 h-6 text-purple-600" />
                            </div>
                            <TrendingUp className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="text-gray-600 text-sm font-medium mb-1">Conversions</p>
                        <div className="text-3xl font-bold text-gray-900 mb-2">
                            {campaign.analytics?.conversions || 0}
                        </div>
                        {campaign.performance?.roas > 0 && (
                            <div className="text-sm text-purple-600 font-medium">
                                ROAS: {campaign.performance.roas.toFixed(2)}x
                            </div>
                        )}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg hover:shadow-xl transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-orange-100 rounded-xl">
                                <DollarSign className="w-6 h-6 text-orange-600" />
                            </div>
                            <TrendingDown className="w-5 h-5 text-red-500" />
                        </div>
                        <p className="text-gray-600 text-sm font-medium mb-1">Total Spend</p>
                        <div className="text-3xl font-bold text-gray-900 mb-2">
                            ₹{(campaign.analytics?.spend || 0).toLocaleString()}
                        </div>
                        <div className="text-sm text-orange-600 font-medium">
                            CPC: ₹{cpc}
                        </div>
                    </motion.div>
                </div>

                {/* Performance Metrics Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Budget Progress */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <DollarSign className="w-5 h-5 text-blue-600" />
                            </div>
                            Budget Status
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-600">Spent: ₹{(campaign.analytics?.spend || 0).toLocaleString()}</span>
                                    <span className="text-gray-600">Remaining: ₹{Math.max(budgetRemaining, 0).toLocaleString()}</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-1000"
                                        style={{ width: `${Math.min(budgetSpentPercent, 100)}%` }}
                                    />
                                </div>
                                <div className="text-sm text-gray-500 mt-2 text-center">
                                    {budgetSpentPercent.toFixed(1)}% of budget used
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                                <div className="text-center">
                                    <p className="text-sm text-gray-500">Daily Budget</p>
                                    <p className="text-xl font-bold text-gray-900">₹{campaign.budget.dailyBudget}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-sm text-gray-500">Duration</p>
                                    <p className="text-xl font-bold text-gray-900">{campaign.budget.durationDays} days</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Performance Metrics */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <Activity className="w-5 h-5 text-green-600" />
                            </div>
                            Performance Metrics
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Click-through Rate</span>
                                <span className="font-bold text-green-600">{ctr}%</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Cost per Click</span>
                                <span className="font-bold text-orange-600">₹{cpc}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Conversion Rate</span>
                                <span className="font-bold text-purple-600">{conversionRate}%</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Cost per Conversion</span>
                                <span className="font-bold text-red-600">
                                    ₹{campaign.analytics?.conversions > 0 
                                        ? ((campaign.analytics?.spend || 0) / campaign.analytics?.conversions).toFixed(2)
                                        : '0.00'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Campaign Details */}
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                        <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Settings className="w-5 h-5 text-purple-600" />
                            </div>
                            Campaign Details
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Platform</span>
                                <span className="font-medium capitalize flex items-center gap-2">
                                    {getPlatformIcon(campaign.platform)}
                                    {campaign.platform}
                                </span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Goal</span>
                                <span className="font-medium capitalize">{campaign.campaignGoal}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Account Mode</span>
                                <span className="font-medium capitalize">{campaign.adAccountMode}</span>
                            </div>
                            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                                <span className="text-gray-600">Start Date</span>
                                <span className="font-medium">
                                    {new Date(campaign.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Performance Chart */}
                {timeSeries.length > 0 && (
                    <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg mb-8">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-3">
                                <div className="p-2 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg">
                                    <LineChartIcon className="w-5 h-5 text-purple-600" />
                                </div>
                                Performance Timeline
                            </h3>
                            <div className="flex gap-2">
                                {['impressions', 'clicks', 'conversions', 'spend'].map(metric => (
                                    <button
                                        key={metric}
                                        onClick={() => setActiveChart(metric)}
                                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeChart === metric
                                                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {metric.charAt(0).toUpperCase() + metric.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={400}>
                            <AreaChart data={timeSeries}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis 
                                    dataKey="date" 
                                    fontSize={12}
                                    tick={{ fill: '#6B7280' }}
                                    axisLine={{ stroke: '#E5E7EB' }}
                                />
                                <YAxis 
                                    fontSize={12}
                                    tick={{ fill: '#6B7280' }}
                                    axisLine={{ stroke: '#E5E7EB' }}
                                />
                                <Tooltip 
                                    contentStyle={{ 
                                        borderRadius: '12px',
                                        border: '1px solid #E5E7EB',
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                    }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey={activeChart} 
                                    stroke="#8B5CF6" 
                                    fill="url(#colorGradient)" 
                                    strokeWidth={3}
                                    fillOpacity={0.3}
                                />
                                <defs>
                                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Targeting Section */}
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <TargetIcon className="w-5 h-5 text-red-600" />
                        </div>
                        Audience Targeting
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-gradient-to-br from-blue-50 to-white p-5 rounded-xl border border-blue-100">
                            <div className="flex items-center gap-3 mb-3">
                                <Globe className="w-5 h-5 text-blue-600" />
                                <p className="text-sm font-medium text-gray-700">Countries</p>
                            </div>
                            <p className="text-gray-900 font-bold">
                                {campaign.targeting.countries?.join(', ') || 'Global'}
                            </p>
                        </div>
                        
                        <div className="bg-gradient-to-br from-green-50 to-white p-5 rounded-xl border border-green-100">
                            <div className="flex items-center gap-3 mb-3">
                                <Users className="w-5 h-5 text-green-600" />
                                <p className="text-sm font-medium text-gray-700">Age Range</p>
                            </div>
                            <p className="text-gray-900 font-bold">
                                {campaign.targeting.ageMin} - {campaign.targeting.ageMax} years
                            </p>
                        </div>
                        
                        <div className="bg-gradient-to-br from-purple-50 to-white p-5 rounded-xl border border-purple-100">
                            <div className="flex items-center gap-3 mb-3">
                                <Users className="w-5 h-5 text-purple-600" />
                                <p className="text-sm font-medium text-gray-700">Gender</p>
                            </div>
                            <p className="text-gray-900 font-bold capitalize">
                                {campaign.targeting.gender || 'All'}
                            </p>
                        </div>
                        
                        <div className="bg-gradient-to-br from-orange-50 to-white p-5 rounded-xl border border-orange-100">
                            <div className="flex items-center gap-3 mb-3">
                                <Zap className="w-5 h-5 text-orange-600" />
                                <p className="text-sm font-medium text-gray-700">Interests</p>
                            </div>
                            <p className="text-gray-900 font-bold">
                                {campaign.targeting.interests || 'Broad'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CampaignDetailPage;
