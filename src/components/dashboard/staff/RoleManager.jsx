import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield, Plus, Edit, Trash2, Check, X,
    ChevronDown, ChevronUp, Lock, Unlock, Star,
    Users, Settings, Eye, EyeOff, Zap, Sparkles,
    Package, ShoppingCart, BarChart3, Layout
} from 'lucide-react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';

const RoleManager = ({ storeId }) => {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [expandedRole, setExpandedRole] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    const initialFormState = {
        name: '',
        color: '#3B82F6',
        description: '',
        permissions: {
            inventory: { view: false, add: false, edit: false, delete: false },
            orders: { view: false, manage: false, refund: false },
            builder: { use_builder: false, edit_theme: false, edit_pages: false },
            analytics: { view_sales: false, view_staff: false },
            staff: { view: false, assign_tasks: false, manage_roles: false }
        }
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (!storeId) {
            setLoading(false);
            return;
        }
        fetchRoles();
    }, [storeId]);

    const fetchRoles = async () => {
        try {
            const response = await api.get(`/api/staff/stores/${storeId}/roles`);
            if (response.data.success) {
                setRoles(response.data.roles);
            }
        } catch (error) {
            console.error('Failed to fetch roles:', error);
            toast.error('Failed to load roles');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (role = null) => {
        if (role) {
            setEditingRole(role);
            setFormData({
                name: role.name,
                color: role.color,
                description: role.description || '',
                permissions: role.permissions
            });
        } else {
            setEditingRole(null);
            setFormData(initialFormState);
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingRole) {
                const response = await api.put(`/api/staff/stores/${storeId}/roles/${editingRole._id}`, formData);
                if (response.data.success) {
                    toast.success('Role updated successfully');
                    fetchRoles();
                    setIsModalOpen(false);
                }
            } else {
                const response = await api.post(`/api/staff/stores/${storeId}/roles`, formData);
                if (response.data.success) {
                    toast.success('Role created successfully');
                    fetchRoles();
                    setIsModalOpen(false);
                }
            }
        } catch (error) {
            console.error('Error saving role:', error);
            toast.error(error.response?.data?.error || 'Failed to save role');
        }
    };

    const handleDelete = async (roleId) => {
        if (!window.confirm('Are you sure you want to delete this role?')) return;
        try {
            const response = await api.delete(`/api/staff/stores/${storeId}/roles/${roleId}`);
            if (response.data.success) {
                toast.success('Role deleted');
                fetchRoles();
            }
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete role');
        }
    };

    const togglePermission = (category, perm) => {
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [category]: {
                    ...prev.permissions[category],
                    [perm]: !prev.permissions[category][perm]
                }
            }
        }));
    };

    const toggleAllPermissions = (category) => {
        const currentPerms = formData.permissions[category];
        const allEnabled = Object.values(currentPerms).every(v => v);
        setFormData(prev => ({
            ...prev,
            permissions: {
                ...prev.permissions,
                [category]: Object.keys(currentPerms).reduce((acc, key) => ({
                    ...acc,
                    [key]: !allEnabled
                }), {})
            }
        }));
    };

    const PermissionSection = ({ title, category, options, icon }) => (
        <div className="mb-4 bg-gray-800/30 p-5 rounded-2xl border border-gray-700/30 hover:border-purple-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                        {icon}
                    </div>
                    <h4 className="font-bold text-gray-300 capitalize">{title}</h4>
                </div>
                <button
                    type="button"
                    onClick={() => toggleAllPermissions(category)}
                    className="text-xs px-3 py-1 bg-gray-700/50 hover:bg-gray-700 rounded-lg transition-colors"
                >
                    {Object.values(options).every(v => v) ? 'Deselect All' : 'Select All'}
                </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
                {Object.keys(options).map(key => (
                    <label key={key} className="flex items-center space-x-3 cursor-pointer select-none p-2 hover:bg-gray-700/30 rounded-lg transition-colors">
                        <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.permissions[category][key]
                            ? 'bg-gradient-to-br from-purple-600 to-pink-600 border-purple-600'
                            : 'border-gray-600 hover:border-gray-500'
                            }`}
                            onClick={() => togglePermission(category, key)}
                        >
                            {formData.permissions[category][key] && <Check className="w-3 h-3 text-white" />}
                        </div>
                        <span className="text-sm text-gray-400 capitalize flex-1">
                            {key.replace(/_/g, ' ')}
                        </span>
                        <div className={`w-2 h-2 rounded-full ${formData.permissions[category][key] ? 'bg-purple-500' : 'bg-gray-700'}`} />
                    </label>
                ))}
            </div>
        </div>
    );

    const filteredRoles = roles.filter(role =>
        role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (role.description && role.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                        Roles & Permissions
                    </h1>
                    <p className="text-gray-400 mt-2">Manage access levels and permissions for your team</p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search roles..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2.5 bg-gray-800/30 border-2 border-gray-700/50 rounded-xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all w-64"
                        />
                        <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
                    </div>

                    <button
                        onClick={() => handleOpenModal()}
                        className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-bold text-white hover:shadow-xl hover:shadow-purple-500/25 transition-all flex items-center gap-3"
                    >
                        <Plus className="w-5 h-5" />
                        Create Role
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Total Roles</p>
                            <p className="text-3xl font-bold text-white">{roles.length}</p>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl">
                            <Shield className="w-6 h-6 text-purple-400" />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Custom Roles</p>
                            <p className="text-3xl font-bold text-white">{roles.filter(r => !r.isSystem).length}</p>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl">
                            <Users className="w-6 h-6 text-blue-400" />
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">System Roles</p>
                            <p className="text-3xl font-bold text-white">{roles.filter(r => r.isSystem).length}</p>
                        </div>
                        <div className="p-3 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-xl">
                            <Lock className="w-6 h-6 text-green-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Roles Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-64 bg-gray-800/30 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : filteredRoles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filteredRoles.map((role, index) => (
                            <motion.div
                                key={role._id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-gradient-to-br from-gray-900/40 via-gray-900/20 to-transparent border border-gray-800/50 rounded-2xl p-6 hover:border-purple-500/30 hover:shadow-xl hover:shadow-purple-500/10 transition-all group"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{
                                            background: `linear-gradient(135deg, ${role.color}20, ${role.color}40)`,
                                            border: `2px solid ${role.color}30`
                                        }}>
                                            {role.isSystem ? (
                                                <Lock className="w-6 h-6" style={{ color: role.color }} />
                                            ) : (
                                                <Shield className="w-6 h-6" style={{ color: role.color }} />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-bold text-xl text-white group-hover:text-purple-400 transition-colors">
                                                    {role.name}
                                                </h3>
                                                {role.isSystem && (
                                                    <span className="px-2 py-0.5 bg-gray-700/50 text-gray-400 text-xs rounded-full">
                                                        System
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                {role.description || 'No description'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => handleOpenModal(role)}
                                            className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 hover:text-white transition-colors"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        {!role.isSystem && (
                                            <button
                                                onClick={() => handleDelete(role._id)}
                                                className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 hover:text-red-300 transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-400">Permissions</span>
                                        <button
                                            onClick={() => setExpandedRole(expandedRole === role._id ? null : role._id)}
                                            className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
                                        >
                                            {expandedRole === role._id ? 'Show Less' : 'Show Details'}
                                            {expandedRole === role._id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                        </button>
                                    </div>

                                    <AnimatePresence>
                                        {expandedRole === role._id && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="space-y-2"
                                            >
                                                {Object.entries(role.permissions).map(([category, perms]) => {
                                                    const activeCount = Object.values(perms).filter(Boolean).length;
                                                    if (activeCount === 0) return null;
                                                    return (
                                                        <div key={category} className="flex justify-between items-center text-sm p-2 bg-gray-800/30 rounded-lg">
                                                            <span className="text-gray-400 capitalize">{category}</span>
                                                            <span className="text-white font-bold">{activeCount} perms</span>
                                                        </div>
                                                    );
                                                })}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-purple-600 to-pink-600"
                                            style={{
                                                width: `${(Object.values(role.permissions).reduce((acc, perms) =>
                                                    acc + Object.values(perms).filter(Boolean).length, 0) /
                                                    (Object.keys(role.permissions).length * 3)) * 100}%`
                                            }}
                                        />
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
                        <Shield className="w-12 h-12 text-gray-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-400 mb-2">No Roles Found</h3>
                    <p className="text-gray-500 text-center max-w-md">
                        {searchTerm
                            ? 'No roles match your search. Try a different term.'
                            : 'Create your first role to get started.'}
                    </p>
                </motion.div>
            )}

            {/* Create/Edit Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/70 backdrop-blur-md"
                            onClick={() => setIsModalOpen(false)}
                        />

                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-4xl bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                        >
                            <div className="relative p-8 border-b border-gray-800">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600" />
                                <div className="flex justify-between items-center">
                                    <h3 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                        {editingRole ? 'Edit Role' : 'Create New Role'}
                                    </h3>
                                    <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>
                                <p className="text-gray-400 text-sm mt-2">
                                    Configure role details and permissions
                                </p>
                            </div>

                            <div className="p-8 overflow-y-auto flex-1 custom-scrollbar">
                                <form id="roleForm" onSubmit={handleSubmit} className="space-y-8">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div className="space-y-4">
                                                <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                                    <Star className="w-4 h-4" />
                                                    Role Details
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="w-full px-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all"
                                                    placeholder="e.g. Manager"
                                                    required
                                                />

                                                <textarea
                                                    value={formData.description}
                                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                    className="w-full px-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none"
                                                    placeholder="Role description (optional)"
                                                    rows={3}
                                                />
                                            </div>

                                            <div className="space-y-4">
                                                <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                                                    <Sparkles className="w-4 h-4" />
                                                    Role Color
                                                </label>
                                                <div className="flex gap-4 items-center">
                                                    <input
                                                        type="color"
                                                        value={formData.color}
                                                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                                                        className="h-14 w-20 bg-transparent border-0 cursor-pointer rounded-xl"
                                                    />
                                                    <div className="flex-1 px-4 py-4 bg-gray-800/30 border-2 border-gray-700/50 rounded-2xl text-gray-400 flex items-center justify-between">
                                                        <span>{formData.color}</span>
                                                        <div
                                                            className="w-8 h-8 rounded-lg"
                                                            style={{ backgroundColor: formData.color }}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="flex items-center gap-3 mb-4">
                                                <Zap className="w-6 h-6 text-purple-400" />
                                                <h4 className="font-bold text-white">Quick Templates</h4>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3">
                                                {[
                                                    { name: 'Admin', color: '#ef4444', icon: Settings },
                                                    { name: 'Manager', color: '#f59e0b', icon: Users },
                                                    { name: 'Staff', color: '#3b82f6', icon: Shield },
                                                    { name: 'Viewer', color: '#10b981', icon: Eye }
                                                ].map(template => (
                                                    <button
                                                        key={template.name}
                                                        type="button"
                                                        onClick={() => {
                                                            setFormData({
                                                                ...formData,
                                                                name: template.name,
                                                                color: template.color
                                                            });
                                                        }}
                                                        className="p-4 rounded-xl border-2 border-gray-700/50 hover:border-gray-600 transition-all text-left group"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div
                                                                className="p-2 rounded-lg"
                                                                style={{ backgroundColor: `${template.color}20` }}
                                                            >
                                                                <template.icon className="w-5 h-5" style={{ color: template.color }} />
                                                            </div>
                                                            <div>
                                                                <div className="font-bold text-white">{template.name}</div>
                                                                <div className="text-xs text-gray-500">Click to apply</div>
                                                            </div>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-xl font-bold text-white mb-6 border-b border-gray-800 pb-4 flex items-center gap-3">
                                            <Lock className="w-6 h-6 text-purple-400" />
                                            Permissions Configuration
                                        </h3>
                                        <div className="space-y-6">
                                            <PermissionSection
                                                title="Inventory"
                                                category="inventory"
                                                options={initialFormState.permissions.inventory}
                                                icon={<Package className="w-5 h-5 text-blue-400" />}
                                            />
                                            <PermissionSection
                                                title="Orders"
                                                category="orders"
                                                options={initialFormState.permissions.orders}
                                                icon={<ShoppingCart className="w-5 h-5 text-green-400" />}
                                            />
                                            <PermissionSection
                                                title="Store Builder"
                                                category="builder"
                                                options={initialFormState.permissions.builder}
                                                icon={<Layout className="w-5 h-5 text-purple-400" />}
                                            />
                                            <PermissionSection
                                                title="Analytics"
                                                category="analytics"
                                                options={initialFormState.permissions.analytics}
                                                icon={<BarChart3 className="w-5 h-5 text-yellow-400" />}
                                            />
                                            <PermissionSection
                                                title="Staff Management"
                                                category="staff"
                                                options={initialFormState.permissions.staff}
                                                icon={<Users className="w-5 h-5 text-red-400" />}
                                            />
                                        </div>
                                    </div>
                                </form>
                            </div>

                            <div className="p-8 border-t border-gray-800 bg-gradient-to-t from-gray-900 to-transparent flex justify-end gap-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-3 rounded-xl border-2 border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-white transition-all font-semibold"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    form="roleForm"
                                    className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 font-bold text-white hover:shadow-xl hover:shadow-purple-500/25 transition-all flex items-center gap-3"
                                >
                                    <Check className="w-5 h-5" />
                                    {editingRole ? 'Save Changes' : 'Create Role'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default RoleManager;
