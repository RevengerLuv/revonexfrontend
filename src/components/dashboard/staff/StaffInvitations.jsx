import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User, Store, Check, X, Clock, Briefcase, DollarSign,
    Zap, Sparkles, Target, Award, Bell, Mail, ArrowRight, RefreshCw
} from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const StaffInvitations = ({ invitations, onActionComplete }) => {
    const [processingId, setProcessingId] = useState(null);
    const [filter, setFilter] = useState('all');
    const [selectedInvite, setSelectedInvite] = useState(null);

    const handleAction = async (invitationId, action) => {
        setProcessingId(invitationId);
        try {
            const response = await api.put(`/api/staff/invitations/${invitationId}/respond`, { action });
            if (response.data.success) {
                toast.success(action === 'accept' ? 'Invitation accepted!' : 'Invitation declined');
                if (onActionComplete) onActionComplete();
            }
        } catch (error) {
            console.error('Failed to respond to invitation:', error);
            toast.error(error.response?.data?.error || 'Action failed');
        } finally {
            setProcessingId(null);
        }
    };

    const filteredInvitations = invitations.filter(invite => {
        if (filter === 'all') return true;
        return true; // Add filtering logic if needed
    });

    if (!invitations || invitations.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-20 bg-gradient-to-br from-gray-900/40 via-gray-900/20 to-transparent rounded-3xl border-2 border-dashed border-gray-800/50"
            >
                <div className="w-32 h-32 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center mb-8 shadow-2xl">
                    <Mail className="w-16 h-16 text-gray-600" />
                </div>
                <h3 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-3">
                    No Pending Invitations
                </h3>
                <p className="text-gray-500 text-center max-w-md mb-8">
                    You don't have any requests to join a store team right now.
                    New invitations will appear here automatically.
                </p>
                <button className="px-6 py-3 bg-gradient-to-r from-gray-800 to-gray-900 border-2 border-gray-700/50 rounded-xl hover:border-gray-600 transition-all font-semibold flex items-center gap-3">
                    <RefreshCw className="w-4 h-4" />
                    Check for New Invites
                </button>
            </motion.div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                        Staff Invitations
                    </h1>
                    <p className="text-gray-400 mt-2">Review and respond to store collaboration requests</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex bg-gray-800/50 p-1 rounded-xl">
                        {['all', 'new', 'expiring'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                                    }`}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>

                    <div className="relative">
                        <Bell className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <span className="pl-10 pr-4 py-2 bg-gray-800/30 border-2 border-gray-700/50 rounded-xl text-sm text-gray-400">
                            {invitations.length} pending
                        </span>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: 'Total Invites', value: invitations.length, icon: Mail, color: 'from-blue-500 to-cyan-500' },
                    { label: 'New Today', value: invitations.filter(i => i.isNew).length, icon: Bell, color: 'from-purple-500 to-pink-500' },
                    { label: 'Expiring Soon', value: invitations.filter(i => i.isExpiring).length, icon: Clock, color: 'from-yellow-500 to-orange-500' }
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
                    </motion.div>
                ))}
            </div>

            {/* Invitations Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence>
                    {filteredInvitations.map((invite, index) => (
                        <motion.div
                            key={invite._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-gradient-to-br from-gray-900/40 via-gray-900/20 to-transparent border border-gray-800/50 rounded-2xl p-6 relative overflow-hidden group hover:border-purple-500/30 hover:shadow-xl hover:shadow-purple-500/10 transition-all"
                        >
                            {/* Background Glow */}
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 opacity-50" />

                            {/* Status Badge */}
                            <div className="absolute top-4 right-4">
                                {invite.isNew ? (
                                    <div className="px-3 py-1 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-full text-xs font-bold text-green-400 flex items-center gap-1">
                                        <Sparkles className="w-3 h-3" />
                                        NEW
                                    </div>
                                ) : invite.isExpiring ? (
                                    <div className="px-3 py-1 bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/30 rounded-full text-xs font-bold text-red-400 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        EXPIRING
                                    </div>
                                ) : null}
                            </div>

                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center border border-purple-500/30">
                                            <Store className="w-7 h-7 text-purple-400" />
                                        </div>
                                        {invite.isNew && (
                                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full border-2 border-gray-900 animate-pulse" />
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-xl text-white group-hover:text-purple-400 transition-colors">
                                            {invite.storeId?.storeName || 'Store Invitation'}
                                        </h3>
                                        <p className="text-gray-500 text-sm flex items-center gap-2">
                                            <Clock className="w-3 h-3" />
                                            Sent {new Date(invite.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white/5 rounded-xl p-4 mb-6 space-y-3 border border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-500/10 rounded-lg">
                                        <Briefcase className="w-4 h-4 text-blue-400" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400">Role</div>
                                        <div className="font-semibold text-white">Senior Staff Member</div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-500/10 rounded-lg">
                                        <DollarSign className="w-4 h-4 text-green-400" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400">Compensation</div>
                                        <div className="font-semibold text-white capitalize">
                                            {invite.salaryConfig?.type || 'Performance-based'} • ₹{invite.salaryConfig?.estimatedEarnings?.toLocaleString() || 'TBD'}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-500/10 rounded-lg">
                                        <Target className="w-4 h-4 text-purple-400" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-400">Permissions</div>
                                        <div className="font-semibold text-white">Full Store Access</div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleAction(invite._id, 'accept')}
                                    disabled={processingId === invite._id}
                                    className="flex-1 py-3.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-white hover:shadow-xl hover:shadow-purple-500/25 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                                >
                                    {processingId === invite._id ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>
                                            <Check className="w-5 h-5" />
                                            Accept Invitation
                                        </>
                                    )}
                                </motion.button>

                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => handleAction(invite._id, 'reject')}
                                    disabled={processingId === invite._id}
                                    className="px-5 py-3.5 bg-gray-800/50 hover:bg-red-500/20 hover:border-red-500/30 border-2 border-gray-700/50 rounded-xl font-bold text-sm transition-all text-gray-400 hover:text-red-400 flex items-center justify-center gap-2"
                                >
                                    <X className="w-4 h-4" />
                                </motion.button>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-800/30">
                                <button
                                    onClick={() => setSelectedInvite(selectedInvite === invite._id ? null : invite._id)}
                                    className="text-sm text-gray-500 hover:text-white transition-colors flex items-center gap-1 w-full justify-center"
                                >
                                    View Details
                                    <ArrowRight className={`w-3 h-3 transition-transform ${selectedInvite === invite._id ? 'rotate-90' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {selectedInvite === invite._id && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="mt-4 pt-4 border-t border-gray-800/30"
                                        >
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Invited By</span>
                                                    <span className="text-white">{invite.invitedBy?.name || 'Store Owner'}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Expires</span>
                                                    <span className="text-white">
                                                        {new Date(invite.expiresAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-500">Store Type</span>
                                                    <span className="text-white">{invite.storeId?.type || 'E-commerce'}</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Information Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-8 p-6 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border border-blue-500/20 rounded-2xl flex gap-6 items-start"
            >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <Award className="w-6 h-6 text-blue-400" />
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-blue-400 mb-2 flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        Team Access Information
                    </h4>
                    <p className="text-gray-300 leading-relaxed">
                        Accepting an invitation grants you access to the store's dashboard with the assigned role permissions.
                        You can switch between stores using the store selector in the sidebar. Each store maintains separate
                        tasks, attendance, and payroll data.
                    </p>
                    <div className="mt-4 flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2 text-gray-400">
                            <div className="w-2 h-2 bg-green-500 rounded-full" />
                            <span>Full dashboard access</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                            <span>Role-based permissions</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-400">
                            <div className="w-2 h-2 bg-purple-500 rounded-full" />
                            <span>Multi-store support</span>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default StaffInvitations;
