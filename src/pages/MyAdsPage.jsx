import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    TrendingUp, Eye, Pause, Play, Calendar, DollarSign,
    MousePointerClick, ShoppingCart, BarChart3, RefreshCw,
    Search, Filter, Plus, Copy
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const MyAdsPage = () => {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, pending, approved, running, paused, completed
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async (filters = {}) => {
        try {
            setLoading(true);
            // Merge current filters with new ones
            const queryParams = new URLSearchParams({
                status: filter === 'all' ? undefined : filter,
                ...filters
            });

            // Remove undefined/null/all values
            Array.from(queryParams.keys()).forEach(key => {
                if (queryParams.get(key) === 'all' || queryParams.get(key) === 'undefined') {
                    queryParams.delete(key);
                }
            });

            const res = await api.get(`/api/ads/my-ads?${queryParams.toString()}`);
            setCampaigns(res.data.data || []);
        } catch (error) {
            // console.error(error);
            // toast.error('Failed to load campaigns');
            // Silent fail for smooth UX while typing
        } finally {
            setLoading(false);
        }
    };

    const handleDuplicate = async (campaignId) => {
        if (!window.confirm('Are you sure you want to duplicate this campaign?')) return;

        const toastId = toast.loading('Duplicating campaign...');
        try {
            await api.post(`/api/ads/${campaignId}/duplicate`);
            toast.success('Campaign duplicated successfully', { id: toastId });
            fetchCampaigns();
        } catch (error) {
            console.error(error);
            toast.error('Failed to duplicate campaign', { id: toastId });
        }
    };

    // Calculate summary stats
    const stats = {
        total: campaigns.length,
        active: campaigns.filter(c => c.status === 'running').length,
        totalSpend: campaigns.reduce((sum, c) => sum + (c.analytics?.spend || 0), 0),
        totalConversions: campaigns.reduce((sum, c) => sum + (c.analytics?.conversions || 0), 0)
    };

    // Filter campaigns
    const filteredCampaigns = campaigns.filter(campaign => {
        const matchesFilter = filter === 'all' || campaign.status === filter;
        const matchesSearch = campaign.store?.storeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            campaign.product?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusColor = (status) => {
        const colors = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            approved: 'bg-green-100 text-green-800 border-green-200',
            running: 'bg-blue-100 text-blue-800 border-blue-200',
            paused: 'bg-orange-100 text-orange-800 border-orange-200',
            completed: 'bg-gray-100 text-gray-800 border-gray-200',
            rejected: 'bg-red-100 text-red-800 border-red-200'
        };
        return colors[status] || colors.pending;
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Ad Campaigns</h1>
                        <p className="text-gray-600 mt-1">Manage and track your advertising campaigns</p>
                    </div>
                    <Link
                        to="/dashboard/ads/create"
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition shadow-sm"
                    >
                        <Plus className="w-5 h-5" />
                        Create Campaign
                    </Link>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Total Campaigns</span>
                            <BarChart3 className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Active Campaigns</span>
                            <TrendingUp className="w-5 h-5 text-green-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.active}</div>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Total Spend</span>
                            <DollarSign className="w-5 h-5 text-purple-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">₹{stats.totalSpend.toLocaleString()}</div>
                    </div>

                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-600 text-sm">Conversions</span>
                            <ShoppingCart className="w-5 h-5 text-orange-600" />
                        </div>
                        <div className="text-3xl font-bold text-gray-900">{stats.totalConversions}</div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm mb-6">
                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                            {/* Search */}
                            <div className="relative flex-1 w-full md:w-auto">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search campaigns..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            {/* Sort */}
                            <select
                                className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                onChange={(e) => fetchCampaigns({ sort: e.target.value })}
                            >
                                <option value="createdAt_desc">Newest First</option>
                                <option value="createdAt_asc">Oldest First</option>
                                <option value="spend_desc">Highest Spend</option>
                                <option value="roas_desc">Highest ROAS</option>
                                <option value="conversions_desc">Most Conversions</option>
                            </select>
                        </div>

                        <div className="flex flex-wrap gap-4 items-center">
                            {/* Status Filter */}
                            <div className="flex gap-2 flex-wrap">
                                {['all', 'pending', 'approved', 'running', 'paused', 'completed'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => {
                                            setFilter(status);
                                            fetchCampaigns({ status });
                                        }}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition ${filter === status
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>

                            {/* Platform Filter */}
                            <select
                                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                                onChange={(e) => fetchCampaigns({ platform: e.target.value })}
                            >
                                <option value="all">All Platforms</option>
                                <option value="facebook">Facebook</option>
                                <option value="instagram">Instagram</option>
                            </select>

                            {/* Goal Filter */}
                            <select
                                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm"
                                onChange={(e) => fetchCampaigns({ goal: e.target.value })}
                            >
                                <option value="all">All Goals</option>
                                <option value="traffic">Traffic</option>
                                <option value="conversions">Conversions</option>
                                <option value="sales">Sales</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Campaigns List */}
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                ) : filteredCampaigns.length === 0 ? (
                    <div className="bg-white rounded-xl p-12 text-center border border-gray-200">
                        <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No campaigns found</h3>
                        <p className="text-gray-600 mb-6">
                            {searchTerm || filter !== 'all'
                                ? 'Try adjusting your filters'
                                : 'Create your first ad campaign to get started'}
                        </p>
                        {!searchTerm && filter === 'all' && (
                            <Link
                                to="/dashboard/ads/create"
                                className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                            >
                                <Plus className="w-5 h-5" />
                                Create Your First Campaign
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredCampaigns.map((campaign) => (
                            <motion.div
                                key={campaign._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-md transition"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                    {/* Campaign Info */}
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {campaign.store?.storeName}
                                                {campaign.product && ` - ${campaign.product.name}`}
                                            </h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(campaign.status)}`}>
                                                {campaign.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-gray-600">
                                            <span className="capitalize">{campaign.platform}</span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {campaign.budget.durationDays} days
                                            </span>
                                            <span>•</span>
                                            <span className="flex items-center gap-1">
                                                <DollarSign className="w-4 h-4" />
                                                ₹{campaign.budget.dailyBudget}/day
                                            </span>
                                        </div>
                                    </div>

                                    {/* Metrics */}
                                    {campaign.status === 'running' && campaign.analytics && (
                                        <div className="grid grid-cols-3 gap-4 lg:gap-6">
                                            <div className="text-center">
                                                <div className="text-xs text-gray-600 mb-1">Impressions</div>
                                                <div className="text-lg font-semibold">{campaign.analytics.impressions.toLocaleString()}</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-xs text-gray-600 mb-1">Clicks</div>
                                                <div className="text-lg font-semibold">{campaign.analytics.clicks.toLocaleString()}</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-xs text-gray-600 mb-1">Conversions</div>
                                                <div className="text-lg font-semibold">{campaign.analytics.conversions}</div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleDuplicate(campaign._id)}
                                            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                            title="Duplicate Campaign"
                                        >
                                            <Copy className="w-4 h-4" />
                                        </button>
                                        <Link
                                            to={`/dashboard/ads/${campaign._id}`}
                                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                                        >
                                            <Eye className="w-4 h-4" />
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyAdsPage;
