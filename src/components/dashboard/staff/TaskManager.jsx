import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Search,
    Filter,
    Clock,
    CheckCircle2,
    AlertCircle,
    MoreVertical,
    Trash2,
    Calendar,
    User as UserIcon,
    ChevronRight,
    ClipboardList
} from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';
import CreateTaskModal from './CreateTaskModal';

const TaskManager = ({ storeId }) => {
    const [tasks, setTasks] = useState([]);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [filterStatus, setFilterStatus] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        fetchData();
    }, [storeId]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [tasksRes, staffRes] = await Promise.all([
                api.get(`/api/staff/stores/${storeId}/tasks`),
                api.get(`/api/staff/stores/${storeId}/staff`)
            ]);

            if (tasksRes.data.success) setTasks(tasksRes.data.tasks);
            if (staffRes.data.success) setStaff(staffRes.data.staff);
        } catch (error) {
            console.error('Failed to fetch data:', error);
            toast.error('Failed to load task dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (taskId, newStatus) => {
        try {
            const response = await api.put(`/api/staff/tasks/${taskId}/status`, { status: newStatus });
            if (response.data.success) {
                toast.success(`Task marked as ${newStatus}`);
                fetchData();
            }
        } catch (error) {
            toast.error('Failed to update task status');
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            const response = await api.delete(`/api/staff/tasks/${taskId}`);
            if (response.data.success) {
                toast.success('Task deleted');
                fetchData();
            }
        } catch (error) {
            toast.error('Failed to delete task');
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return 'text-red-400 bg-red-400/10 border-red-400/20';
            case 'high': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
            case 'medium': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
            default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'completed': return <CheckCircle2 className="w-5 h-5 text-green-400" />;
            case 'in_progress': return <Clock className="w-5 h-5 text-blue-400 animate-pulse" />;
            case 'overdue': return <AlertCircle className="w-5 h-5 text-red-500" />;
            default: return <Clock className="w-5 h-5 text-gray-500" />;
        }
    };

    const filteredTasks = tasks.filter(task => {
        const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
        const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            task.assignedTo?.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-900/40 p-6 rounded-2xl border border-gray-800/50">
                <div className="flex-1 w-full md:w-auto relative">
                    <Search className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search tasks, descriptions or staff..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:border-purple-500 outline-none transition-all"
                    />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2.5 bg-gray-800/50 border border-gray-700/50 rounded-xl outline-none focus:border-purple-500 text-sm appearance-none cursor-pointer"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>

                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-sm hover:opacity-90 transition-all flex items-center gap-2 whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4" /> Create Task
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-48 bg-gray-800/30 rounded-2xl border border-gray-800/50" />
                    ))}
                </div>
            ) : filteredTasks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode='popLayout'>
                        {filteredTasks.map((task) => (
                            <motion.div
                                key={task._id}
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="bg-gray-900/40 border border-gray-800/50 rounded-2xl p-6 relative group hover:border-purple-500/30 transition-all"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                    </div>
                                    <button
                                        onClick={() => handleDeleteTask(task._id)}
                                        className="p-1.5 hover:bg-red-500/10 text-gray-500 hover:text-red-400 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                <h3 className="font-bold text-lg mb-2 line-clamp-1">{task.title}</h3>
                                <p className="text-gray-400 text-sm mb-6 line-clamp-2 h-10">
                                    {task.description || 'No description provided'}
                                </p>

                                <div className="space-y-4 pt-4 border-t border-gray-800/50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                                                <UserIcon className="w-4 h-4 text-purple-400" />
                                            </div>
                                            <span className="text-sm font-medium text-gray-300">{task.assignedTo?.name}</span>
                                        </div>
                                        {getStatusIcon(task.status)}
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-gray-500">
                                            <Calendar className="w-4 h-4" />
                                            <span className="text-xs">{new Date(task.dueDate).toLocaleDateString()}</span>
                                        </div>

                                        <div className="flex gap-2">
                                            {task.status !== 'completed' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(task._id, task.status === 'pending' ? 'in_progress' : 'completed')}
                                                    className="p-2 hover:bg-purple-500/10 text-purple-400 rounded-lg transition-colors text-xs font-bold uppercase"
                                                >
                                                    {task.status === 'pending' ? 'Start' : 'Finish'}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-20 bg-gray-900/20 rounded-2xl border border-gray-800/50">
                    <div className="w-16 h-16 bg-gray-800/50 rounded-full flex items-center justify-center mb-4">
                        <ClipboardList className="w-8 h-8 text-gray-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-400">No Tasks Found</h3>
                    <p className="text-gray-500 text-sm">Create a new task to get started</p>
                </div>
            )}

            <CreateTaskModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                storeId={storeId}
                staffMembers={staff}
                onTaskCreated={fetchData}
            />
        </div>
    );
};

export default TaskManager;
