import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar, Search, ChevronLeft, ChevronRight, Clock,
    MapPin, User, CheckCircle, XCircle, AlertCircle, Filter,
    Download, TrendingUp, Zap, Users, Target, BarChart3
} from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const AttendanceView = ({ storeId }) => {
    const [loading, setLoading] = useState(true);
    const [attendance, setAttendance] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [viewMode, setViewMode] = useState('day');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [stats, setStats] = useState({ present: 0, late: 0, absent: 0 });

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        fetchAttendance();
    }, [storeId, selectedDate, viewMode]);

    useEffect(() => {
        calculateStats();
    }, [attendance]);

    const calculateStats = () => {
        const stats = { present: 0, late: 0, absent: 0 };
        attendance.forEach(record => {
            stats[record.status] = (stats[record.status] || 0) + 1;
        });
        setStats(stats);
    };

    const fetchAttendance = async () => {
        try {
            setLoading(true);
            const dateStr = selectedDate.toISOString().split('T')[0];
            let url = `/api/staff/stores/${storeId}/attendance`;

            if (viewMode === 'day') {
                url += `?date=${dateStr}`;
            } else {
                url += `?month=${selectedDate.getFullYear()}-${selectedDate.getMonth() + 1}`;
            }

            const response = await api.get(url);
            if (response.data.success) {
                setAttendance(response.data.attendance);
            }
        } catch (error) {
            console.error('Fetch attendance error:', error);
            toast.error('Failed to load attendance logs');
        } finally {
            setLoading(false);
        }
    };

    const changeDate = (days) => {
        const newDate = new Date(selectedDate);
        if (viewMode === 'day') {
            newDate.setDate(selectedDate.getDate() + days);
        } else {
            newDate.setMonth(selectedDate.getMonth() + days);
        }
        setSelectedDate(newDate);
    };

    const formatDuration = (hours) => {
        if (!hours) return '0h 0m';
        const h = Math.floor(hours);
        const m = Math.round((hours - h) * 60);
        return `${h}h ${m}m`;
    };

    const StatusBadge = ({ status }) => {
        switch (status) {
            case 'present': return (
                <div className="px-3 py-1.5 bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border border-green-500/30 rounded-xl text-xs font-bold uppercase flex items-center gap-2 w-fit">
                    <CheckCircle className="w-3.5 h-3.5" /> Present
                </div>
            );
            case 'late': return (
                <div className="px-3 py-1.5 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400 border border-yellow-500/30 rounded-xl text-xs font-bold uppercase flex items-center gap-2 w-fit">
                    <Clock className="w-3.5 h-3.5" /> Late
                </div>
            );
            case 'absent': return (
                <div className="px-3 py-1.5 bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold uppercase flex items-center gap-2 w-fit">
                    <XCircle className="w-3.5 h-3.5" /> Absent
                </div>
            );
            default: return (
                <div className="px-3 py-1.5 bg-gray-500/10 text-gray-400 border border-gray-500/20 rounded-xl text-xs font-bold uppercase flex items-center gap-2 w-fit">
                    {status}
                </div>
            );
        }
    };

    const filteredAttendance = attendance.filter(record => {
        const matchesSearch = record.staffId?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             record.staffId?.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || record.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                        Attendance Logs
                    </h1>
                    <p className="text-gray-400 mt-2">Track and manage staff attendance records</p>
                </div>
                
                <div className="flex items-center gap-4">
                    <button className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl font-bold text-white hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center gap-2">
                        <Download className="w-4 h-4" />
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Present Today', value: stats.present, icon: CheckCircle, color: 'from-green-500 to-emerald-500' },
                    { label: 'Late Arrivals', value: stats.late, icon: Clock, color: 'from-yellow-500 to-orange-500' },
                    { label: 'Absent Staff', value: stats.absent, icon: XCircle, color: 'from-red-500 to-pink-500' }
                ].map((stat, index) => (
                    <motion.div 
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl p-6"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-400 mb-1">{stat.label}</p>
                                <p className="text-3xl font-bold text-white">{stat.value}</p>
                            </div>
                            <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <div className="mt-4 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                                className={`h-full bg-gradient-to-r ${stat.color}`}
                                style={{ width: `${(stat.value / Math.max(1, attendance.length)) * 100}%` }}
                            />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Filters and Controls */}
            <div className="bg-gray-900/40 border border-gray-800/50 rounded-2xl p-6">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                    {/* Date Controls */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => changeDate(-1)}
                            className="p-3 hover:bg-gray-800/50 rounded-xl transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5 text-gray-400" />
                        </button>
                        
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
                                <Calendar className="w-6 h-6 text-purple-400" />
                            </div>
                            <div className="text-center">
                                <div className="text-lg font-bold text-white">
                                    {viewMode === 'day'
                                        ? selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })
                                        : selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                    }
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                    {viewMode === 'day' ? 'Daily View' : 'Monthly View'}
                                </div>
                            </div>
                        </div>
                        
                        <button
                            onClick={() => changeDate(1)}
                            className="p-3 hover:bg-gray-800/50 rounded-xl transition-colors"
                        >
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                        </button>
                    </div>

                    {/* View Mode Toggle */}
                    <div className="flex bg-gray-800/50 p-1 rounded-xl">
                        {['day', 'month'].map(mode => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === mode
                                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                                        : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                                    }`}
                            >
                                {mode.charAt(0).toUpperCase() + mode.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search and Filter */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search staff..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-800/30 border-2 border-gray-700/50 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                        />
                    </div>
                    
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-3 bg-gray-800/30 border-2 border-gray-700/50 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none appearance-none cursor-pointer"
                    >
                        <option value="all" className="bg-gray-900">All Status</option>
                        <option value="present" className="bg-gray-900">Present</option>
                        <option value="late" className="bg-gray-900">Late</option>
                        <option value="absent" className="bg-gray-900">Absent</option>
                    </select>
                    
                    <button 
                        onClick={fetchAttendance}
                        className="px-4 py-3 bg-gradient-to-r from-gray-800 to-gray-900 border-2 border-gray-700/50 rounded-xl hover:border-gray-600 transition-all font-semibold flex items-center justify-center gap-2"
                    >
                        <Filter className="w-4 h-4" />
                        Apply Filters
                    </button>
                </div>
            </div>

            {/* Attendance List */}
            {loading ? (
                <div className="grid grid-cols-1 gap-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-32 bg-gray-800/30 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : filteredAttendance.length > 0 ? (
                <div className="grid gap-4">
                    <AnimatePresence>
                        {filteredAttendance.map((record, index) => (
                            <motion.div
                                key={record._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-gradient-to-br from-gray-900/40 via-gray-900/20 to-transparent border border-gray-800/50 rounded-2xl p-6 hover:border-purple-500/30 hover:shadow-xl hover:shadow-purple-500/10 transition-all group"
                            >
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center border border-purple-500/30">
                                                <User className="w-6 h-6 text-purple-400" />
                                            </div>
                                            {record.status === 'present' && (
                                                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-900" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-xl text-white group-hover:text-purple-400 transition-colors">
                                                {record.staffId?.name || 'Unknown Staff'}
                                            </h3>
                                            <p className="text-sm text-gray-500">{record.staffId?.email}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-6">
                                        <StatusBadge status={record.status} />
                                        <div className="text-right">
                                            <div className="text-3xl font-bold font-mono text-white bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                                {formatDuration(record.totalHours)}
                                            </div>
                                            <div className="text-xs text-gray-500">Total Hours</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Sessions Timeline */}
                                <div className="bg-gray-900/30 rounded-xl p-4 border border-gray-800/30">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Clock className="w-4 h-4 text-gray-400" />
                                        <span className="text-sm font-semibold text-gray-300">Work Sessions</span>
                                    </div>
                                    <div className="space-y-3">
                                        {record.sessions.map((session, idx) => (
                                            <div key={idx} className="flex justify-between items-center p-3 bg-gray-800/20 rounded-lg hover:bg-gray-800/40 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex items-center gap-1.5 text-green-400">
                                                            <Clock className="w-4 h-4" />
                                                            <span className="font-mono font-bold">
                                                                {new Date(session.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                        <span className="text-gray-600">→</span>
                                                        <div className="flex items-center gap-1.5 text-red-400">
                                                            {session.checkOut ? (
                                                                <span className="font-mono font-bold">
                                                                    {new Date(session.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </span>
                                                            ) : (
                                                                <span className="text-yellow-400 font-bold animate-pulse">Active Now</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    
                                                    {session.ipAddress && (
                                                        <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-800/50 px-3 py-1 rounded-full">
                                                            <MapPin className="w-3 h-3" />
                                                            {session.ipAddress}
                                                        </div>
                                                    )}
                                                </div>
                                                
                                                {session.checkOut && (
                                                    <div className="text-xs font-mono text-gray-400">
                                                        Duration: {Math.round((new Date(session.checkOut) - new Date(session.checkIn)) / 3600000)}h
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            ) : (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-20 bg-gradient-to-br from-gray-900/20 to-gray-800/20 rounded-2xl border-2 border-dashed border-gray-800/50"
                >
                    <div className="w-24 h-24 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center mb-6 shadow-2xl">
                        <Calendar className="w-12 h-12 text-gray-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-400 mb-2">No Attendance Records</h3>
                    <p className="text-gray-500 text-center max-w-md">
                        {searchTerm || filterStatus !== 'all' 
                            ? 'No records match your current filters. Try adjusting your search criteria.'
                            : 'No attendance logs found for this period.'}
                    </p>
                </motion.div>
            )}
        </div>
    );
};

export default AttendanceView;
