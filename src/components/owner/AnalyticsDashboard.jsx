import React, { useState, useEffect } from 'react';
import {
    Users, Store, ShoppingCart, TrendingUp, AlertCircle,
    Clock, CheckCircle, Smartphone, Globe, Shield, Activity
} from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const AnalyticsDashboard = () => {
    const [data, setData] = useState({
        recentUsers: [],
        recentStores: [],
        recentOrders: [],
        overview: {
            totalUsers: 0,
            totalStores: 0,
            totalOrders: 0,
            totalRevenue: 0
        }
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/api/owner/platform-overview');
            if (response.data.success) {
                setData(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast.error('Failed to load platform analytics');
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, icon: Icon, color }) => (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-gray-500 text-sm font-medium">{title}</p>
                    <h3 className="text-2xl font-bold mt-1">{loading ? '...' : value}</h3>
                </div>
                <div className={`p-3 rounded-xl bg-${color}-50 text-${color}-600`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={(data?.overview?.totalUsers || 0).toLocaleString()} icon={Users} color="blue" />
                <StatCard title="Total Stores" value={(data?.overview?.totalStores || 0).toLocaleString()} icon={Store} color="purple" />
                <StatCard title="Total Orders" value={(data?.overview?.totalOrders || 0).toLocaleString()} icon={ShoppingCart} color="green" />
                <StatCard title="Total Revenue" value={`₹${(data?.overview?.totalRevenue || 0).toLocaleString()}`} icon={TrendingUp} color="orange" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Users */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-blue-500" />
                        Recent Users
                    </h3>
                    <div className="space-y-4">
                        {data?.recentUsers?.length > 0 ? (
                            data.recentUsers.map(user => (
                                <div key={user._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                            {user.name?.[0]?.toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">{user.name}</p>
                                            <p className="text-xs text-gray-500">{user.email}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        {new Date(user.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-gray-500 py-4">No recent users</p>
                        )}
                    </div>
                </div>

                {/* Recent Orders */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 flex items-center">
                        <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                        Recent Orders
                    </h3>
                    <div className="space-y-4">
                        {data?.recentOrders?.length > 0 ? (
                            data.recentOrders.map(order => (
                                <div key={order._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                    <div>
                                        <p className="font-medium text-gray-900">₹{(order.total || 0).toLocaleString()}</p>
                                        <p className="text-xs text-gray-500">{order.store?.storeName || 'Unknown Store'}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-medium text-green-600">Success</p>
                                        <p className="text-xs text-gray-400">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-gray-500 py-4">No recent orders</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
