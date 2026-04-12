import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, ClipboardList, User, Calendar, AlertCircle, 
    Tag, Zap, Clock, Target, Sparkles, Check, TrendingUp 
} from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const CreateTaskModal = ({ isOpen, onClose, storeId, staffMembers, onTaskCreated }) => {
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        assignedTo: '',
        priority: 'medium',
        dueDate: '',
        category: 'general',
        estimatedHours: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post(`/api/staff/stores/${storeId}/tasks`, formData);
            if (response.data.success) {
                toast.success('Task assigned successfully');
                onTaskCreated();
                onClose();
            }
        } catch (error) {
            console.error('Create task error:', error);
            toast.error(error.response?.data?.error || 'Failed to create task');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/70 backdrop-blur-md"
                onClick={onClose}
            />

            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative w-full max-w-2xl bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-3xl shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div className="relative p-8 border-b border-gray-800">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600" />
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl">
                                <ClipboardList className="w-7 h-7 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                    Create New Task
                                </h3>
                                <p className="text-gray-400 text-sm">Assign work to your team members</p>
                            </div>
                        </div>
                        <button 
                            onClick={onClose}
                            className="p-2 hover:bg-gray-800/50 rounded-xl transition-colors group"
                        >
                            <X className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
                        </button>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-4">
                        {[
                            { id: 'basic', label: 'Basic Info', icon: ClipboardList },
                            { id: 'details', label: 'Details', icon: Target },
                            { id: 'review', label: 'Review', icon: Check }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${activeTab === tab.id
                                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                                }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    <AnimatePresence mode="wait">
                        {activeTab === 'basic' && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-6"
                            >
                                <div className="space-y-4">
                                    <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                        <ClipboardList className="w-4 h-4" />
                                        Task Details
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Task title (e.g., Update inventory levels)"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-lg font-medium"
                                    />
                                    
                                    <div className="relative">
                                        <textarea
                                            placeholder="Detailed description (optional)"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            rows={4}
                                            className="w-full px-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all resize-none"
                                        />
                                        <div className="absolute bottom-3 right-3 text-xs text-gray-500">
                                            {formData.description.length}/500
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
                                            <User className="w-4 h-4" />
                                            Assign To
                                        </label>
                                        <div className="relative">
                                            <select
                                                required
                                                value={formData.assignedTo}
                                                onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                                                className="w-full pl-12 pr-4 py-3 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none appearance-none cursor-pointer"
                                            >
                                                <option value="" className="bg-gray-900">Select Staff</option>
                                                {staffMembers.filter(s => s.status === 'active').map(staff => (
                                                    <option key={staff._id} value={staff._id} className="bg-gray-900">
                                                        {staff.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            Due Date
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="date"
                                                required
                                                value={formData.dueDate}
                                                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                                className="w-full pl-12 pr-4 py-3 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none cursor-text"
                                            />
                                            <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <AnimatePresence mode="wait">
                        {activeTab === 'details' && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-8"
                            >
                                {/* Priority Selection */}
                                <div className="space-y-4">
                                    <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        Priority Level
                                    </label>
                                    <div className="grid grid-cols-4 gap-3">
                                        {[
                                            { value: 'low', label: 'Low', color: 'from-gray-600 to-gray-700', icon: Tag },
                                            { value: 'medium', label: 'Medium', color: 'from-blue-600 to-cyan-600', icon: TrendingUp },
                                            { value: 'high', label: 'High', color: 'from-orange-600 to-red-600', icon: Clock },
                                            { value: 'urgent', label: 'Urgent', color: 'from-red-600 to-pink-600', icon: Zap }
                                        ].map(p => (
                                            <motion.button
                                                key={p.value}
                                                type="button"
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => setFormData({ ...formData, priority: p.value })}
                                                className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.priority === p.value
                                                    ? `border-white bg-gradient-to-br ${p.color} shadow-xl`
                                                    : 'border-gray-700/50 bg-gray-800/30 hover:border-gray-600'
                                                }`}
                                            >
                                                <p.icon className={`w-6 h-6 ${formData.priority === p.value ? 'text-white' : 'text-gray-500'}`} />
                                                <span className={`font-bold ${formData.priority === p.value ? 'text-white' : 'text-gray-400'}`}>
                                                    {p.label}
                                                </span>
                                            </motion.button>
                                        ))}
                                    </div>
                                </div>

                                {/* Additional Details */}
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-400">Category</label>
                                        <select
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none cursor-pointer"
                                        >
                                            <option value="general" className="bg-gray-900">General</option>
                                            <option value="inventory" className="bg-gray-900">Inventory</option>
                                            <option value="maintenance" className="bg-gray-900">Maintenance</option>
                                            <option value="customer" className="bg-gray-900">Customer Service</option>
                                            <option value="analytics" className="bg-gray-900">Analytics</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
                                            <Clock className="w-4 h-4" />
                                            Estimated Hours
                                        </label>
                                        <input
                                            type="number"
                                            placeholder="e.g., 4"
                                            value={formData.estimatedHours}
                                            onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                                            className="w-full px-4 py-3 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <AnimatePresence mode="wait">
                        {activeTab === 'review' && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-8"
                            >
                                <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 p-6 rounded-2xl border border-gray-700/50">
                                    <h4 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                        <Target className="w-5 h-5 text-blue-400" />
                                        Task Summary
                                    </h4>
                                    
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-xl">
                                            <span className="text-gray-400">Task Title</span>
                                            <span className="font-bold text-white">{formData.title}</span>
                                        </div>
                                        
                                        {formData.assignedTo && (
                                            <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-xl">
                                                <span className="text-gray-400">Assigned To</span>
                                                <span className="font-medium text-white">
                                                    {staffMembers.find(s => s._id === formData.assignedTo)?.name || 'Not assigned'}
                                                </span>
                                            </div>
                                        )}
                                        
                                        {formData.dueDate && (
                                            <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-xl">
                                                <span className="text-gray-400">Due Date</span>
                                                <span className="font-medium text-white">
                                                    {new Date(formData.dueDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                        )}
                                        
                                        <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-xl">
                                            <span className="text-gray-400">Priority</span>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${formData.priority === 'urgent' ? 'bg-red-500/20 text-red-400' :
                                                formData.priority === 'high' ? 'bg-orange-500/20 text-orange-400' :
                                                formData.priority === 'medium' ? 'bg-blue-500/20 text-blue-400' :
                                                'bg-gray-500/20 text-gray-400'
                                            }`}>
                                                {formData.priority}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Estimated Completion */}
                                {formData.estimatedHours && (
                                    <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-6 rounded-2xl border border-blue-500/20">
                                        <div className="flex items-center gap-3 mb-4">
                                            <Sparkles className="w-6 h-6 text-blue-400" />
                                            <h4 className="font-bold text-white">Estimated Timeline</h4>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-3xl font-bold text-white mb-2">
                                                {formData.estimatedHours} hours
                                            </div>
                                            <p className="text-sm text-gray-400">
                                                Estimated completion time for this task
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Action Buttons */}
                    <div className="pt-6 border-t border-gray-800 flex justify-between items-center">
                        <div className="flex gap-3">
                            {activeTab !== 'basic' && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab(activeTab === 'review' ? 'details' : 'basic')}
                                    className="px-6 py-3 bg-gray-800 border-2 border-gray-700 rounded-xl font-semibold text-gray-300 hover:bg-gray-750 hover:border-gray-600 transition-all"
                                >
                                    Back
                                </button>
                            )}
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-3 bg-gray-800 border-2 border-gray-700 rounded-xl font-semibold text-gray-300 hover:bg-gray-750 hover:border-gray-600 transition-all"
                            >
                                Cancel
                            </button>
                            
                            {activeTab === 'review' ? (
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-bold text-white hover:shadow-xl hover:shadow-blue-500/25 disabled:opacity-50 transition-all flex items-center gap-3"
                                >
                                    {loading ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Check className="w-5 h-5" />
                                            Create Task
                                        </>
                                    )}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab(activeTab === 'basic' ? 'details' : 'review')}
                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-bold text-white hover:shadow-xl hover:shadow-blue-500/25 transition-all"
                                >
                                    Continue
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default CreateTaskModal;
