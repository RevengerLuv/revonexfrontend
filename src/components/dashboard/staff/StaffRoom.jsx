import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Clock, CheckCircle, Calendar, TrendingUp, AlertCircle, Coffee,
    ClipboardList, MapPin, User, DollarSign, Zap, BarChart3,
    Package, MessageSquare, Layout, Users, Bell, Timer, Play, Square,
    LogOut, Settings, Home, Search, Filter, MoreVertical, ChevronRight,
    Target, Award, Star, TrendingDown, Users as UsersIcon, RefreshCw,
    Edit2, Trash2, Eye, EyeOff, Download, Upload, Share2
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    ArcElement
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { toast } from 'react-hot-toast';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    ArcElement
);

const StaffRoom = ({ storeId }) => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [activeSession, setActiveSession] = useState(null);
    const [checkingInOut, setCheckingInOut] = useState(false);
    const [workTimer, setWorkTimer] = useState('00:00:00');
    const [activeTab, setActiveTab] = useState('all');
    const [isOwnerView, setIsOwnerView] = useState(false);
    const [ownerName, setOwnerName] = useState('');
    const [showEarnings, setShowEarnings] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTaskFilter, setActiveTaskFilter] = useState('all');
    const [notifications, setNotifications] = useState([]);
    const [performanceTrend, setPerformanceTrend] = useState('up');

    // Mock data for demonstration
    const mockStats = {
        completedTasks: 42,
        totalHours: 168,
        performanceScore: 87,
        weeklyActivity: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            hours: [8, 7.5, 8.5, 9, 7, 6, 4]
        },
        earnings: {
            estimatedTotal: 45000,
            baseSalary: 30000,
            taskEarnings: 8000,
            attendanceEarnings: 4000,
            commission: 3000
        },
        storeMetrics: {
            customerSatisfaction: 92,
            inventoryAccuracy: 88,
            salesGrowth: 15,
            teamProductivity: 94
        }
    };

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        fetchData();
        // Notifications will be fetched from API if available
        // For now keeping empty until notification API is implemented
    }, [storeId]);

    // Timer Logic with enhanced animation
    useEffect(() => {
        let interval;
        if (activeSession) {
            const updateTimer = () => {
                const start = new Date(activeSession.checkIn).getTime();
                const now = new Date().getTime();
                const diff = now - start;

                // Auto-checkout if > 12 hours (43200000 ms)
                if (diff > 43200000) {
                    handleCheckInOut(); // Trigger checkout
                    return;
                }

                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);

                setWorkTimer(
                    `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
                );
            };

            updateTimer();
            interval = setInterval(updateTimer, 1000);
        } else {
            setWorkTimer('00:00:00');
        }
        return () => clearInterval(interval);
    }, [activeSession]);

    // Helper to format time
    const formatTotalTime = (totalHours, activeCheckIn) => {
        let totalMs = (totalHours || 0) * 60 * 60 * 1000;
        if (activeCheckIn) {
            totalMs += (new Date().getTime() - new Date(activeCheckIn).getTime());
        }

        const h = Math.floor(totalMs / (1000 * 60 * 60));
        const m = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((totalMs % (1000 * 60)) / 1000);

        return `${h}h ${m}m ${s}s`;
    };

    const fetchData = async () => {
        try {
            setLoading(true);

            // Import API service
            const api = (await import('../../../services/api')).default;

            // Fetch real staff stats
            const statsResponse = await api.get(`/api/staff/stores/${storeId}/my-stats`);
            if (statsResponse.data.success) {
                setStats(statsResponse.data.stats);
                setPerformanceTrend(statsResponse.data.stats.performanceScore >= 75 ? 'up' : 'down');
            }

            // Fetch real tasks
            const tasksResponse = await api.get(`/api/staff/stores/${storeId}/my-tasks`);
            if (tasksResponse.data.success) {
                setTasks(tasksResponse.data.tasks || []);
            }

            // Fetch attendance to check for active session
            const attendanceResponse = await api.get(`/api/staff/stores/${storeId}/my-attendance`);
            if (attendanceResponse.data.success) {
                setAttendance(attendanceResponse.data.attendance || []);

                // Check if there's an active session (checked in but not checked out)
                let activeSessionFound = null;
                if (attendanceResponse.data.attendance) {
                    for (const record of attendanceResponse.data.attendance) {
                        const openSession = record.sessions?.find(s => s.checkIn && !s.checkOut);
                        if (openSession) {
                            activeSessionFound = openSession;
                            break;
                        }
                    }
                }

                if (activeSessionFound) {
                    setActiveSession({ checkIn: activeSessionFound.checkIn });
                }
            }

            // Check if current user is owner (from stats response)
            if (statsResponse.data.stats?.isOwner) {
                setIsOwnerView(true);
                setOwnerName(statsResponse.data.stats.name || 'Store Owner');
            } else {
                setIsOwnerView(false);
            }

        } catch (error) {
            console.error('Failed to load staff room:', error);
            // Fallback to mock data on error
            setStats(mockStats);
            setTasks([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckInOut = async () => {
        if (!storeId) {
            toast.error('Store not selected properly. Please refresh the page.');
            return;
        }
        try {
            setCheckingInOut(true);
            // Import API service
            const api = (await import('../../../services/api')).default;

            if (activeSession) {
                // Check out
                const response = await api.post(`/api/staff/stores/${storeId}/attendance/check-out`);
                if (response.data.success) {
                    setActiveSession(null);
                    // Refresh attendance data
                    const attendanceResponse = await api.get(`/api/staff/stores/${storeId}/my-attendance`);
                    if (attendanceResponse.data.success) {
                        setAttendance(attendanceResponse.data.attendance || []);
                    }
                    // Refresh stats to update total hours
                    const statsResponse = await api.get(`/api/staff/stores/${storeId}/my-stats`);
                    if (statsResponse.data.success) {
                        setStats(statsResponse.data.stats);
                    }
                }
            } else {
                // Check in
                const response = await api.post(`/api/staff/stores/${storeId}/attendance/check-in`);
                if (response.data.success) {
                    setActiveSession({ checkIn: new Date() });
                    // Refresh attendance data
                    const attendanceResponse = await api.get(`/api/staff/stores/${storeId}/my-attendance`);
                    if (attendanceResponse.data.success) {
                        setAttendance(attendanceResponse.data.attendance || []);
                    }
                    // Refresh stats
                    const statsResponse = await api.get(`/api/staff/stores/${storeId}/my-stats`);
                    if (statsResponse.data.success) {
                        setStats(statsResponse.data.stats);
                    }
                }
            }
        } catch (error) {
            console.error('Check-in/out error:', error);
        } finally {
            setCheckingInOut(false);
        }
    };

    const handleTaskStatus = async (taskId, newStatus) => {
        try {
            // Import API service
            const api = (await import('../../../services/api')).default;

            // Optimistically update UI
            setTasks(tasks.map(task =>
                task._id === taskId ? { ...task, status: newStatus } : task
            ));

            // Call API to persist change
            const response = await api.put(`/api/staff/tasks/${taskId}/status`, { status: newStatus });
            if (response.data.success) {
                toast.success('Task status updated');
                // Refresh stats to update task completion count
                const statsResponse = await api.get(`/api/staff/stores/${storeId}/my-stats`);
                if (statsResponse.data.success) {
                    setStats(statsResponse.data.stats);
                }
            }
        } catch (error) {
            console.error('Failed to update task status:', error);
            toast.error('Failed to update task status');
            // Revert optimistic update on error
            const tasksResponse = await (await import('../../../services/api')).default.get(`/api/staff/stores/${storeId}/my-tasks`);
            if (tasksResponse.data.success) {
                setTasks(tasksResponse.data.tasks || []);
            }
        }
    };

    const markNotificationAsRead = (id) => {
        setNotifications(notifications.map(notif =>
            notif.id === id ? { ...notif, read: true } : notif
        ));
    };

    // Filter Tasks with search
    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            task.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = activeTaskFilter === 'all' || task.category === activeTaskFilter;

        if (activeTab === 'today') {
            const today = new Date().toDateString();
            const dueDate = new Date(task.dueDate).toDateString();
            return dueDate === today && task.status !== 'completed' && matchesSearch && matchesFilter;
        }
        if (activeTab === 'overdue') {
            return new Date(task.dueDate) < new Date() && task.status !== 'completed' && matchesSearch && matchesFilter;
        }
        return matchesSearch && matchesFilter;
    });

    // Chart Data
    const chartData = {
        labels: stats?.weeklyActivity?.labels || [],
        datasets: [
            {
                fill: true,
                label: 'Hours Worked',
                data: stats?.weeklyActivity?.hours || [],
                borderColor: 'rgb(147, 51, 234)',
                backgroundColor: 'rgba(147, 51, 234, 0.1)',
                tension: 0.4,
                pointBackgroundColor: 'rgb(147, 51, 234)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
            },
        ],
    };

    // Calculate task distribution from real data
    const completedTasksCount = tasks.filter(t => t.status === 'completed').length;
    const inProgressTasksCount = tasks.filter(t => t.status === 'in-progress' || t.status === 'in_progress').length;
    const pendingTasksCount = tasks.filter(t => t.status === 'pending').length;

    const doughnutData = {
        labels: ['Completed', 'In Progress', 'Pending'],
        datasets: [{
            data: [completedTasksCount, inProgressTasksCount, pendingTasksCount],
            backgroundColor: [
                'rgba(34, 197, 94, 0.8)',
                'rgba(59, 130, 246, 0.8)',
                'rgba(234, 179, 8, 0.8)'
            ],
            borderColor: [
                'rgb(34, 197, 94)',
                'rgb(59, 130, 246)',
                'rgb(234, 179, 8)'
            ],
            borderWidth: 2,
            hoverOffset: 15
        }]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(17, 24, 39, 0.95)',
                titleColor: '#e5e7eb',
                bodyColor: '#e5e7eb',
                borderColor: 'rgba(59, 130, 246, 0.5)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
            }
        },
        scales: {
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)',
                    borderDash: [5, 5]
                },
                ticks: {
                    color: '#9ca3af',
                    font: { size: 11 }
                }
            },
            x: {
                grid: { display: false },
                ticks: {
                    color: '#9ca3af',
                    font: { size: 11 }
                }
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading your workspace...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
            {/* HEADER WITH ENHANCED DESIGN */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-gray-900 via-purple-900/20 to-gray-900 border border-gray-800 p-6"
            >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500/5 to-transparent animate-gradient-x" />

                <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg">
                                <Home className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                    {isOwnerView ? `Welcome back, ${ownerName}!` : 'Staff Dashboard'}
                                </h1>
                                <p className="text-gray-400 text-sm md:text-base">Manage your tasks, track performance, and monitor store metrics</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3 mt-4">
                            <div className="flex items-center gap-2 bg-gray-800/50 px-3 py-1.5 rounded-lg border border-gray-700">
                                <div className={`w-2 h-2 rounded-full ${activeSession ? 'animate-pulse bg-green-500' : 'bg-gray-500'}`} />
                                <span className="text-sm font-medium">
                                    {activeSession ? 'Active Session' : 'Offline'}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 bg-gray-800/50 px-3 py-1.5 rounded-lg border border-gray-700">
                                <Award className="w-4 h-4 text-yellow-500" />
                                <span className="text-sm font-medium">Rank: Top Performer</span>
                            </div>
                        </div>
                    </div>

                    {/* CHECK IN/OUT BUTTON WITH ENHANCED DESIGN */}
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleCheckInOut}
                        disabled={checkingInOut}
                        className={`relative group px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-xl overflow-hidden min-w-[200px] ${activeSession
                            ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                            : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                            }`}
                    >
                        <div className="absolute inset-0 bg-white/20 group-hover:bg-white/10 transition-all" />
                        <div className="relative z-10 flex items-center justify-center gap-3">
                            {checkingInOut ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    <span>Processing...</span>
                                </>
                            ) : (
                                <>
                                    {activeSession ? (
                                        <>
                                            <Square className="w-5 h-5" />
                                            <span>Check Out</span>
                                        </>
                                    ) : (
                                        <>
                                            <Play className="w-5 h-5" />
                                            <span>Check In</span>
                                        </>
                                    )}
                                </>
                            )}
                        </div>

                        {activeSession && (
                            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 text-xs bg-black/50 px-2 py-1 rounded">
                                {workTimer}
                            </div>
                        )}
                    </motion.button>
                </div>
            </motion.div>

            {/* MAIN CONTENT GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* LEFT COLUMN - TASKS & ACTIVITY */}
                <div className="lg:col-span-2 space-y-6">
                    {/* TASKS BOARD WITH ENHANCED FILTERS */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6"
                    >
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-blue-500/10 rounded-lg">
                                    <ClipboardList className="w-6 h-6 text-blue-400" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">Task Board</h2>
                                    <p className="text-sm text-gray-400">{filteredTasks.length} tasks found</p>
                                </div>
                            </div>

                            <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input
                                        type="text"
                                        placeholder="Search tasks..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-full"
                                    />
                                </div>

                                <div className="flex gap-2">
                                    <select
                                        value={activeTaskFilter}
                                        onChange={(e) => setActiveTaskFilter(e.target.value)}
                                        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:border-blue-500"
                                    >
                                        <option value="all">All Categories</option>
                                        <option value="inventory">Inventory</option>
                                        <option value="maintenance">Maintenance</option>
                                        <option value="analytics">Analytics</option>
                                    </select>

                                    <div className="flex bg-gray-800 rounded-lg p-1">
                                        {['today', 'overdue', 'all'].map(tab => (
                                            <button
                                                key={tab}
                                                onClick={() => setActiveTab(tab)}
                                                className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase transition-all ${activeTab === tab
                                                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg'
                                                    : 'text-gray-400 hover:text-white'
                                                    }`}
                                            >
                                                {tab}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                            <AnimatePresence>
                                {filteredTasks.length > 0 ? (
                                    filteredTasks.map((task, index) => (
                                        <motion.div
                                            key={task._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -20 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="group bg-gray-800/30 hover:bg-gray-800/60 border border-gray-700/50 hover:border-gray-600 rounded-xl p-4 transition-all duration-300"
                                        >
                                            <div className="flex items-start gap-4">
                                                <motion.button
                                                    whileTap={{ scale: 0.9 }}
                                                    onClick={() => handleTaskStatus(task._id, 'completed')}
                                                    className="mt-1 flex-shrink-0 w-6 h-6 rounded-full border-2 border-gray-600 flex items-center justify-center transition-all hover:border-green-500 hover:bg-green-500/20"
                                                >
                                                    <CheckCircle className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-500' : 'text-transparent'}`} />
                                                </motion.button>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                                        <h3 className="font-semibold text-gray-200 group-hover:text-white transition-colors truncate">
                                                            {task.title}
                                                        </h3>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${task.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                                                                task.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                                                                    'bg-blue-500/20 text-blue-400'
                                                                }`}>
                                                                {task.priority}
                                                            </span>
                                                            <span className="text-xs px-2 py-1 bg-gray-700 rounded">
                                                                {task.category}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                                                        {task.description}
                                                    </p>

                                                    <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-gray-700/50">
                                                        <div className="flex items-center gap-4">
                                                            <div className="flex items-center gap-1.5 text-xs text-gray-400">
                                                                <Calendar className="w-3.5 h-3.5" />
                                                                Due {new Date(task.dueDate).toLocaleDateString()}
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-xs text-purple-400 font-medium">
                                                                <User className="w-3.5 h-3.5" />
                                                                {task.assignedTo?.name || 'Unassigned'}
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            {task.dueDate && new Date(task.dueDate) < new Date() && (
                                                                <span className="flex items-center gap-1 text-xs text-red-400 font-bold">
                                                                    <AlertCircle className="w-3.5 h-3.5" />
                                                                    Overdue
                                                                </span>
                                                            )}
                                                            <button className="p-1.5 hover:bg-gray-700 rounded transition-colors">
                                                                <MoreVertical className="w-4 h-4 text-gray-400" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="text-center py-12"
                                    >
                                        <div className="w-24 h-24 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle className="w-12 h-12 text-gray-600" />
                                        </div>
                                        <h3 className="text-gray-400 font-medium text-lg mb-2">All tasks completed!</h3>
                                        <p className="text-sm text-gray-600">No tasks match your current filters</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>

                    {/* PERFORMANCE CHARTS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <TrendingUp className="w-5 h-5 text-purple-400" />
                                    Weekly Activity
                                </h3>
                                <span className="text-xs px-2 py-1 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 rounded-full">
                                    This Week
                                </span>
                            </div>
                            <div className="h-48">
                                <Line options={chartOptions} data={chartData} />
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Target className="w-5 h-5 text-green-400" />
                                    Task Distribution
                                </h3>
                                <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                                    {tasks.length} Total Tasks
                                </span>
                            </div>
                            <div className="h-48 flex items-center justify-center">
                                <Doughnut
                                    data={doughnutData}
                                    options={{
                                        responsive: true,
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                position: 'bottom',
                                                labels: {
                                                    color: '#9ca3af',
                                                    padding: 20,
                                                    font: { size: 11 }
                                                }
                                            }
                                        },
                                        cutout: '65%'
                                    }}
                                />
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* RIGHT COLUMN - STATS & QUICK ACTIONS */}
                <div className="space-y-6">
                    {/* STORE METRICS */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 rounded-2xl p-6"
                    >
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                            <BarChart3 className="w-4 h-4" />
                            Store Metrics
                        </h3>

                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: 'Completed Tasks', value: stats?.completedTasks || 0, icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
                                { label: 'Total Hours', value: formatTotalTime(stats?.totalHours, activeSession?.checkIn), icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                                { label: 'Performance', value: `${stats?.performanceScore || 0}%`, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-500/10' },
                                { label: 'Active Tasks', value: tasks.filter(t => t.status !== 'completed').length, icon: ClipboardList, color: 'text-purple-500', bg: 'bg-purple-500/10' }
                            ].map((metric, index) => (
                                <div key={index} className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/30">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className={`p-2 ${metric.bg} rounded-lg`}>
                                            <metric.icon className={`w-4 h-4 ${metric.color}`} />
                                        </div>
                                        <div className="text-xs text-gray-400">{metric.label}</div>
                                    </div>
                                    <div className="text-xl font-bold text-white">{metric.value}</div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* QUICK ACTIONS GRID */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6"
                    >
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Quick Actions</h3>

                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { icon: Package, label: 'Inventory', color: 'from-blue-500 to-cyan-500' },
                                { icon: MessageSquare, label: 'Support', color: 'from-orange-500 to-red-500' },
                                { icon: Layout, label: 'Store Builder', color: 'from-purple-500 to-pink-500' },
                                { icon: BarChart3, label: 'Analytics', color: 'from-green-500 to-emerald-500' },
                                { icon: Users, label: 'Team', color: 'from-indigo-500 to-blue-500' },
                                { icon: Settings, label: 'Settings', color: 'from-gray-500 to-gray-700' }
                            ].map((action, index) => (
                                <motion.button
                                    key={index}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`relative overflow-hidden group bg-gradient-to-br ${action.color} p-4 rounded-xl text-left transition-all`}
                                >
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all" />
                                    <div className="relative z-10">
                                        <action.icon className="w-6 h-6 text-white mb-2" />
                                        <div className="text-sm font-bold text-white">{action.label}</div>
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>

                    {/* ESTIMATED EARNINGS */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 }}
                        className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/30 rounded-2xl p-6 relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-50">
                            <DollarSign className="w-16 h-16 text-indigo-500/20" />
                        </div>

                        <div className="relative z-10">
                            <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider mb-2">Estimated Earnings</h3>

                            <div className="flex items-end gap-2 mb-4">
                                <span className="text-3xl font-bold text-white">
                                    {showEarnings ? `₹${stats?.earnings?.estimatedTotal?.toLocaleString() || 0}` : '••••••'}
                                </span>
                                <button
                                    onClick={() => setShowEarnings(!showEarnings)}
                                    className="mb-1.5 text-indigo-400 hover:text-white transition-colors"
                                >
                                    {showEarnings ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-400">Base Salary</span>
                                    <span className="text-gray-300">{showEarnings ? `₹${stats?.earnings?.baseSalary?.toLocaleString() || 0}` : '•••'}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-400">Task Bonus</span>
                                    <span className="text-gray-300">{showEarnings ? `₹${stats?.earnings?.taskEarnings?.toLocaleString() || 0}` : '•••'}</span>
                                </div>
                                <div className="flex justify-between text-xs">
                                    <span className="text-gray-400">Commission</span>
                                    <span className="text-gray-300">{showEarnings ? `₹${stats?.earnings?.commission?.toLocaleString() || 0}` : '•••'}</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* PERFORMANCE OVERVIEW */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Performance</h3>
                            <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${performanceTrend === 'up' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                {performanceTrend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {performanceTrend === 'up' ? '+12%' : '-5%'}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <div className="text-sm text-gray-400">Overall Score</div>
                                <div className="text-xl font-bold text-white">{stats?.performanceScore || 0}/100</div>
                            </div>

                            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${stats?.performanceScore || 0}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className="h-full bg-gradient-to-r from-yellow-500 to-orange-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-6">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-white">{tasks.filter(t => t.status === 'completed').length}</div>
                                    <div className="text-xs text-gray-400 mt-1">Tasks Done</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-white">{formatTotalTime(stats?.totalHours, activeSession?.checkIn)}</div>
                                    <div className="text-xs text-gray-400 mt-1">Hours This Month</div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* NOTIFICATIONS */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl p-6"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                <Bell className="w-4 h-4" />
                                Notifications
                                {notifications.filter(n => !n.read).length > 0 && (
                                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                                )}
                            </h3>
                            <button className="text-xs text-gray-500 hover:text-white transition-colors">
                                Mark all read
                            </button>
                        </div>

                        <div className="space-y-3">
                            {notifications.map(notif => (
                                <motion.div
                                    key={notif.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className={`p-3 rounded-lg border transition-all cursor-pointer ${notif.read ? 'border-gray-700/50 bg-transparent' : 'border-blue-500/30 bg-blue-500/5'}`}
                                    onClick={() => markNotificationAsRead(notif.id)}
                                >
                                    <div className="flex gap-3">
                                        <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${notif.type === 'alert' ? 'bg-red-500' :
                                            notif.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`} />
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-300 leading-tight">{notif.message}</p>
                                            <div className="flex items-center justify-between mt-2">
                                                <span className="text-xs text-gray-500">{notif.time}</span>
                                                {!notif.read && (
                                                    <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full">
                                                        New
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* FOOTER */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between text-sm text-gray-500 pt-6 border-t border-gray-800/50"
            >
                <div>
                    Last updated: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 hover:text-white transition-colors">
                        <RefreshCw className="w-4 h-4" />
                        Refresh
                    </button>
                    <button className="flex items-center gap-2 hover:text-white transition-colors">
                        <Settings className="w-4 h-4" />
                        Settings
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default StaffRoom;
