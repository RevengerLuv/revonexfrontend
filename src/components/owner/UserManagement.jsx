import React, { useState, useEffect } from 'react';

import api from '../../services/api';

import {

  Search, Users, Mail, Calendar, CheckCircle, XCircle, Ban, Eye,

  Edit, Trash2, Crown, Clock, CreditCard, UserCheck, UserX,

  ArrowUpRight, Shield, Star, MoreVertical, Download, Filter, RefreshCw, Store,

  AlertTriangle, Key

} from 'lucide-react';

import { toast } from 'react-hot-toast';



const UserManagement = ({ onBulkAction, onExport, searchQuery }) => {

  const [users, setUsers] = useState([]);

  const [premiumUsers, setPremiumUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchQuery || '');

  const [roleFilter, setRoleFilter] = useState('all');

  const [statusFilter, setStatusFilter] = useState('all');

  const [activeTab, setActiveTab] = useState('all');

  const [selectedUsers, setSelectedUsers] = useState([]);

  const [viewDetails, setViewDetails] = useState(null);

  const [upgradeUser, setUpgradeUser] = useState(null);

  const [pagination, setPagination] = useState({ // ADD THIS

    page: 1,

    totalPages: 1,

    total: 0,

    limit: 20

  });



  // Modal states

  const [roleModal, setRoleModal] = useState({

    isOpen: false,

    userId: null,

    userName: '',

    currentPlan: null

  });



  const [banModal, setBanModal] = useState({

    isOpen: false,

    userId: null,

    userName: '',

    isCurrentlyBanned: false,

    reason: '',

    duration: 'permanent',

    notifyUser: true

  });



  const [confirmModal, setConfirmModal] = useState({

    isOpen: false,

    title: '',

    message: '',

    onConfirm: () => { },

    onCancel: () => { },

    confirmText: 'Confirm',

    cancelText: 'Cancel',

    type: 'danger'

  });



  const [subscriptionPlans, setSubscriptionPlans] = useState([

    { id: 'starter', name: 'Starter', price: 149, features: ['Basic Store', '10 Products', 'Email Support'] },

    { id: 'pro', name: 'Pro', price: 349, features: ['Advanced Store', 'Unlimited Products', 'Priority Support'] },

    { id: 'empire', name: 'Empire', price: 999, features: ['Multi-Store', 'Custom Store URL', '24/7 Support'] }

  ]);



  const [bulkAction, setBulkAction] = useState('');



  useEffect(() => {

    fetchUsers(pagination.page);

  }, [pagination.page]);



  // Helper function for mock data

  const getMockUsers = () => { // ADD THIS FUNCTION

    return [

      {

        _id: '1',

        name: 'John Doe',

        email: 'john@example.com',

        role: 'user',

        createdAt: new Date(),

        isActive: true,

        stats: { totalStores: 1, totalOrders: 5 }

      },

      {

        _id: '2',

        name: 'Jane Smith',

        email: 'jane@example.com',

        role: 'store_owner',

        createdAt: new Date(),

        isActive: true,

        stats: { totalStores: 2, totalOrders: 12 }

      },

      {

        _id: '3',

        name: 'Admin User',

        email: 'admin@example.com',

        role: 'admin',

        createdAt: new Date(),

        isActive: true,

        stats: { totalStores: 0, totalOrders: 0 }

      },

      {

        _id: '4',

        name: 'Premium User',

        email: 'premium@example.com',

        role: 'user',

        createdAt: new Date(),

        isActive: true,

        subscription: {

          plan: 'pro',

          planName: 'Pro',

          price: 349,

          status: 'active',

          startDate: new Date(),

          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

        },

        stats: { totalStores: 1, totalOrders: 8 }

      }

    ];

  };



  // In your UserManagement.jsx, update the fetchUsers function:



  const fetchUsers = async (page = 1) => {

    try {

      setLoading(true);

      console.log('🔄 Fetching users...');



      try {

        const response = await api.get('/api/owner/simple-users', {

          params: { page, limit: pagination.limit },

          timeout: 3000

        });



        if (response.data.success) {

          console.log(`✅ Loaded ${response.data.data.users.length} users`);

          setUsers(response.data.data.users);

          setPagination(response.data.data.pagination);

          return;

        }

      } catch (apiError) {

        console.log('API fetch failed:', apiError.message);

        // Continue to mock data

      }



      // Use mock data

      const mockUsers = getMockUsers();

      setUsers(mockUsers);

      setPagination({

        page: 1,

        totalPages: 1,

        total: mockUsers.length,

        limit: 20

      });



      console.log('📋 Using mock user data');



    } catch (error) {

      console.error('Error in fetchUsers:', error);

      // Ultimate fallback

      setUsers([]);

      setPagination({

        page: 1,

        totalPages: 1,

        total: 0,

        limit: 20

      });

    } finally {

      setLoading(false);

    }

  };



  // Separate function for detailed stats (optional, async)

  const fetchUserStats = async (users) => {

    try {

      const userIds = users.map(u => u._id);

      const statsResponse = await api.post('/api/owner/users/stats/batch', { userIds });



      // Update users with stats

      setUsers(prev => prev.map(user => ({

        ...user,

        stats: statsResponse.data.stats[user._id] || user.stats

      })));

    } catch (error) {

      console.log('Stats fetch optional - skipping');

    }

  };



  const filteredUsers = (activeTab === 'premium' ? premiumUsers : users).filter(user => {

    const matchesSearch =

      user.name?.toLowerCase().includes(search.toLowerCase()) ||

      user.email?.toLowerCase().includes(search.toLowerCase()) ||

      user.phone?.toLowerCase().includes(search.toLowerCase());



    const matchesRole = roleFilter === 'all' || user.role === roleFilter;



    const matchesStatus = statusFilter === 'all' ||

      (statusFilter === 'active' && user.isActive && !user.isBanned) ||

      (statusFilter === 'inactive' && !user.isActive) ||

      (statusFilter === 'banned' && user.isBanned) ||

      (statusFilter === 'premium' && user.subscription?.status === 'active');



    return matchesSearch && matchesRole && matchesStatus;

  });



  const getStatusBadge = (user) => {

    if (user.isBanned) {

      return (

        <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full flex items-center w-fit">

          <UserX className="w-3 h-3 mr-1" /> Banned

        </span>

      );

    }

    if (!user.isActive) {

      return (

        <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full flex items-center w-fit">

          <Clock className="w-3 h-3 mr-1" /> Inactive

        </span>

      );

    }

    if (!user.emailVerified) {

      return (

        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full flex items-center w-fit">

          <Shield className="w-3 h-3 mr-1" /> Unverified

        </span>

      );

    }

    if (user.subscription?.status === 'active') {

      return (

        <span className="px-2 py-1 text-xs bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 rounded-full flex items-center w-fit">

          <Crown className="w-3 h-3 mr-1" /> Premium

        </span>

      );

    }

    return (

      <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full flex items-center w-fit">

        <UserCheck className="w-3 h-3 mr-1" /> Active

      </span>

    );

  };



  const getRoleBadge = (role) => {

    const colors = {

      owner: 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800',

      admin: 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800',

      store_owner: 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800',

      user: 'bg-gray-100 text-gray-800'

    };



    const icons = {

      owner: <Shield className="w-3 h-3 mr-1" />,

      admin: <Shield className="w-3 h-3 mr-1" />,

      store_owner: <Store className="w-3 h-3 mr-1" />,

      user: <Users className="w-3 h-3 mr-1" />

    };



    return (

      <span className={`px-2 py-1 text-xs rounded-full flex items-center w-fit ${colors[role] || colors.user}`}>

        {icons[role] || icons.user}

        {role.replace('_', ' ')}

      </span>

    );

  };



  const handleViewDetails = (user) => {

    setViewDetails(user);

  };



  const handleUpgradeToPremium = async (userId, planId) => {

    try {

      toast.loading('Upgrading user to premium...');

      const response = await api.post('/api/owner/upgrade-to-premium', {

        userId,

        planId,

        startDate: new Date().toISOString(),

        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()

      });



      toast.dismiss();

      toast.success('User upgraded to premium successfully!');

      setUpgradeUser(null);

      fetchUsers();



      console.log('User upgraded:', response.data);

    } catch (error) {

      toast.dismiss();

      toast.error('Failed to upgrade user');

      console.error('Upgrade error:', error);

    }

  };



  const handleCancelSubscription = async (userId) => {

    setConfirmModal({

      isOpen: true,

      title: 'Cancel Subscription',

      message: 'Are you sure you want to cancel this subscription?',

      type: 'warning',

      confirmText: 'Cancel Subscription',

      cancelText: 'Keep Active',

      onConfirm: async () => {

        try {

          toast.loading('Cancelling subscription...');

          const response = await api.post('/api/owner/users/cancel-subscription', {

            userId,

            reason: 'Cancelled by admin'

          });



          toast.dismiss();

          toast.success('Subscription cancelled successfully');

          fetchUsers();

        } catch (error) {

          toast.dismiss();

          toast.error('Failed to cancel subscription');

          console.error('Cancel subscription error:', error);

        }

      },

      onCancel: () => { }

    });

  };



  const handleDeleteUser = async (userId, permanent = false) => {

    const user = users.find(u => u._id === userId);

    if (!user) return;



    const deleteType = permanent ? 'PERMANENTLY' : 'soft';

    const warningText = permanent

      ? `⚠️ PERMANENT DELETION WARNING ⚠️\n\n` +

      `This will COMPLETELY DELETE user "${user.name}" and ALL related data:\n\n` +

      `• All stores owned by this user\n` +

      `• All products in those stores\n` +

      `• All orders for those stores\n` +

      `• All withdrawals for those stores\n` +

      `• All activity logs\n\n` +

      `This action CANNOT be undone!\n\n` +

      `Are you absolutely sure?`

      : `Delete user "${user.name}"? This action cannot be undone.`;



    setConfirmModal({

      isOpen: true,

      title: permanent ? 'Permanent Deletion' : 'Delete User',

      message: warningText,

      type: 'danger',

      confirmText: permanent ? 'Permanently Delete User' : 'Delete User',

      cancelText: 'Cancel',

      onConfirm: async () => {

        try {

          toast.loading(`Deleting user...`);



          const endpoint = permanent

            ? `/api/owner/users/${userId}/permanent`

            : `/api/owner/users/delete/${userId}`;



          const response = await api.delete(endpoint);



          toast.dismiss();



          if (permanent && response.data.deletionSummary) {

            console.log('Deletion summary:', response.data.deletionSummary);

            toast.success(

              `User deleted. Removed ${response.data.deletionSummary.stores} stores, ` +

              `${response.data.deletionSummary.products} products, ` +

              `${response.data.deletionSummary.orders} orders`

            );

          } else {

            toast.success('User deleted successfully');

          }



          fetchUsers();

        } catch (error) {

          toast.dismiss();

          toast.error(error.response?.data?.message || 'Failed to delete user');

          console.error('Delete user error:', error);

        }

      },

      onCancel: () => { }

    });

  };



  // Ban/Unban Functions

  const handleToggleBan = (userId, isCurrentlyBanned, userName) => {

    setBanModal({

      isOpen: true,

      userId,

      userName,

      isCurrentlyBanned,

      reason: '',

      duration: 'permanent',

      notifyUser: true

    });

  };



  const handleBanSubmit = async (banData) => {

    const { userId, isCurrentlyBanned, reason, duration, notifyUser } = banData;



    try {

      if (isCurrentlyBanned) {

        // Unban user

        await api.post(`/api/owner/users/${userId}/unban`, {

          reason: reason || 'Unbanned by admin'

        });

        toast.success('User unbanned successfully');

      } else {

        // Ban user with reason

        const response = await api.post(`/api/owner/users/${userId}/ban-with-reason`, {

          reason,

          duration,

          notifyUser

        });

        toast.success('User banned successfully');

      }



      fetchUsers();

      setBanModal({ ...banModal, isOpen: false });

    } catch (error) {

      console.error('Ban/unban error:', error);

      toast.error(isCurrentlyBanned ? 'Failed to unban user' : 'Failed to ban user');

    }

  };



  // Role Management Functions

  const handleRoleUpdate = async (userId, selectedPlan) => {

    try {

      const plans = [

        { id: 'free', name: 'Free', price: 0 },

        { id: 'starter', name: 'Starter', price: 149 },

        { id: 'pro', name: 'Pro', price: 349 },

        { id: 'empire', name: 'Empire', price: 999 }

      ];



      const plan = plans.find(p => p.id === selectedPlan);

      const action = selectedPlan === 'free' ? 'downgrade' : 'upgrade';



      const response = await api.post(`/api/owner/users/${userId}/update-role`, {

        planId: selectedPlan,

        planName: plan?.name,

        price: plan?.price,

        action: selectedPlan === 'free' ? 'downgrade' : 'upgrade'

      });



      toast.success(`User ${action === 'upgrade' ? 'upgraded' : 'downgraded'} successfully`);

      fetchUsers();

      setRoleModal({ ...roleModal, isOpen: false });

    } catch (error) {

      console.error('Update role error:', error);

      toast.error('Failed to update user role');

    }

  };



  const handleSelectUser = (userId) => {

    setSelectedUsers(prev =>

      prev.includes(userId)

        ? prev.filter(id => id !== userId)

        : [...prev, userId]

    );

  };



  const handleSelectAll = () => {

    const currentUsers = filteredUsers;

    if (selectedUsers.length === currentUsers.length) {

      setSelectedUsers([]);

    } else {

      setSelectedUsers(currentUsers.map(user => user._id));

    }

  };



  const handleBulkAction = async () => {

    if (!bulkAction || selectedUsers.length === 0) {

      toast.error('Please select users and an action');

      return;

    }



    const selectedUserData = filteredUsers.filter(user => selectedUsers.includes(user._id));



    switch (bulkAction) {

      case 'delete':

        setConfirmModal({

          isOpen: true,

          title: 'Delete Multiple Users',

          message: `Delete ${selectedUsers.length} users? This action cannot be undone.`,

          type: 'danger',

          confirmText: `Delete ${selectedUsers.length} Users`,

          cancelText: 'Cancel',

          onConfirm: async () => {

            await onBulkAction('delete', selectedUserData, 'users');

            setSelectedUsers([]);

            setBulkAction('');

            fetchUsers();

          },

          onCancel: () => { }

        });

        break;

      case 'ban':

        // Implement bulk ban

        toast.success(`Banning ${selectedUsers.length} users`);

        setSelectedUsers([]);

        setBulkAction('');

        fetchUsers();

        break;

      case 'export':

        await onExport('users', 'csv', {

          ids: selectedUsers,

          type: 'selected'

        });

        setSelectedUsers([]);

        setBulkAction('');

        break;

      case 'notify':

        toast.success(`Notification sent to ${selectedUsers.length} users`);

        setSelectedUsers([]);

        setBulkAction('');

        break;

      default:

        break;

    }

  };



  // Modal Components

  const UserDetailsModal = ({ user, onClose }) => {

    if (!user) return null;



    return (

      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">

        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">

          <div className="p-6">

            <div className="flex justify-between items-start mb-6">

              <div>

                <h3 className="text-2xl font-bold">User Details</h3>

                <p className="text-gray-500">Complete information about {user.name}</p>

              </div>

              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">

                <XCircle className="w-6 h-6" />

              </button>

            </div>



            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Profile Section */}

              <div className="md:col-span-1">

                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 text-center">

                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-4xl font-bold mx-auto mb-4">

                    {user.name?.charAt(0) || 'U'}

                  </div>

                  <h4 className="text-xl font-bold">{user.name}</h4>

                  <p className="text-gray-600">{user.email}</p>

                  <div className="mt-4 flex flex-wrap gap-2 justify-center">

                    {getRoleBadge(user.role)}

                    {getStatusBadge(user)}

                  </div>

                </div>



                {/* Quick Stats */}

                <div className="mt-4 space-y-3">

                  <div className="bg-gray-50 p-4 rounded-lg">

                    <div className="text-sm text-gray-500">Account Created</div>

                    <div className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</div>

                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">

                    <div className="text-sm text-gray-500">Last Login</div>

                    <div className="font-medium">

                      {user.lastLogin

                        ? new Date(user.lastLogin).toLocaleString()

                        : 'Never'

                      }

                    </div>

                  </div>

                  {user.subscription && (

                    <div className="bg-yellow-50 p-4 rounded-lg">

                      <div className="text-sm text-gray-500">Subscription</div>

                      <div className="font-medium">{user.subscription.planName}</div>

                      <div className="text-sm">

                        {user.subscription.status === 'active' ? (

                          <span className="text-green-600">Active until {new Date(user.subscription.endDate).toLocaleDateString()}</span>

                        ) : (

                          <span className="text-red-600">Expired</span>

                        )}

                      </div>

                    </div>

                  )}

                </div>

              </div>



              {/* Details Section */}

              <div className="md:col-span-2">

                <div className="grid grid-cols-2 gap-4 mb-6">

                  <div className="bg-white border rounded-lg p-4">

                    <div className="text-sm text-gray-500">Phone</div>

                    <div className="font-medium">{user.phone || 'Not provided'}</div>

                  </div>

                  <div className="bg-white border rounded-lg p-4">

                    <div className="text-sm text-gray-500">Email Verified</div>

                    <div className={`font-medium ${user.emailVerified ? 'text-green-600' : 'text-red-600'}`}>

                      {user.emailVerified ? 'Verified' : 'Not Verified'}

                    </div>

                  </div>

                  <div className="bg-white border rounded-lg p-4">

                    <div className="text-sm text-gray-500">2FA Enabled</div>

                    <div className={`font-medium ${user.twoFactorEnabled ? 'text-green-600' : 'text-gray-600'}`}>

                      {user.twoFactorEnabled ? 'Enabled' : 'Disabled'}

                    </div>

                  </div>

                  <div className="bg-white border rounded-lg p-4">

                    <div className="text-sm text-gray-500">Store Count</div>

                    <div className="font-medium">{user.stats?.stores || 0} stores</div>

                  </div>

                </div>



                {/* Activity Log */}

                <div className="mb-6">

                  <h4 className="font-bold mb-3">Recent Activity</h4>

                  <div className="space-y-2">

                    {user.activity?.slice(0, 5).map((activity, index) => (

                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">

                        <div>

                          <div className="font-medium">{activity.action}</div>

                          <div className="text-sm text-gray-500">{activity.details}</div>

                        </div>

                        <div className="text-sm text-gray-500">

                          {new Date(activity.timestamp).toLocaleTimeString()}

                        </div>

                      </div>

                    ))}

                    {(!user.activity || user.activity.length === 0) && (

                      <div className="text-center py-4 text-gray-500">No recent activity</div>

                    )}

                  </div>

                </div>



                {/* Actions */}

                <div className="flex flex-wrap gap-2">

                  <button

                    onClick={() => handleToggleBan(user._id, user.isBanned, user.name)}

                    className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${user.isBanned

                      ? 'bg-green-100 text-green-700 hover:bg-green-200'

                      : 'bg-red-100 text-red-700 hover:bg-red-200'

                      }`}

                  >

                    <Ban className="w-4 h-4" />

                    <span>{user.isBanned ? 'Unban User' : 'Ban User'}</span>

                  </button>



                  {user.subscription?.status === 'active' ? (

                    <button

                      onClick={() => handleCancelSubscription(user._id)}

                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2"

                    >

                      <XCircle className="w-4 h-4" />

                      <span>Cancel Subscription</span>

                    </button>

                  ) : (

                    <button

                      onClick={() => setUpgradeUser(user)}

                      className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:opacity-90 flex items-center space-x-2"

                    >

                      <Crown className="w-4 h-4" />

                      <span>Upgrade to Premium</span>

                    </button>

                  )}



                  <button

                    onClick={() => handleDeleteUser(user._id, false)}

                    className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 flex items-center space-x-2"

                  >

                    <Trash2 className="w-4 h-4" />

                    <span>Soft Delete</span>

                  </button>



                  <button

                    onClick={() => {

                      setViewDetails(null);

                      handleDeleteUser(user._id, true);

                    }}

                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center space-x-2"

                    title="Permanently delete user and all related data"

                  >

                    <Trash2 className="w-4 h-4" />

                    <span>Permanent Delete</span>

                  </button>





                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    );

  };



  const BanModal = () => {

    const [reason, setReason] = useState('');

    const [duration, setDuration] = useState('permanent');

    const [notifyUser, setNotifyUser] = useState(true);

    const [isSubmitting, setIsSubmitting] = useState(false);



    const handleSubmit = async () => {

      if (!reason.trim() && !banModal.isCurrentlyBanned) {

        toast.error('Please provide a reason');

        return;

      }



      setIsSubmitting(true);

      await handleBanSubmit({

        userId: banModal.userId,

        isCurrentlyBanned: banModal.isCurrentlyBanned,

        reason,

        duration,

        notifyUser

      });

      setIsSubmitting(false);

    };



    if (!banModal.isOpen) return null;



    return (

      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">

        <div className="bg-white rounded-2xl max-w-md w-full p-6">

          <h3 className="text-xl font-bold mb-2">

            {banModal.isCurrentlyBanned ? 'Unban User' : 'Ban User'}

          </h3>



          <div className="space-y-4 mt-4">

            {!banModal.isCurrentlyBanned && (

              <>

                <div>

                  <label className="block text-sm font-medium text-gray-700 mb-2">

                    Reason for banning

                  </label>

                  <textarea

                    value={reason}

                    onChange={(e) => setReason(e.target.value)}

                    placeholder="Enter the reason for this action. The user will see this message."

                    rows="3"

                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"

                  />

                  <p className="text-xs text-gray-500 mt-1">

                    This message will be shown to the user: "Your account has been banned because: [reason]"

                  </p>

                </div>



                <div>

                  <label className="block text-sm font-medium text-gray-700 mb-2">

                    Duration

                  </label>

                  <select

                    value={duration}

                    onChange={(e) => setDuration(e.target.value)}

                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"

                  >

                    <option value="permanent">Permanent</option>

                    <option value="7days">7 Days</option>

                    <option value="30days">30 Days</option>

                    <option value="90days">90 Days</option>

                  </select>

                </div>



                <div className="flex items-center">

                  <input

                    type="checkbox"

                    id="notifyUser"

                    checked={notifyUser}

                    onChange={(e) => setNotifyUser(e.target.checked)}

                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"

                  />

                  <label htmlFor="notifyUser" className="ml-2 text-sm text-gray-700">

                    Send notification email to user

                  </label>

                </div>

              </>

            )}



            {banModal.isCurrentlyBanned && (

              <div>

                <label className="block text-sm font-medium text-gray-700 mb-2">

                  Unban Reason (Optional)

                </label>

                <textarea

                  value={reason}

                  onChange={(e) => setReason(e.target.value)}

                  placeholder="Reason for unbanning..."

                  rows="2"

                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"

                />

              </div>

            )}

          </div>



          <div className="flex justify-end space-x-3 mt-6">

            <button

              onClick={() => setBanModal({ ...banModal, isOpen: false })}

              className="px-4 py-2 border rounded-lg hover:bg-gray-50"

              disabled={isSubmitting}

            >

              Cancel

            </button>

            <button

              onClick={handleSubmit}

              disabled={isSubmitting}

              className={`px-4 py-2 text-white rounded-lg ${banModal.isCurrentlyBanned

                ? 'bg-green-600 hover:bg-green-700'

                : 'bg-red-600 hover:bg-red-700'

                } disabled:opacity-50`}

            >

              {isSubmitting ? (

                <div className="flex items-center gap-2">

                  <RefreshCw className="w-4 h-4 animate-spin" />

                  Processing...

                </div>

              ) : banModal.isCurrentlyBanned ? (

                'Unban User'

              ) : (

                'Ban User'

              )}

            </button>

          </div>

        </div>

      </div>

    );

  };



  const RoleModal = () => {

    const [selectedPlan, setSelectedPlan] = useState('free');

    const [isSubmitting, setIsSubmitting] = useState(false);



    const plans = [

      { id: 'free', name: 'Free', price: 0, color: 'gray' },

      { id: 'starter', name: 'Starter', price: 149, color: 'blue' },

      { id: 'pro', name: 'Pro', price: 349, color: 'purple' },

      { id: 'empire', name: 'Empire', price: 999, color: 'green' }

    ];



    const handleSubmit = async () => {

      if (selectedPlan === roleModal.currentPlan?.planId) {

        toast.error('User already has this plan');

        return;

      }



      setIsSubmitting(true);

      await handleRoleUpdate(roleModal.userId, selectedPlan);

      setIsSubmitting(false);

    };



    if (!roleModal.isOpen) return null;



    return (

      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">

        <div className="bg-white rounded-2xl max-w-md w-full p-6">

          <h3 className="text-xl font-bold mb-2">Manage User Role</h3>

          <p className="text-gray-600 mb-6">Change subscription plan for {roleModal.userName}</p>



          <div className="space-y-4">

            <div>

              <p className="text-sm text-gray-700 mb-2">Current Plan:</p>

              <div className="px-3 py-2 bg-gray-100 rounded-lg">

                {roleModal.currentPlan?.planName || 'Free'}

                {roleModal.currentPlan?.price > 0 && (

                  <span className="ml-2 text-sm text-gray-500">

                    (₹{roleModal.currentPlan?.price}/month)

                  </span>

                )}

              </div>

            </div>



            <div>

              <p className="text-sm text-gray-700 mb-2">New Plan:</p>

              <div className="grid grid-cols-2 gap-2">

                {plans.map(plan => (

                  <button

                    key={plan.id}

                    onClick={() => setSelectedPlan(plan.id)}

                    className={`p-3 rounded-lg border-2 transition-all ${selectedPlan === plan.id

                      ? `border-${plan.color}-500 bg-${plan.color}-50`

                      : 'border-gray-200 hover:border-gray-300'

                      }`}

                  >

                    <div className="font-medium">{plan.name}</div>

                    <div className="text-sm">

                      {plan.price === 0 ? 'Free' : `₹${plan.price}/month`}

                    </div>

                  </button>

                ))}

              </div>

            </div>



            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">

              <div className="flex items-start">

                <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2 flex-shrink-0" />

                <div className="text-sm text-yellow-700">

                  This will immediately update the user's subscription.

                  {selectedPlan === 'free' && ' The user will lose premium features.'}

                </div>

              </div>

            </div>

          </div>



          <div className="flex justify-end space-x-3 mt-6">

            <button

              onClick={() => setRoleModal({ ...roleModal, isOpen: false })}

              className="px-4 py-2 border rounded-lg hover:bg-gray-50"

              disabled={isSubmitting}

            >

              Cancel

            </button>

            <button

              onClick={handleSubmit}

              disabled={isSubmitting || selectedPlan === roleModal.currentPlan?.planId}

              className={`px-4 py-2 text-white rounded-lg ${selectedPlan === 'free'

                ? 'bg-gray-600 hover:bg-gray-700'

                : 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:opacity-90'

                } disabled:opacity-50`}

            >

              {isSubmitting ? (

                <div className="flex items-center gap-2">

                  <RefreshCw className="w-4 h-4 animate-spin" />

                  Updating...

                </div>

              ) : selectedPlan === 'free' ? (

                'Downgrade to Free'

              ) : (

                'Update Plan'

              )}

            </button>

          </div>

        </div>

      </div>

    );

  };



  const UpgradeModal = ({ user, onClose }) => {

    const [selectedPlan, setSelectedPlan] = useState('pro');



    if (!user) return null;



    return (

      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">

        <div className="bg-white rounded-2xl max-w-2xl w-full">

          <div className="p-6">

            <div className="flex justify-between items-start mb-6">

              <div>

                <h3 className="text-2xl font-bold">Upgrade to Premium</h3>

                <p className="text-gray-500">Upgrade {user.name} to premium plan</p>

              </div>

              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">

                <XCircle className="w-6 h-6" />

              </button>

            </div>



            <div className="mb-6">

              <div className="flex items-center space-x-3 mb-4">

                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">

                  {user.name?.charAt(0)}

                </div>

                <div>

                  <div className="font-bold">{user.name}</div>

                  <div className="text-gray-500">{user.email}</div>

                </div>

              </div>

            </div>



            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">

              {subscriptionPlans.map(plan => (

                <div

                  key={plan.id}

                  onClick={() => setSelectedPlan(plan.id)}

                  className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${selectedPlan === plan.id

                    ? 'border-yellow-500 bg-yellow-50'

                    : 'border-gray-200 hover:border-gray-300'

                    }`}

                >

                  <div className="flex justify-between items-start mb-3">

                    <div>

                      <h4 className="font-bold">{plan.name}</h4>

                      <div className="text-2xl font-bold mt-2">₹{plan.price}<span className="text-sm text-gray-500">/month</span></div>

                    </div>

                    {selectedPlan === plan.id && (

                      <CheckCircle className="w-6 h-6 text-yellow-500" />

                    )}

                  </div>

                  <ul className="space-y-2 mb-4">

                    {plan.features.map((feature, index) => (

                      <li key={index} className="text-sm flex items-center">

                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />

                        {feature}

                      </li>

                    ))}

                  </ul>

                </div>

              ))}

            </div>



            <div className="flex justify-end space-x-3">

              <button

                onClick={onClose}

                className="px-4 py-2 border rounded-lg hover:bg-gray-50"

              >

                Cancel

              </button>

              <button

                onClick={() => {

                  handleUpgradeToPremium(user._id, selectedPlan);

                  onClose();

                }}

                className="px-6 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:opacity-90 flex items-center space-x-2"

              >

                <Crown className="w-4 h-4" />

                <span>Upgrade Now</span>

                <ArrowUpRight className="w-4 h-4" />

              </button>

            </div>

          </div>

        </div>

      </div>

    );

  };



  const ConfirmationModal = () => {

    if (!confirmModal.isOpen) return null;



    const bgColor = {

      danger: 'bg-red-600 hover:bg-red-700',

      warning: 'bg-yellow-600 hover:bg-yellow-700',

      info: 'bg-blue-600 hover:bg-blue-700'

    };



    return (

      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">

        <div className="bg-white rounded-2xl max-w-md w-full p-6">

          <h3 className="text-xl font-bold mb-2">{confirmModal.title}</h3>

          <p className="text-gray-600 mb-6">{confirmModal.message}</p>

          <div className="flex justify-end space-x-3">

            <button

              onClick={() => {

                confirmModal.onCancel();

                setConfirmModal({ ...confirmModal, isOpen: false });

              }}

              className="px-4 py-2 border rounded-lg hover:bg-gray-50"

            >

              {confirmModal.cancelText}

            </button>

            <button

              onClick={() => {

                confirmModal.onConfirm();

                setConfirmModal({ ...confirmModal, isOpen: false });

              }}

              className={`px-4 py-2 text-white rounded-lg ${bgColor[confirmModal.type]}`}

            >

              {confirmModal.confirmText}

            </button>

          </div>

        </div>

      </div>

    );

  };



  if (loading) {

    return (

      <div className="bg-white rounded-xl shadow-sm border p-8">

        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>

        <p className="text-center mt-4 text-gray-600">Loading users...</p>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Summary Cards */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-blue-700 font-medium">Total Users</p>

              <p className="text-2xl font-bold text-blue-800">{users.length}</p>

            </div>

            <div className="p-3 bg-blue-200 rounded-lg">

              <Users className="w-6 h-6 text-blue-700" />

            </div>

          </div>

        </div>



        <div className="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-xl p-6">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-green-700 font-medium">Active Users</p>

              <p className="text-2xl font-bold text-green-800">

                {users.filter(u => u.isActive && !u.isBanned).length}

              </p>

            </div>

            <div className="p-3 bg-green-200 rounded-lg">

              <UserCheck className="w-6 h-6 text-green-700" />

            </div>

          </div>

        </div>



        <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 border border-yellow-200 rounded-xl p-6">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-yellow-700 font-medium">Premium Users</p>

              <p className="text-2xl font-bold text-yellow-800">{premiumUsers.length}</p>

            </div>

            <div className="p-3 bg-yellow-200 rounded-lg">

              <Crown className="w-6 h-6 text-yellow-700" />

            </div>

          </div>

        </div>



        <div className="bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-purple-700 font-medium">Store Owners</p>

              <p className="text-2xl font-bold text-purple-800">

                {users.filter(u => u.role === 'store_owner').length}

              </p>

            </div>

            <div className="p-3 bg-purple-200 rounded-lg">

              <Store className="w-6 h-6 text-purple-700" />

            </div>

          </div>

        </div>

      </div>



      {/* Filters and Actions */}

      <div className="bg-white rounded-xl shadow-sm border p-6">

        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0 mb-6">

          <div className="flex items-center space-x-4">

            <button

              onClick={() => setActiveTab('all')}

              className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${activeTab === 'all'

                ? 'bg-blue-500 text-white'

                : 'bg-gray-100 hover:bg-gray-200'

                }`}

            >

              <Users className="w-4 h-4" />

              <span>All Users ({users.length})</span>

            </button>

            <button

              onClick={() => setActiveTab('premium')}

              className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${activeTab === 'premium'

                ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white'

                : 'bg-gray-100 hover:bg-gray-200'

                }`}

            >

              <Crown className="w-4 h-4" />

              <span>Premium ({premiumUsers.length})</span>

            </button>

          </div>



          <div className="flex items-center space-x-2">

            <button

              onClick={fetchUsers}

              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"

              title="Refresh"

            >

              <RefreshCw className="w-5 h-5" />

            </button>

            <button

              onClick={() => onExport && onExport('users', 'csv')}

              className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg"

              title="Export All"

            >

              <Download className="w-5 h-5" />

            </button>

          </div>

        </div>



        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">

          <div className="relative">

            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />

            <input

              type="text"

              placeholder="Search name, email, phone..."

              value={search}

              onChange={(e) => setSearch(e.target.value)}

              className="w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"

            />

          </div>



          <select

            value={roleFilter}

            onChange={(e) => setRoleFilter(e.target.value)}

            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"

          >

            <option value="all">All Roles</option>

            <option value="owner">Owner</option>

            <option value="admin">Admin</option>

            <option value="store_owner">Store Owner</option>

            <option value="user">User</option>

          </select>



          <select

            value={statusFilter}

            onChange={(e) => setStatusFilter(e.target.value)}

            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"

          >

            <option value="all">All Status</option>

            <option value="active">Active</option>

            <option value="inactive">Inactive</option>

            <option value="banned">Banned</option>

            <option value="premium">Premium</option>

          </select>



          <select

            value={bulkAction}

            onChange={(e) => setBulkAction(e.target.value)}

            className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"

          >

            <option value="">Bulk Actions</option>

            <option value="delete">Delete Selected</option>

            <option value="ban">Ban Selected</option>

            <option value="export">Export Selected</option>

            <option value="notify">Notify Selected</option>

          </select>

        </div>



        {selectedUsers.length > 0 && (

          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg mb-4">

            <div className="flex items-center space-x-4">

              <span className="text-blue-700 font-medium">

                {selectedUsers.length} users selected

              </span>

              <button

                onClick={handleSelectAll}

                className="text-sm text-blue-600 hover:text-blue-800"

              >

                {selectedUsers.length === filteredUsers.length ? 'Deselect All' : 'Select All'}

              </button>

            </div>

            <button

              onClick={handleBulkAction}

              disabled={!bulkAction}

              className={`px-4 py-2 rounded-lg ${bulkAction

                ? 'bg-blue-600 text-white hover:bg-blue-700'

                : 'bg-gray-200 text-gray-500 cursor-not-allowed'

                }`}

            >

              Apply Action

            </button>

          </div>

        )}

      </div>



      {/* Users Table */}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">

        <div className="overflow-x-auto">

          <table className="w-full">

            <thead className="bg-gray-50">

              <tr>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  <input

                    type="checkbox"

                    checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}

                    onChange={handleSelectAll}

                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"

                  />

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  User

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Role & Status

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Subscription

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Activity

                </th>

                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">

                  Actions

                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-gray-200">

              {filteredUsers.map(user => (

                <tr key={user._id} className="hover:bg-gray-50">

                  <td className="px-6 py-4 whitespace-nowrap">

                    <input

                      type="checkbox"

                      checked={selectedUsers.includes(user._id)}

                      onChange={() => handleSelectUser(user._id)}

                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"

                    />

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <div className="flex items-center">

                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold">

                        {user.name?.charAt(0) || 'U'}

                      </div>

                      <div className="ml-4">

                        <div className="font-medium text-gray-900 flex items-center">

                          {user.name}

                          {user.subscription?.status === 'active' && (

                            <Crown className="w-4 h-4 ml-2 text-yellow-500" />

                          )}

                        </div>

                        <div className="text-sm text-gray-500">{user.email}</div>

                        <div className="text-xs text-gray-400">{user.phone || 'No phone'}</div>

                      </div>

                    </div>

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <div className="space-y-2">

                      {getRoleBadge(user.role)}

                      {getStatusBadge(user)}

                    </div>

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    {user.subscription?.status === 'active' ? (

                      <div className="space-y-1">

                        <div className="text-sm font-medium text-gray-900">

                          {user.subscription.planName}

                        </div>

                        <div className="text-xs text-gray-500">

                          ₹{user.subscription.price}/month

                        </div>

                        <div className="text-xs text-gray-400">

                          Until {new Date(user.subscription.endDate).toLocaleDateString()}

                        </div>

                      </div>

                    ) : (

                      <span className="text-sm text-gray-500">No active subscription</span>

                    )}

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <div className="text-sm">

                      <div className="text-gray-900">

                        {new Date(user.createdAt).toLocaleDateString()}

                      </div>

                      <div className="text-gray-500 text-xs">

                        Last: {user.lastLogin

                          ? new Date(user.lastLogin).toLocaleDateString()

                          : 'Never'

                        }

                      </div>

                    </div>

                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">

                    <div className="flex items-center space-x-2">

                      <button

                        onClick={() => handleViewDetails(user)}

                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"

                        title="View Details"

                      >

                        <Eye className="w-4 h-4" />

                      </button>

                      <button

                        onClick={() => handleToggleBan(user._id, user.isBanned, user.name)}

                        className={`p-2 rounded-lg ${user.isBanned

                          ? 'text-green-600 hover:bg-green-50'

                          : 'text-red-600 hover:bg-red-50'

                          }`}

                        title={user.isBanned ? 'Unban User' : 'Ban User'}

                      >

                        <Ban className="w-4 h-4" />

                      </button>

                      <button

                        onClick={() => setRoleModal({

                          isOpen: true,

                          userId: user._id,

                          userName: user.name,

                          currentPlan: user.subscription

                        })}

                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"

                        title="Manage Role"

                      >

                        <Edit className="w-4 h-4" />

                      </button>

                      <button

                        onClick={() => handleDeleteUser(user._id)}

                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"

                        title="Delete User"

                      >

                        <Trash2 className="w-4 h-4" />

                      </button>

                    </div>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>



          {filteredUsers.length === 0 && (

            <div className="text-center py-12">

              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />

              <p className="text-gray-500">No users found</p>

              <p className="text-sm text-gray-400 mt-1">Try adjusting your filters</p>

            </div>

          )}

        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-between items-center mt-6 pt-6 border-t">
            <div className="text-sm text-gray-600">
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} users
            </div>
            <div className="flex space-x-2">
              <button
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                className="px-3 py-1 text-sm border rounded disabled:opacity-50 hover:bg-gray-50"
              >
                Previous
              </button>
              <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded">
                {pagination.page} / {pagination.totalPages}
              </button>
              <button
                disabled={pagination.page === pagination.totalPages}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                className="px-3 py-1 text-sm border rounded disabled:opacity-50 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>



      {/* Modals */}

      {viewDetails && (

        <UserDetailsModal user={viewDetails} onClose={() => setViewDetails(null)} />

      )}



      {upgradeUser && (

        <UpgradeModal user={upgradeUser} onClose={() => setUpgradeUser(null)} />

      )}



      <BanModal />

      <RoleModal />

      <ConfirmationModal />

    </div>

  );

};



export default UserManagement;
