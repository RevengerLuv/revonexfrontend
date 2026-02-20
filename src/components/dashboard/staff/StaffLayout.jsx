import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, ClipboardList, Clock, DollarSign, BarChart3, UserPlus } from 'lucide-react';
import api from '../../../services/api';
// We will create these components in subsequent steps
import StaffList from './StaffList';
import RoleManager from './RoleManager';
import StaffProfile from './StaffProfile';
import TaskManager from './TaskManager';
import AttendanceView from './AttendanceView';
import PayrollManager from './PayrollManager';
import StaffAnalytics from './StaffAnalytics';
import AddStaffModal from './AddStaffModal';

const StaffLayout = ({ storeId }) => {
    const [activeTab, setActiveTab] = useState('list');
    const [selectedStaffId, setSelectedStaffId] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [roles, setRoles] = useState([]);

    useEffect(() => {
        if (storeId) {
            fetchRoles();
        }
    }, [storeId]);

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

    const handleViewProfile = (staffId) => {
        setSelectedStaffId(staffId);
        setActiveTab('profile');
    };

    const handleBackToStats = () => {
        setSelectedStaffId(null);
        setActiveTab('list');
    };

    const tabs = [
        { id: 'list', label: 'Staff List', icon: Users },
        { id: 'roles', label: 'Roles', icon: Shield },
        { id: 'tasks', label: 'Tasks', icon: ClipboardList },
        { id: 'attendance', label: 'Attendance', icon: Clock },
        { id: 'payroll', label: 'Payroll', icon: DollarSign },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ];

    /* Placeholder components until implemented */
    const renderContent = () => {
        switch (activeTab) {
            case 'list':
                return <StaffList storeId={storeId} onViewProfile={handleViewProfile} />;
            case 'profile':
                return <StaffProfile staffId={selectedStaffId} onBack={handleBackToStats} storeId={storeId} />;
            case 'roles':
                return <RoleManager storeId={storeId} />;
            case 'tasks':
                return <TaskManager storeId={storeId} />;
            case 'attendance':
                return <AttendanceView storeId={storeId} />;
            case 'payroll':
                return <PayrollManager storeId={storeId} />;
            case 'analytics':
                return <StaffAnalytics storeId={storeId} />;
            default:
                return null;
        }
    };

    return (
        <div className="p-4">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Staff Management
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Manage your workforce, assign roles, and track performance
                    </p>
                </div>
                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
                >
                    <UserPlus className="w-4 h-4" />
                    Add Staff
                </button>
            </div>

            <AddStaffModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                storeId={storeId}
                roles={roles}
                onStaffAdded={() => {
                    // We might need to refresh StaffList if it's the active tab
                    // But StaffList has its own fetch logic. 
                    // To be safe, we can trigger a state change or just rely on current logic.
                    setIsAddModalOpen(false);
                }}
            />

            {/* Tabs */}
            <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${activeTab === tab.id
                            ? 'bg-purple-600/20 text-purple-400 border border-purple-600/30'
                            : 'bg-gray-800/30 text-gray-400 border border-transparent hover:bg-gray-800/50'
                            }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-gray-900/30 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm min-h-[400px]"
            >
                {renderContent()}
            </motion.div>
        </div>
    );
};

export default StaffLayout;
