import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell, Check, Trash2, Clock, AlertCircle,
    CheckCircle, Info, Tag, DollarSign, ExternalLink,
    ChevronRight, RefreshCw, Filter, Archive
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import apiService from '../../services/api';

const NotificationsTab = ({ user }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, unread, read
    const [pagination, setPagination] = useState({
        current: 1,
        pages: 1,
        total: 0
    });

    // Fetch notifications
    const fetchNotifications = async (page = 1) => {
        try {
            setLoading(true);
            const response = await apiService.get(`/api/notifications?page=${page}&limit=20`);
            if (response.data.success) {
                setNotifications(response.data.data);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
            toast.error('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();

        // Poll for new notifications every minute
        const interval = setInterval(() => {
            fetchNotifications(pagination.current);
        }, 60000);

        return () => clearInterval(interval);
    }, [pagination.current]);

    // Handle marking as read
    const markAsRead = async (id) => {
        try {
            // Optimistic update
            setNotifications(prev => prev.map(n =>
                n._id === id ? { ...n, isRead: true } : n
            ));

            await apiService.put(`/api/notifications/${id}/read`);
        } catch (error) {
            console.error('Failed to mark as read:', error);
            toast.error('Failed to update notification');
        }
    };

    // Handle mark all as read
    const markAllAsRead = async () => {
        try {
            const hasUnread = notifications.some(n => !n.isRead);
            if (!hasUnread) return;

            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            await apiService.put('/api/notifications/read-all');
            toast.success('All notifications marked as read');
        } catch (error) {
            console.error('Failed to mark all as read:', error);
            toast.error('Action failed');
        }
    };

    // Handle delete
    const deleteNotification = async (id) => {
        try {
            setNotifications(prev => prev.filter(n => n._id !== id));
            await apiService.delete(`/api/notifications/${id}`);
            toast.success('Notification removed');
        } catch (error) {
            console.error('Failed to delete notification:', error);
            toast.error('Failed to delete');
        }
    };

    // Get icon based on type
    const getIcon = (type) => {
        switch (type) {
            case 'withdrawal_approved':
            case 'withdrawal_completed':
            case 'payment_received':
            case 'store_approved':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'withdrawal_rejected':
            case 'store_rejected':
            case 'system_alert':
                return <AlertCircle className="w-5 h-5 text-red-500" />;
            case 'withdrawal_request':
                return <Clock className="w-5 h-5 text-orange-500" />;
            case 'promotional':
                return <Tag className="w-5 h-5 text-purple-500" />;
            default:
                return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    // Filter notifications
    const filteredNotifications = notifications.filter(n => {
        if (filter === 'unread') return !n.isRead;
        if (filter === 'read') return n.isRead;
        return true;
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Bell className="w-6 h-6 text-purple-500" />
                        Notifications
                        {notifications.filter(n => !n.isRead).length > 0 && (
                            <span className="bg-purple-500/20 text-purple-400 text-xs px-2 py-1 rounded-full border border-purple-500/20">
                                {notifications.filter(n => !n.isRead).length} New
                            </span>
                        )}
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Stay updated with your store activity</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex p-1 bg-gray-800/50 rounded-lg border border-gray-700/50">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${filter === 'all'
                                    ? 'bg-gray-700 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('unread')}
                            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${filter === 'unread'
                                    ? 'bg-gray-700 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-white'
                                }`}
                        >
                            Unread
                        </button>
                    </div>

                    <button
                        onClick={markAllAsRead}
                        disabled={!notifications.some(n => !n.isRead)}
                        className={`p-2 rounded-lg border transition-all ${notifications.some(n => !n.isRead)
                                ? 'bg-gray-800 border-gray-700 text-gray-300 hover:text-white hover:bg-gray-700'
                                : 'bg-gray-800/50 border-gray-800 text-gray-600 cursor-not-allowed'
                            }`}
                        title="Mark all as read"
                    >
                        <CheckCircle className="w-5 h-5" />
                    </button>

                    <button
                        onClick={() => fetchNotifications()}
                        className="p-2 bg-gray-800 rounded-lg border border-gray-700 text-gray-400 hover:text-white hover:bg-gray-700 transition-all"
                        title="Refresh"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Notifications List */}
            <div className="space-y-3">
                {loading && notifications.length === 0 ? (
                    // Skeleton loading
                    [...Array(3)].map((_, i) => (
                        <div key={i} className="h-24 bg-gray-800/50 rounded-xl animate-pulse" />
                    ))
                ) : filteredNotifications.length === 0 ? (
                    <div className="text-center py-12 bg-gray-800/30 rounded-2xl border border-gray-800 border-dashed">
                        <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Bell className="w-8 h-8 text-gray-600" />
                        </div>
                        <h3 className="text-lg font-medium text-white mb-1">No notifications</h3>
                        <p className="text-gray-400 text-sm">You're all caught up!</p>
                    </div>
                ) : (
                    <AnimatePresence mode="popLayout">
                        {filteredNotifications.map((notification) => (
                            <motion.div
                                key={notification._id}
                                layout
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`group relative p-4 rounded-xl border transition-all ${notification.isRead
                                        ? 'bg-gray-900/40 border-gray-800'
                                        : 'bg-gradient-to-r from-gray-800 to-gray-800/60 border-purple-500/30 shadow-lg shadow-purple-500/5'
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    {/* Icon */}
                                    <div className={`mt-1 p-2 rounded-lg ${notification.isRead ? 'bg-gray-800 text-gray-500' : 'bg-gray-700/50'
                                        }`}>
                                        {getIcon(notification.type)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <h4 className={`text-base font-medium truncate pr-4 ${notification.isRead ? 'text-gray-300' : 'text-white'
                                                }`}>
                                                {notification.title}
                                            </h4>
                                            <span className="text-xs text-gray-500 whitespace-nowrap flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(notification.createdAt).toLocaleDateString()} at {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>

                                        <p className={`text-sm mb-3 ${notification.isRead ? 'text-gray-500' : 'text-gray-300'
                                            }`}>
                                            {notification.message}
                                        </p>

                                        {/* Actions */}
                                        <div className="flex items-center gap-3">
                                            {!notification.isRead && (
                                                <button
                                                    onClick={() => markAsRead(notification._id)}
                                                    className="text-xs font-medium text-purple-400 hover:text-purple-300 flex items-center gap-1 bg-purple-500/10 px-2 py-1 rounded-md transition-colors"
                                                >
                                                    <Check className="w-3 h-3" /> Mark as Read
                                                </button>
                                            )}

                                            {notification.data?.link && (
                                                <a
                                                    href={notification.data.link}
                                                    className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1 bg-blue-500/10 px-2 py-1 rounded-md transition-colors"
                                                >
                                                    View Details <ExternalLink className="w-3 h-3" />
                                                </a>
                                            )}
                                        </div>
                                    </div>

                                    {/* Hover Delete */}
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4 md:relative md:top-auto md:right-auto">
                                        <button
                                            onClick={() => deleteNotification(notification._id)}
                                            className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                            title="Delete notification"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-6">
                    <button
                        onClick={() => fetchNotifications(pagination.current - 1)}
                        disabled={pagination.current === 1}
                        className="p-2 rounded-lg border border-gray-800 bg-gray-900 text-gray-400 disabled:opacity-50 hover:text-white transition-colors"
                    >
                        ←
                    </button>
                    <span className="text-sm text-gray-400">
                        Page {pagination.current} of {pagination.pages}
                    </span>
                    <button
                        onClick={() => fetchNotifications(pagination.current + 1)}
                        disabled={pagination.current === pagination.pages}
                        className="p-2 rounded-lg border border-gray-800 bg-gray-900 text-gray-400 disabled:opacity-50 hover:text-white transition-colors"
                    >
                        →
                    </button>
                </div>
            )}
        </div>
    );
};

export default NotificationsTab;
