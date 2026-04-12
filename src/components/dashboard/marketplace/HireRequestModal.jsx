import React, { useState } from 'react';
import { X, Send, DollarSign, Clock, Briefcase, MessageSquare, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const HireRequestModal = ({ profile, storeId, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        roleTitle: '',
        workDescription: '',
        workType: 'part-time',
        offeredSalary: {
            amount: profile.expectedSalary.amount,
            currency: profile.expectedSalary.currency,
            frequency: profile.expectedSalary.frequency
        },
        expectedHours: profile.availability || '',
        message: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!storeId) {
            toast.error("Please select a store first");
            return;
        }

        try {
            setLoading(true);
            await api.post('/api/marketplace/hire-request', {
                storeId,
                candidateId: profile.userId._id,
                ...formData
            });
            toast.success('Hire request sent successfully!');
            onClose();
        } catch (error) {
            console.error(error);
            toast.error('Failed to send request');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/70 backdrop-blur-lg z-[60] flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: "spring", damping: 25 }}
                    className="relative w-full max-w-2xl"
                    onClick={e => e.stopPropagation()}
                >
                    {/* Background glow effect */}
                    <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur-3xl opacity-20"></div>
                    
                    <div className="relative bg-white rounded-2xl overflow-hidden shadow-2xl">
                        {/* Header */}
                        <div className="relative p-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
                            <div className="absolute top-6 right-6">
                                <button
                                    onClick={onClose}
                                    className="p-2 bg-white/20 hover:bg-white/30 rounded-xl transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                    <Briefcase className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">Hire {profile.fullName}</h2>
                                    <p className="text-blue-100 mt-1">Send a professional offer to this talent</p>
                                </div>
                            </div>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                                        <Briefcase className="w-4 h-4" />
                                        Role Title *
                                    </label>
                                    <input
                                        type="text"
                                        name="roleTitle"
                                        value={formData.roleTitle}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                        placeholder="e.g. Frontend Developer"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        Work Type *
                                    </label>
                                    <select
                                        name="workType"
                                        value={formData.workType}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                    >
                                        <option value="full-time">Full Time</option>
                                        <option value="part-time">Part Time</option>
                                        <option value="task-based">Task Based</option>
                                        <option value="contract">Contract</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                                    <Clock className="w-4 h-4" />
                                    Expected Hours
                                </label>
                                <input
                                    type="text"
                                    name="expectedHours"
                                    value={formData.expectedHours}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                    placeholder="e.g. 40 hours/week"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                                    <DollarSign className="w-4 h-4" />
                                    Offered Salary *
                                </label>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                        <input
                                            type="number"
                                            name="offeredSalary.amount"
                                            value={formData.offeredSalary.amount}
                                            onChange={handleChange}
                                            className="w-full pl-10 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                            placeholder="Amount"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <input
                                            type="text"
                                            name="offeredSalary.currency"
                                            value={formData.offeredSalary.currency}
                                            disabled
                                            className="w-full px-4 py-3 border border-gray-300 bg-gray-50 text-gray-600 rounded-xl text-center"
                                        />
                                    </div>
                                    <div>
                                        <select
                                            name="offeredSalary.frequency"
                                            value={formData.offeredSalary.frequency}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                        >
                                            <option value="monthly">Monthly</option>
                                            <option value="hourly">Hourly</option>
                                            <option value="one-time">One Time</option>
                                            <option value="per-task">Per Task</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">Work Description *</label>
                                <textarea
                                    name="workDescription"
                                    value={formData.workDescription}
                                    onChange={handleChange}
                                    rows={3}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                    placeholder="Describe the role, responsibilities, and expectations..."
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                                    <MessageSquare className="w-4 h-4" />
                                    Personal Message
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    rows={2}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-200 focus:border-blue-500 transition-all"
                                    placeholder="Add a personal note to make your offer stand out..."
                                />
                            </div>

                            <div className="pt-6 border-t border-gray-200">
                                <div className="flex justify-between items-center">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="px-6 py-3 text-gray-700 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="group relative px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:shadow-2xl hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                    >
                                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity"></div>
                                        {loading ? (
                                            <>
                                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                                Sending...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-5 h-5" />
                                                Send Hire Request
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default HireRequestModal;
