import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Users, TrendingUp, CheckCircle, Clock,
    BarChart3, PieChart, Calendar, Award
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api from '../../../services/api';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
);

const StaffAnalytics = ({ storeId }) => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        fetchAnalytics();
    }, [storeId]);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            // In a real app, we'd have a specific analytics endpoint
            // For now, we'll fetch general store staff data and aggregate
            const response = await api.get(`/api/staff/stores/${storeId}/staff`);
            if (response.data.success) {
                // Mocking some aggregation since we don't have a dedicated analytics endpoint yet
                const staff = response.data.staff;
                const totalStaff = staff.length;
                const activeStaff = staff.filter(s => s.status === 'active').length;
                const avgPerformance = staff.reduce((acc, s) => acc + (s.metrics?.performanceScore || 0), 0) / (totalStaff || 1);

                setStats({
                    totalStaff,
                    activeStaff,
                    avgPerformance: Math.round(avgPerformance),
                    taskCompletionRate: 85, // Mocked
                    attendanceRate: 92, // Mocked
                    performanceData: {
                        labels: staff.map(s => s.name),
                        datasets: [{
                            label: 'Performance Score',
                            data: staff.map(s => s.metrics?.performanceScore || 0),
                            backgroundColor: 'rgba(147, 51, 234, 0.5)',
                            borderColor: 'rgb(147, 51, 234)',
                            borderWidth: 1
                        }]
                    },
                    roleDistribution: {
                        labels: ['Admins', 'Managers', 'Sales', 'Support'],
                        datasets: [{
                            data: [2, 4, 12, 5],
                            backgroundColor: [
                                'rgba(239, 68, 68, 0.6)',
                                'rgba(245, 158, 11, 0.6)',
                                'rgba(59, 130, 246, 0.6)',
                                'rgba(16, 185, 129, 0.6)'
                            ],
                            borderWidth: 0
                        }]
                    }
                });
            }
        } catch (error) {
            console.error('Analytics fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="text-gray-400">Loading analytics...</div>;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Avg Performance', value: `${stats?.avgPerformance}%`, icon: Award, color: 'text-purple-400', bg: 'bg-purple-400/10' },
                    { label: 'Task Completion', value: `${stats?.taskCompletionRate}%`, icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10' },
                    { label: 'Avg Attendance', value: `${stats?.attendanceRate}%`, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                    { label: 'Total Active', value: stats?.activeStaff, icon: Users, color: 'text-pink-400', bg: 'bg-pink-400/10' },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-gray-800/20 border border-gray-800 p-6 rounded-2xl"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${stat.bg}`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-400">{stat.label}</p>
                                <p className="text-2xl font-bold text-white">{stat.value}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-800/20 border border-gray-800 p-6 rounded-2xl">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-purple-400" />
                        Team Performance
                    </h3>
                    <div className="h-64">
                        <Bar
                            data={stats.performanceData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } },
                                scales: {
                                    y: { beginAtZero: true, max: 100, grid: { color: 'rgba(255,255,255,0.05)' } },
                                    x: { grid: { display: false } }
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="bg-gray-800/20 border border-gray-800 p-6 rounded-2xl">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <PieChart className="w-5 h-5 text-pink-400" />
                        Role Distribution
                    </h3>
                    <div className="h-64 flex items-center justify-center">
                        <Doughnut
                            data={stats.roleDistribution}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        position: 'right',
                                        labels: { color: '#9ca3af' }
                                    }
                                },
                                cutout: '70%'
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StaffAnalytics;
