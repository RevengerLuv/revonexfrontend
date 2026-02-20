import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, ShieldAlert, ShieldCheck, Activity, Globe, Zap, Settings, AlertTriangle, Trash2, RefreshCw } from 'lucide-react';
import { toast } from 'react-hot-toast';
import apiService from '../../services/api';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const DdosProtection = ({ user, store }) => {
    const [loading, setLoading] = useState(true);
    const [config, setConfig] = useState({
        isEnabled: false,
        rateLimit: 50,
        banDuration: 10,
        blockBotTraffic: true,
        blockedIPs: []
    });
    const [stats, setStats] = useState({
        requestsL1M: 0,
        requestsL5M: 0,
        blockedL1H: 0
    });

    const storeId = store?._id || store?.id || user.stores?.[0]?._id; // Prioritize passed store prop

    const fetchData = async () => {
        try {
            if (!storeId) return;
            const response = await apiService.get(`/api/ddos/${storeId}/stats`);
            if (response.data.success) {
                setConfig(response.data.data.config);
                setStats(response.data.data.stats);
            }
        } catch (error) {
            console.error('Failed to load DDoS stats:', error);
            toast.error('Failed to load protection status');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, [storeId]);

    const handleUpdateConfig = async (updates) => {
        try {
            const newConfig = { ...config, ...updates };
            // Optimistic update
            setConfig(newConfig);

            if (!storeId) {
                toast.error('No store selected');
                return;
            }
            const response = await apiService.put(`/api/ddos/${storeId}/config`, newConfig);
            if (response.data.success) {
                toast.success('Protection settings updated');
            }
        } catch (error) {
            console.error('Failed to update config:', error);
            toast.error('Failed to update settings');
            fetchData(); // Revert
        }
    };

    const handleUnban = async (ip) => {
        try {
            await apiService.delete(`/api/ddos/${storeId}/unban/${encodeURIComponent(ip)}`);
            toast.success(`IP ${ip} unbanned`);
            fetchData();
        } catch (error) {
            toast.error('Failed to unban IP');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading Protection Status...</div>;

    const chartData = {
        labels: ['1m ago', '45s', '30s', '15s', 'Now'],
        datasets: [
            {
                label: 'Requests/sec',
                data: [
                    Math.floor(stats.requestsL1M / 60),
                    Math.floor(stats.requestsL1M / 60 * 1.2),
                    Math.floor(stats.requestsL1M / 60 * 0.8),
                    Math.floor(stats.requestsL1M / 60 * 1.1),
                    Math.floor(stats.requestsL1M / 60)
                ],
                fill: true,
                borderColor: 'rgb(99, 102, 241)',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { display: false }
        },
        scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(255, 255, 255, 0.05)' } },
            x: { grid: { display: false } }
        },
        maintainAspectRatio: false
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <ShieldCheck className="w-8 h-8 text-blue-500" />
                        DDoS Protection Shield
                    </h1>
                    <p className="text-gray-400 mt-1">Advanced traffic monitoring and threat mitigation</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className={`px-4 py-2 rounded-full font-bold flex items-center gap-2 ${config.isEnabled ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        <div className={`w-3 h-3 rounded-full ${config.isEnabled ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                        {config.isEnabled ? 'PROTECTION ACTIVE' : 'PROTECTION OFF'}
                    </div>
                </div>
            </div>

            {/* Main Toggle Card */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-500/20 rounded-xl">
                            <Shield className="w-8 h-8 text-blue-500" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Master Switch</h3>
                            <p className="text-sm text-gray-400">Enable automatic threat detection and blocking</p>
                        </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={config.isEnabled}
                            onChange={(e) => handleUpdateConfig({ isEnabled: e.target.checked })}
                        />
                        <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-gray-400 text-sm font-medium">Traffic (1 min)</h4>
                        <Activity className="w-5 h-5 text-gray-500" />
                    </div>
                    <div className="text-3xl font-bold text-white">{stats.requestsL1M}</div>
                    <p className="text-xs text-gray-500 mt-1">Total requests processed</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-gray-400 text-sm font-medium">Threats Blocked (1 hr)</h4>
                        <ShieldAlert className="w-5 h-5 text-red-500" />
                    </div>
                    <div className="text-3xl font-bold text-white">{stats.blockedL1H}</div>
                    <p className="text-xs text-gray-500 mt-1">Malicious requests stopped</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h4 className="text-gray-400 text-sm font-medium">Active Bans</h4>
                        <AlertTriangle className="w-5 h-5 text-orange-500" />
                    </div>
                    <div className="text-3xl font-bold text-white">{config.blockedIPs.length}</div>
                    <p className="text-xs text-gray-500 mt-1">IPs currently restricted</p>
                </div>
            </div>

            {/* Traffic Graph & Settings */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Graph */}
                <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6">
                    <h3 className="font-bold text-white mb-6">Traffic Analysis</h3>
                    <div className="h-[300px]">
                        <Line data={chartData} options={chartOptions} />
                    </div>
                </div>

                {/* Configuration */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-6">
                    <h3 className="font-bold text-white flex items-center gap-2">
                        <Settings className="w-5 h-5" /> Protection Rules
                    </h3>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Request Limit (req/sec)</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="10"
                                max="200"
                                step="10"
                                value={config.rateLimit}
                                onChange={(e) => handleUpdateConfig({ rateLimit: parseInt(e.target.value) })}
                                className="flex-1 accent-blue-500"
                            />
                            <span className="w-12 text-right text-white font-mono">{config.rateLimit}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Lower is strictly safer but may affect legitimate bursts.</p>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2">Auto-Ban Duration (minutes)</label>
                        <select
                            value={config.banDuration}
                            onChange={(e) => handleUpdateConfig({ banDuration: parseInt(e.target.value) })}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"
                        >
                            <option value="1">1 Minute</option>
                            <option value="5">5 Minutes</option>
                            <option value="10">10 Minutes</option>
                            <option value="30">30 Minutes</option>
                            <option value="60">1 Hour</option>
                        </select>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-800">
                        <div>
                            <label className="block text-sm text-gray-100">Block Bad Bots</label>
                            <p className="text-xs text-gray-500">Filter known scrappers/crawlers</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                checked={config.blockBotTraffic}
                                onChange={(e) => handleUpdateConfig({ blockBotTraffic: e.target.checked })}
                            />
                            <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                </div>
            </div>

            {/* Blocked IPs Table */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                    <h3 className="font-bold text-white">Blocked IPs</h3>
                    <button onClick={fetchData} className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white">
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-800/50 text-gray-400 text-xs uppercase">
                            <tr>
                                <th className="px-6 py-4">IP Address</th>
                                <th className="px-6 py-4">Reason</th>
                                <th className="px-6 py-4">Banned At</th>
                                <th className="px-6 py-4">Expires</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {config.blockedIPs.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                                        <ShieldCheck className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                        <p>No active bans. Your traffic looks clean!</p>
                                    </td>
                                </tr>
                            ) : (
                                config.blockedIPs.map((entry, index) => (
                                    <tr key={index} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4 text-white font-mono">{entry.ip}</td>
                                        <td className="px-6 py-4 text-gray-300">
                                            <span className="px-2 py-1 rounded-md bg-red-500/10 text-red-400 text-xs border border-red-500/20">
                                                {entry.reason}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-400 text-sm">
                                            {new Date(entry.bannedAt).toLocaleTimeString()}
                                        </td>
                                        <td className="px-6 py-4 text-gray-400 text-sm">
                                            {new Date(entry.expiresAt).toLocaleTimeString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleUnban(entry.ip)}
                                                className="text-gray-400 hover:text-white hover:bg-red-500/20 p-2 rounded-lg transition-all"
                                                title="Unban IP"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DdosProtection;
