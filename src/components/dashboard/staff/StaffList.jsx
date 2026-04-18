import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Shield, Activity, MoreVertical, Plus, Eye, Edit2, XCircle, Trash2 } from 'lucide-react';
import api from '../../../services/api';
import AddStaffModal from './AddStaffModal';
import { toast } from 'react-hot-toast';

const StaffList = ({ storeId, onViewProfile }) => {
    const [staff, setStaff] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedStaff, setSelectedStaff] = useState(null);

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        fetchStaff();
        fetchRoles();
    }, [storeId]);

    const fetchStaff = async () => {
        try {
            const response = await api.get(`/api/staff/stores/${storeId}/staff`);
            if (response.data.success) {
                setStaff(response.data.staff);
            }
        } catch (error) {
            console.error('Failed to fetch staff:', error);
            toast.error('Failed to load staff list');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (memberId, status) => {
        const actionText = status === 'pending' ? 'cancel this invitation' : 'suspend this staff member';
        if (!window.confirm(`Are you sure you want to ${actionText}?`)) return;

        try {
            const response = await api.delete(`/api/staff/stores/${storeId}/staff/${memberId}`);
            if (response.data.success) {
                toast.success(response.data.message);
                fetchStaff();
            }
        } catch (error) {
            console.error('Failed to delete staff:', error);
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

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

    const getRoleColor = (roleName) => {
        const role = roles.find(r => r.name === roleName);
        return role ? role.color : '#6B7280';
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'text-green-400 bg-green-400/10 border-green-400/20';
            case 'pending': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
            case 'suspended': return 'text-red-400 bg-red-400/10 border-red-400/20';
            default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
        }
    };

    return (
        <div className="space-y-6">
            {/* Actions Bar */}
            <div className="flex justify-between items-center mb-6">
                <div className="relative w-64">
                    {/* Search input could go here */}
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-4 py-2 bg-purple-600 rounded-lg text-sm font-semibold hover:bg-purple-500 transition-colors flex items-center gap-2"
                >
                    <Plus className="w-4 h-4" /> Add Staff
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10 text-gray-500">Loading staff...</div>
            ) : staff.length === 0 ? (
                <div className="text-center py-16 bg-gray-800/20 rounded-2xl border border-gray-800 border-dashed">
                    <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <User className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-300">No Staff Members</h3>
                    <p className="text-gray-500 mb-6">Start building your team by adding staff.</p>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="px-6 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90"
                    >
                        Add Your First Staff
                    </button>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-800 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                                <th className="pb-3 pl-4">Member</th>
                                <th className="pb-3">Role</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3">Performance</th>
                                <th className="pb-3">Salary Type</th>
                                <th className="pb-3 text-right pr-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {staff.map((member) => (
                                <tr
                                    key={member._id}
                                    className="group hover:bg-gray-800/30 transition-colors cursor-pointer"
                                    onClick={() => onViewProfile && onViewProfile(member._id)}
                                >
                                    <td className="py-4 pl-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center text-purple-400 font-bold border border-purple-500/30">
                                                {member.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-200">{member.name}</div>
                                                <div className="text-sm text-gray-500">{member.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4">
                                        <div className="flex flex-wrap gap-1">
                                            {member.roles && member.roles.map(role => (
                                                <span key={role._id} className="px-2 py-0.5 rounded text-xs bg-gray-700 text-gray-300 border border-gray-600">
                                                    {role.name}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(member.status)} uppercase`}>
                                            {member.status}
                                        </span>
                                    </td>
                                    <td className="py-4">
                                        <div className="flex items-center gap-2">
                                            <Activity className="w-4 h-4 text-gray-500" />
                                            <span className={member.metrics?.performanceScore > 80 ? 'text-green-400' : 'text-gray-300'}>
                                                {member.metrics?.performanceScore || 0}%
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-4 text-sm text-gray-400 capitalize">
                                        {member.salaryConfig?.type}
                                    </td>
                                    <td className="py-4 pr-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onViewProfile && onViewProfile(member._id); }}
                                                className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 transition-colors"
                                                title="View Profile"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedStaff(member);
                                                    setIsAddModalOpen(true);
                                                }}
                                                className="p-2 hover:bg-purple-500/20 rounded-lg text-purple-400 transition-colors"
                                                title="Edit Permissions"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDelete(member._id, member.status); }}
                                                className={`p-2 rounded-lg transition-colors ${member.status === 'pending'
                                                    ? 'hover:bg-amber-500/20 text-amber-500'
                                                    : 'hover:bg-red-500/20 text-red-500'
                                                    }`}
                                                title={member.status === 'pending' ? "Cancel Invitation" : "Suspend Staff"}
                                            >
                                                {member.status === 'pending' ? <XCircle className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add/Edit Staff Modal */}
            <AddStaffModal
                isOpen={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setSelectedStaff(null);
                }}
                storeId={storeId}
                onStaffAdded={fetchStaff}
                roles={roles}
                staffToEdit={selectedStaff}
            />
        </div>
    );
};

export default StaffList;
