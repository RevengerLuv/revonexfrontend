import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Activity, Clock, CheckCircle, ArrowLeft, Star, Shield, Award, TrendingUp, TrendingDown, X } from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';
import AddStaffModal from './AddStaffModal';

const StaffProfile = ({ staffId, onBack, storeId }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [transactionModal, setTransactionModal] = useState({ isOpen: false, type: 'bonus' });
    const [transactionAmount, setTransactionAmount] = useState('');
    const [transactionDesc, setTransactionDesc] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [roles, setRoles] = useState([]);

    useEffect(() => {
        if (staffId && storeId) {
            fetchProfile();
            fetchRoles();
        }
    }, [staffId, storeId]);

    const fetchRoles = async () => {
        try {
            const response = await api.get(`/api/staff/stores/${storeId}/roles`);
            if (response.data.success) {
                setRoles(response.data.roles);
            }
        } catch (error) {
            console.error('Failed to fetch roles:', error);
        }
    };

    const fetchProfile = async () => {
        try {
            const response = await api.get(`/api/staff/stores/${storeId}/staff/${staffId}`);
            if (response.data.success) {
                setProfile(response.data.staff);
            }
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            toast.error('Failed to load staff profile');
        } finally {
            setLoading(false);
        }
    };

    const handleTransactionSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post(`/api/staff/stores/${storeId}/staff/${staffId}/transaction`, {
                type: transactionModal.type,
                amount: Number(transactionAmount),
                description: transactionDesc
            });

            if (response.data.success) {
                toast.success(`Successfully applied ${transactionModal.type}`);
                setTransactionModal({ ...transactionModal, isOpen: false });
                setTransactionAmount('');
                setTransactionDesc('');
                fetchProfile(); // Refresh to see updated stats
            }
        } catch (error) {
            console.error('Transaction error:', error);
            toast.error(error.response?.data?.error || 'Transaction failed');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading profile...</div>;
    if (!profile) return <div className="p-8 text-center text-red-400">Error loading profile</div>;

    const stats = profile.calculatedStats || profile.metrics || {};

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={onBack}
                    className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 text-gray-400" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold">{profile.name}</h1>
                    <p className="text-gray-400 text-sm flex items-center gap-2">
                        <Mail className="w-3 h-3" /> {profile.email}
                        <span>•</span>
                        <Shield className="w-3 h-3" /> {profile.roles?.map(r => r.name).join(', ') || 'Staff'}
                    </p>
                </div>
                <div className="ml-auto flex gap-3">
                    <button
                        onClick={() => setTransactionModal({ isOpen: true, type: 'bonus' })}
                        className="px-4 py-2 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg text-sm font-semibold hover:bg-green-500/20 flex items-center gap-2"
                    >
                        <TrendingUp className="w-4 h-4" /> Bonus
                    </button>
                    <button
                        onClick={() => setTransactionModal({ isOpen: true, type: 'deduction' })}
                        className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-sm font-semibold hover:bg-red-500/20 flex items-center gap-2"
                    >
                        <TrendingDown className="w-4 h-4" /> Deduct
                    </button>
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-750"
                    >
                        Edit Profile
                    </button>
                    <button className="px-4 py-2 bg-purple-600/20 text-purple-400 border border-purple-600/30 rounded-lg text-sm font-semibold">
                        View Payroll
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/50">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-green-500/10 rounded-lg">
                            <Award className="w-5 h-5 text-green-400" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold">{stats.performanceScore || 0}%</div>
                    <div className="text-xs text-gray-400">Performance Score</div>
                </div>

                <div className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/50">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-blue-500/10 rounded-lg">
                            <Clock className="w-5 h-5 text-blue-400" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold">{stats.attendanceRate || 0}%</div>
                    <div className="text-xs text-gray-400">Attendance Rate</div>
                </div>

                <div className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/50">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-purple-400" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold">{stats.completedTasks || 0}</div>
                    <div className="text-xs text-gray-400">Tasks Completed</div>
                </div>

                <div className="bg-gray-800/30 p-4 rounded-xl border border-gray-700/50">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-orange-500/10 rounded-lg">
                            <Activity className="w-5 h-5 text-orange-400" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold">{stats.totalHours || 0}h</div>
                    <div className="text-xs text-gray-400">Hours Worked</div>
                </div>
            </div>

            {/* Content Tabs */}
            <div className="border-b border-gray-800">
                <div className="flex gap-6">
                    {['Overview', 'Settings'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab.toLowerCase())}
                            className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === tab.toLowerCase()
                                ? 'text-white'
                                : 'text-gray-400 hover:text-gray-300'
                                }`}
                        >
                            {tab}
                            {activeTab === tab.toLowerCase() && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            <div className="min-h-[300px]">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-800/20 rounded-xl p-6 border border-gray-800">
                            <h3 className="font-bold mb-4 flex items-center gap-2">
                                <Activity className="w-4 h-4 text-purple-400" />
                                Work Info
                            </h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between py-2 border-b border-gray-800/50">
                                    <span className="text-gray-500">Joined Date</span>
                                    <span className="text-gray-300">{new Date(profile.joinedAt).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-gray-800/50">
                                    <span className="text-gray-500">Status</span>
                                    <span className="capitalize text-green-400">{profile.status}</span>
                                </div>
                                <div className="mt-4 pt-2">
                                    <h4 className="text-gray-400 text-xs uppercase font-bold mb-2">Estimated Earnings (Current Month)</h4>
                                    <div className="text-2xl font-bold text-white">
                                        ₹{stats.earnings?.estimatedTotal?.toFixed(2) || '0.00'}
                                    </div>
                                    <div className="text-xs text-gray-500 grid grid-cols-2 gap-2 mt-2">
                                        <span>Base: <span className="text-gray-300">₹{stats.earnings?.baseSalary?.toFixed(0)}</span></span>
                                        <span>Task: <span className="text-gray-300">₹{stats.earnings?.taskEarnings?.toFixed(0)}</span></span>
                                        <span>Attend: <span className="text-gray-300">₹{stats.earnings?.attendanceEarnings?.toFixed(0)}</span></span>
                                        <span className="text-green-400">Bonus: +₹{stats.earnings?.bonuses?.toFixed(0)}</span>
                                        <span className="text-red-400">Deduct: -₹{stats.earnings?.deductions?.toFixed(0)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'settings' && (
                    <div className="bg-gray-800/20 rounded-xl p-6 border border-gray-800">
                        <h3 className="font-bold mb-4 text-gray-300">Compensation Configuration</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-3 bg-gray-800/50 rounded-lg">
                                <span className="text-gray-400">Salary Type</span>
                                <span className="text-white font-medium capitalize">{profile.salaryConfig?.type}</span>
                            </div>

                            {profile.salaryConfig?.type === 'algorithm' && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 bg-gray-800/30 rounded-lg">
                                        <div className="text-gray-500 text-xs">Rate Per Task</div>
                                        <div className="text-lg font-bold">₹{profile.salaryConfig.algorithmRules?.ratePerTask}</div>
                                    </div>
                                    <div className="p-3 bg-gray-800/30 rounded-lg">
                                        <div className="text-gray-500 text-xs">Rate Per Order</div>
                                        <div className="text-lg font-bold">₹{profile.salaryConfig.algorithmRules?.ratePerOrder}</div>
                                    </div>
                                    <div className="p-3 bg-gray-800/30 rounded-lg">
                                        <div className="text-gray-500 text-xs">Rate Per Day</div>
                                        <div className="text-lg font-bold">₹{profile.salaryConfig.algorithmRules?.ratePerDay}</div>
                                    </div>
                                    <div className="p-3 bg-gray-800/30 rounded-lg">
                                        <div className="text-gray-500 text-xs">Rate Per Hour</div>
                                        <div className="text-lg font-bold">₹{profile.salaryConfig.algorithmRules?.ratePerHour}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Transaction Modal */}
            {transactionModal.isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setTransactionModal({ ...transactionModal, isOpen: false })} />
                    <div className="relative w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl shadow-xl overflow-hidden">
                        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                {transactionModal.type === 'bonus' ? <TrendingUp className="text-green-400" /> : <TrendingDown className="text-red-400" />}
                                {transactionModal.type === 'bonus' ? 'Give Bonus' : 'Apply Deduction'}
                            </h3>
                            <button onClick={() => setTransactionModal({ ...transactionModal, isOpen: false })} className="text-gray-400 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleTransactionSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Amount (₹)</label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    value={transactionAmount}
                                    onChange={(e) => setTransactionAmount(e.target.value)}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:border-purple-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-1">Description / Reason</label>
                                <textarea
                                    required
                                    rows="3"
                                    value={transactionDesc}
                                    onChange={(e) => setTransactionDesc(e.target.value)}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:border-purple-500 outline-none"
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setTransactionModal({ ...transactionModal, isOpen: false })}
                                    className="px-4 py-2 bg-gray-800 text-gray-300 rounded-lg hover:bg-gray-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className={`px-6 py-2 text-white rounded-lg font-semibold ${transactionModal.type === 'bonus' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                                >
                                    Confirm
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            <AddStaffModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                storeId={storeId}
                onStaffAdded={fetchProfile}
                roles={roles}
                staffToEdit={profile}
            />
        </div>
    );
};

export default StaffProfile;
