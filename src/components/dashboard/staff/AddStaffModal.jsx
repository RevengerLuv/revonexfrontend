import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, User, Mail, Shield, DollarSign, Calendar, Zap, Percent, 
    TrendingUp, Calculator, Crown, Sparkles, Check, AlertCircle
} from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const AddStaffModal = ({ isOpen, onClose, storeId, onStaffAdded, roles, staffToEdit }) => {
    const [loading, setLoading] = useState(false);
    const [activeStep, setActiveStep] = useState(1);
    const [previewEarnings, setPreviewEarnings] = useState({ total: 0, breakdown: {} });
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        roleId: '',
        salaryType: 'fixed',
        fixedAmount: '',
        frequency: 'monthly',
        commissionEnabled: false,
        commissionType: 'percentage',
        commissionValue: '',
        ratePerTask: '',
        ratePerOrder: '',
        ratePerDay: '',
        ratePerHour: ''
    });

    const steps = [
        { id: 1, label: 'Basic Info', icon: User },
        { id: 2, label: 'Role & Pay', icon: DollarSign },
        { id: 3, label: 'Review', icon: Check }
    ];

    useEffect(() => {
        if (staffToEdit) {
            setFormData({
                name: staffToEdit.name || '',
                email: staffToEdit.email || '',
                roleId: staffToEdit.roles?.[0]?._id || '',
                salaryType: staffToEdit.salaryConfig?.type || 'fixed',
                fixedAmount: staffToEdit.salaryConfig?.fixedAmount || '',
                frequency: staffToEdit.salaryConfig?.frequency || 'monthly',
                commissionEnabled: staffToEdit.salaryConfig?.commission?.enabled || false,
                commissionType: staffToEdit.salaryConfig?.commission?.type || 'percentage',
                commissionValue: staffToEdit.salaryConfig?.commission?.value || '',
                ratePerTask: staffToEdit.salaryConfig?.algorithmRules?.ratePerTask || '',
                ratePerOrder: staffToEdit.salaryConfig?.algorithmRules?.ratePerOrder || '',
                ratePerDay: staffToEdit.salaryConfig?.algorithmRules?.ratePerDay || '',
                ratePerHour: staffToEdit.salaryConfig?.algorithmRules?.ratePerHour || ''
            });
        } else {
            setFormData({
                name: '', email: '', roleId: '', salaryType: 'fixed',
                fixedAmount: '', frequency: 'monthly',
                commissionEnabled: false, commissionType: 'percentage', commissionValue: '',
                ratePerTask: '', ratePerOrder: '', ratePerDay: '', ratePerHour: ''
            });
        }
        setActiveStep(1);
    }, [staffToEdit, isOpen]);

    const calculatePreview = () => {
        let total = 0;
        const breakdown = {};
        
        if (formData.salaryType === 'fixed' && formData.fixedAmount) {
            breakdown.base = Number(formData.fixedAmount);
            total += breakdown.base;
        }
        
        if (formData.commissionEnabled && formData.commissionValue) {
            breakdown.commission = Number(formData.commissionValue);
            total += breakdown.commission;
        }
        
        setPreviewEarnings({ total, breakdown });
    };

    useEffect(() => {
        calculatePreview();
    }, [formData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (activeStep < 3) {
            setActiveStep(activeStep + 1);
            return;
        }

        setLoading(true);
        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                roles: [formData.roleId],
                salaryConfig: {
                    type: formData.salaryType,
                    fixedAmount: Number(formData.fixedAmount) || 0,
                    frequency: formData.frequency,
                    commission: {
                        enabled: formData.commissionEnabled,
                        type: formData.commissionType,
                        value: Number(formData.commissionValue) || 0
                    },
                    algorithmRules: formData.salaryType === 'algorithm' ? {
                        ratePerTask: Number(formData.ratePerTask) || 0,
                        ratePerOrder: Number(formData.ratePerOrder) || 0,
                        ratePerDay: Number(formData.ratePerDay) || 0,
                        ratePerHour: Number(formData.ratePerHour) || 0
                    } : undefined
                }
            };

            let response;
            if (staffToEdit) {
                response = await api.put(`/api/staff/stores/${storeId}/staff/${staffToEdit._id}`, payload);
            } else {
                response = await api.post(`/api/staff/stores/${storeId}/staff`, payload);
            }

            if (response.data.success) {
                toast.success(staffToEdit ? 'Staff updated successfully' : 'Staff invited successfully');
                onStaffAdded();
                onClose();
            }
        } catch (error) {
            console.error('Staff save error:', error);
            toast.error(error.response?.data?.error || 'Failed to save staff');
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
                className="relative w-full max-w-4xl bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
                {/* Header with Gradient */}
                <div className="relative p-8 border-b border-gray-800">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600" />
                    <div className="flex justify-between items-center">
                        <div>
                            <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                {staffToEdit ? `Edit Staff: ${staffToEdit.name}` : 'Add Staff Member'}
                            </h3>
                            <p className="text-gray-400 text-sm mt-1">Manage staff details and compensation structure</p>
                        </div>
                        <button 
                            onClick={onClose}
                            className="p-2 hover:bg-gray-800/50 rounded-xl transition-colors group"
                        >
                            <X className="w-6 h-6 text-gray-400 group-hover:text-white transition-colors" />
                        </button>
                    </div>
                    
                    {/* Steps */}
                    <div className="flex justify-center mt-6">
                        <div className="flex items-center gap-4">
                            {steps.map((step, index) => (
                                <div key={step.id} className="flex items-center gap-2">
                                    <div 
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${activeStep >= step.id 
                                            ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-lg' 
                                            : 'bg-gray-800/50 text-gray-500'}`}
                                    >
                                        <step.icon className="w-5 h-5" />
                                    </div>
                                    {index < steps.length - 1 && (
                                        <div className={`w-16 h-0.5 ${activeStep > step.id ? 'bg-purple-600' : 'bg-gray-800'}`} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                    <form id="addStaffForm" onSubmit={handleSubmit} className="space-y-8">
                        {/* Step 1: Basic Info */}
                        <AnimatePresence mode="wait">
                            {activeStep === 1 && (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                                <User className="w-4 h-4" />
                                                Personal Details
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Full Name"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                                />
                                                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="email"
                                                    required
                                                    placeholder="Email Address"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                                />
                                                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                                <Shield className="w-4 h-4" />
                                                Role Assignment
                                            </label>
                                            <div className="relative">
                                                <select
                                                    required
                                                    value={formData.roleId}
                                                    onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none appearance-none cursor-pointer"
                                                >
                                                    <option value="" className="bg-gray-900">Select Role</option>
                                                    {roles.map(role => (
                                                        <option key={role._id} value={role._id} className="bg-gray-900">
                                                            {role.name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <Shield className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                                            </div>
                                            
                                            {/* Role Preview */}
                                            {formData.roleId && (
                                                <motion.div 
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 p-4 rounded-2xl border border-purple-500/20"
                                                >
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Crown className="w-4 h-4 text-yellow-500" />
                                                        <span className="text-sm font-bold text-white">Role Selected</span>
                                                    </div>
                                                    <p className="text-xs text-gray-300">
                                                        {roles.find(r => r._id === formData.roleId)?.description || 'No description available'}
                                                    </p>
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Step 2: Compensation */}
                        <AnimatePresence mode="wait">
                            {activeStep === 2 && (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-8"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {[
                                            { id: 'fixed', label: 'Fixed Salary', icon: DollarSign, desc: 'Regular monthly payment' },
                                            { id: 'algorithm', label: 'Performance Based', icon: TrendingUp, desc: 'Pay based on metrics' },
                                            { id: 'none', label: 'No Salary', icon: Zap, desc: 'Volunteer/Intern' }
                                        ].map((type) => (
                                            <motion.button
                                                key={type.id}
                                                type="button"
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => setFormData({ ...formData, salaryType: type.id })}
                                                className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center gap-3 ${formData.salaryType === type.id
                                                    ? 'border-purple-500 bg-gradient-to-br from-purple-500/20 to-pink-500/20 shadow-xl shadow-purple-500/10'
                                                    : 'border-gray-700/50 bg-gray-800/30 hover:border-gray-600'
                                                    }`}
                                            >
                                                <div className={`p-3 rounded-xl ${formData.salaryType === type.id 
                                                    ? 'bg-gradient-to-br from-purple-600 to-pink-600' 
                                                    : 'bg-gray-700'}`}>
                                                    <type.icon className="w-6 h-6 text-white" />
                                                </div>
                                                <div className="text-center">
                                                    <div className="font-bold text-white">{type.label}</div>
                                                    <div className="text-xs text-gray-400 mt-1">{type.desc}</div>
                                                </div>
                                            </motion.button>
                                        ))}
                                    </div>

                                    {formData.salaryType === 'fixed' && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="grid grid-cols-1 md:grid-cols-2 gap-6"
                                        >
                                            <div className="relative">
                                                <label className="block text-sm font-medium text-gray-400 mb-2">Monthly Salary (₹)</label>
                                                <DollarSign className="absolute left-4 top-12 w-5 h-5 text-gray-500" />
                                                <input
                                                    type="number"
                                                    required
                                                    placeholder="Enter amount"
                                                    value={formData.fixedAmount}
                                                    onChange={(e) => setFormData({ ...formData, fixedAmount: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                                />
                                            </div>
                                            <div className="relative">
                                                <label className="block text-sm font-medium text-gray-400 mb-2">Payment Frequency</label>
                                                <Calendar className="absolute left-4 top-12 w-5 h-5 text-gray-500" />
                                                <select
                                                    value={formData.frequency}
                                                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                                                    className="w-full pl-12 pr-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none appearance-none cursor-pointer"
                                                >
                                                    <option value="monthly" className="bg-gray-900">Monthly</option>
                                                    <option value="weekly" className="bg-gray-900">Weekly</option>
                                                    <option value="daily" className="bg-gray-900">Daily</option>
                                                </select>
                                            </div>
                                        </motion.div>
                                    )}

                                    {formData.salaryType === 'algorithm' && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 p-6 rounded-2xl border border-blue-500/20"
                                        >
                                            <div className="flex items-center gap-2 mb-4">
                                                <Calculator className="w-5 h-5 text-blue-400" />
                                                <h4 className="font-bold text-white">Performance Rates (₹)</h4>
                                            </div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-xs text-gray-400">Per Task</label>
                                                    <input
                                                        type="number"
                                                        placeholder="0"
                                                        value={formData.ratePerTask}
                                                        onChange={(e) => setFormData({ ...formData, ratePerTask: e.target.value })}
                                                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs text-gray-400">Per Order</label>
                                                    <input
                                                        type="number"
                                                        placeholder="0"
                                                        value={formData.ratePerOrder}
                                                        onChange={(e) => setFormData({ ...formData, ratePerOrder: e.target.value })}
                                                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs text-gray-400">Per Day</label>
                                                    <input
                                                        type="number"
                                                        placeholder="0"
                                                        value={formData.ratePerDay}
                                                        onChange={(e) => setFormData({ ...formData, ratePerDay: e.target.value })}
                                                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs text-gray-400">Per Hour</label>
                                                    <input
                                                        type="number"
                                                        placeholder="0"
                                                        value={formData.ratePerHour}
                                                        onChange={(e) => setFormData({ ...formData, ratePerHour: e.target.value })}
                                                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:border-blue-500 outline-none"
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Commission Toggle */}
                                    <div className="bg-gray-800/30 p-6 rounded-2xl border border-gray-700/50">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl">
                                                    <Percent className="w-5 h-5 text-white" />
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-white">Commission</h4>
                                                    <p className="text-sm text-gray-400">Additional performance incentives</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, commissionEnabled: !formData.commissionEnabled })}
                                                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${formData.commissionEnabled ? 'bg-green-600' : 'bg-gray-700'}`}
                                            >
                                                <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${formData.commissionEnabled ? 'translate-x-8' : 'translate-x-1'}`} />
                                            </button>
                                        </div>

                                        {formData.commissionEnabled && (
                                            <motion.div 
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                                            >
                                                <select
                                                    value={formData.commissionType}
                                                    onChange={(e) => setFormData({ ...formData, commissionType: e.target.value })}
                                                    className="px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:border-purple-500 outline-none"
                                                >
                                                    <option value="percentage" className="bg-gray-900">% Percentage</option>
                                                    <option value="fixed" className="bg-gray-900">Fixed Amount</option>
                                                </select>
                                                <input
                                                    type="number"
                                                    required
                                                    placeholder={formData.commissionType === 'percentage' ? 'Percentage value' : 'Fixed amount'}
                                                    value={formData.commissionValue}
                                                    onChange={(e) => setFormData({ ...formData, commissionValue: e.target.value })}
                                                    className="px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl focus:border-purple-500 outline-none"
                                                />
                                            </motion.div>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Step 3: Review & Confirm */}
                        <AnimatePresence mode="wait">
                            {activeStep === 3 && (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-8"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <h4 className="text-lg font-bold text-white flex items-center gap-2">
                                                <User className="w-5 h-5 text-purple-400" />
                                                Staff Details
                                            </h4>
                                            <div className="bg-gray-800/30 p-6 rounded-2xl border border-gray-700/50">
                                                <div className="space-y-4">
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-400">Name</span>
                                                        <span className="font-bold text-white">{formData.name}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-400">Email</span>
                                                        <span className="font-medium text-white">{formData.email}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-400">Role</span>
                                                        <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                                                            {roles.find(r => r._id === formData.roleId)?.name || 'Not selected'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <h4 className="text-lg font-bold text-white flex items-center gap-2">
                                                <DollarSign className="w-5 h-5 text-green-400" />
                                                Compensation Summary
                                            </h4>
                                            <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 p-6 rounded-2xl border border-gray-700/50">
                                                <div className="space-y-4">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-gray-400">Type</span>
                                                        <span className="font-bold text-white capitalize">{formData.salaryType}</span>
                                                    </div>
                                                    {formData.salaryType === 'fixed' && formData.fixedAmount && (
                                                        <div className="flex justify-between">
                                                            <span className="text-gray-400">Monthly Salary</span>
                                                            <span className="font-bold text-green-400">₹{Number(formData.fixedAmount).toLocaleString()}</span>
                                                        </div>
                                                    )}
                                                    {formData.commissionEnabled && formData.commissionValue && (
                                                        <div className="flex justify-between">
                                                            <span className="text-gray-400">Commission</span>
                                                            <span className="font-bold text-blue-400">
                                                                {formData.commissionType === 'percentage' ? `${formData.commissionValue}%` : `₹${formData.commissionValue}`}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {previewEarnings.total > 0 && (
                                                        <div className="pt-4 border-t border-gray-700">
                                                            <div className="flex justify-between items-center">
                                                                <span className="text-gray-300 font-bold">Total (Estimated)</span>
                                                                <span className="text-2xl font-bold text-white">
                                                                    ₹{previewEarnings.total.toLocaleString()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Earnings Preview Card */}
                                    {previewEarnings.total > 0 && (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-blue-500/10 p-6 rounded-2xl border border-purple-500/20"
                                        >
                                            <div className="flex items-center gap-3 mb-4">
                                                <Sparkles className="w-6 h-6 text-purple-400" />
                                                <h4 className="font-bold text-white">Earnings Preview</h4>
                                            </div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                {Object.entries(previewEarnings.breakdown).map(([key, value]) => (
                                                    <div key={key} className="text-center">
                                                        <div className="text-xs text-gray-400 uppercase mb-1">{key}</div>
                                                        <div className="text-xl font-bold text-white">₹{value.toLocaleString()}</div>
                                                    </div>
                                                ))}
                                                <div className="text-center">
                                                    <div className="text-xs text-gray-400 uppercase mb-1">Total</div>
                                                    <div className="text-2xl font-bold text-green-400">₹{previewEarnings.total.toLocaleString()}</div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </form>
                </div>

                {/* Footer */}
                <div className="p-8 border-t border-gray-800 bg-gradient-to-t from-gray-900 to-transparent flex justify-between items-center">
                    <div>
                        {activeStep === 3 && (
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <AlertCircle className="w-4 h-4" />
                                Review all details before submitting
                            </div>
                        )}
                    </div>
                    
                    <div className="flex gap-4">
                        {activeStep > 1 && (
                            <button
                                type="button"
                                onClick={() => setActiveStep(activeStep - 1)}
                                className="px-6 py-3 rounded-xl border-2 border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white transition-all font-semibold"
                            >
                                Back
                            </button>
                        )}
                        
                        <button
                            type={activeStep === 3 ? "submit" : "button"}
                            form={activeStep === 3 ? "addStaffForm" : undefined}
                            onClick={activeStep < 3 ? () => setActiveStep(activeStep + 1) : undefined}
                            disabled={loading}
                            className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-white hover:shadow-xl hover:shadow-purple-500/25 transition-all disabled:opacity-50 flex items-center gap-3"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : activeStep === 3 ? (
                                staffToEdit ? 'Save Changes' : 'Send Invitation'
                            ) : (
                                'Continue'
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default AddStaffModal;
