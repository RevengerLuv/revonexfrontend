import React, { useState, useEffect } from 'react';
import api from '../../../services/api';
import { toast } from 'react-hot-toast';
import { Check, X, Clock, DollarSign, Briefcase, Building, Calendar, MessageSquare, TrendingUp } from 'lucide-react';

const MyRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ pending: 0, accepted: 0, rejected: 0 });

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            setLoading(true);
            const res = await api.get('/api/marketplace/requests/received');
            setRequests(res.data);
            
            // Calculate stats
            const pending = res.data.filter(r => r.status === 'pending').length;
            const accepted = res.data.filter(r => r.status === 'accepted').length;
            const rejected = res.data.filter(r => r.status === 'rejected').length;
            setStats({ pending, accepted, rejected });
        } catch (error) {
            console.error(error);
            toast.error('Failed to load requests');
        } finally {
            setLoading(false);
        }
    };

    const handleRespond = async (id, status) => {
        try {
            await api.put(`/api/marketplace/request/${id}/respond`, { status });
            toast.success(`Request ${status} successfully`);
            fetchRequests();
        } catch (error) {
            console.error(error);
            toast.error('Failed to update request');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-200 border-t-purple-600"></div>
            </div>
        );
    }

    if (requests.length === 0) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-12">
                <div className="text-center bg-gradient-to-br from-gray-50 to-white rounded-3xl p-12 border-2 border-dashed border-gray-300">
                    <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <Briefcase className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-3">No Job Offers Yet</h3>
                    <p className="text-gray-600 max-w-md mx-auto mb-8">
                        Keep your profile updated and set your status to "Open to Work" to start receiving offers.
                    </p>
                    <div className="inline-flex gap-3">
                        <button className="px-6 py-3 bg-gradient-to-r from-gray-700 to-gray-900 text-white rounded-xl font-medium hover:shadow-lg transition-all">
                            Update Profile
                        </button>
                        <button className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all">
                            Browse Jobs
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Job Offers</h1>
                <p className="text-gray-600">Manage your incoming job requests and opportunities</p>
                
                <div className="h-1 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mt-4"></div>
                
                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-blue-700 font-medium">Pending</p>
                                <p className="text-3xl font-bold text-blue-900">{stats.pending}</p>
                            </div>
                            <div className="p-3 bg-white rounded-xl">
                                <Clock className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl p-6 border border-green-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-green-700 font-medium">Accepted</p>
                                <p className="text-3xl font-bold text-green-900">{stats.accepted}</p>
                            </div>
                            <div className="p-3 bg-white rounded-xl">
                                <Check className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-red-50 to-pink-100 rounded-2xl p-6 border border-red-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-red-700 font-medium">Rejected</p>
                                <p className="text-3xl font-bold text-red-900">{stats.rejected}</p>
                            </div>
                            <div className="p-3 bg-white rounded-xl">
                                <X className="w-6 h-6 text-red-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Request List */}
            <div className="space-y-6">
                {requests.map(req => (
                    <div
                        key={req._id}
                        className="group bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-2xl transition-all duration-300"
                    >
                        <div className="p-6">
                            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                                <div className="flex-1">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-xl font-bold text-gray-900">{req.roleTitle}</h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                                                        req.status === 'accepted' ? 'bg-green-100 text-green-800 border border-green-200' :
                                                            'bg-red-100 text-red-800 border border-red-200'
                                                    }`}>
                                                    {req.status.toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-600 font-medium mb-4">
                                                <Building className="w-4 h-4" />
                                                {req.storeId?.storeName || 'Unknown Store'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                            <Briefcase className="w-5 h-5 text-gray-600" />
                                            <div>
                                                <p className="text-sm text-gray-500">Work Type</p>
                                                <p className="font-medium text-gray-900">{req.workType}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                            <DollarSign className="w-5 h-5 text-green-600" />
                                            <div>
                                                <p className="text-sm text-gray-500">Salary</p>
                                                <p className="font-medium text-gray-900">
                                                    {req.offeredSalary?.amount} {req.offeredSalary?.currency} / {req.offeredSalary?.frequency}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                            <Clock className="w-5 h-5 text-orange-500" />
                                            <div>
                                                <p className="text-sm text-gray-500">Hours</p>
                                                <p className="font-medium text-gray-900">{req.expectedHours || 'Flexible'}</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                            <Calendar className="w-5 h-5 text-blue-500" />
                                            <div>
                                                <p className="text-sm text-gray-500">Received</p>
                                                <p className="font-medium text-gray-900">
                                                    {new Date(req.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {req.message && (
                                        <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                                            <div className="flex items-start gap-3">
                                                <MessageSquare className="w-5 h-5 text-blue-500 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-blue-700 font-medium mb-1">Message from Employer:</p>
                                                    <p className="text-gray-700 italic">"{req.message}"</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {req.status === 'pending' && (
                                    <div className="flex flex-col sm:flex-row lg:flex-col gap-3 min-w-[200px]">
                                        <button
                                            onClick={() => handleRespond(req._id, 'accepted')}
                                            className="group/accept flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 font-bold"
                                        >
                                            <div className="p-1 bg-white/20 rounded-lg">
                                                <Check className="w-4 h-4" />
                                            </div>
                                            Accept Offer
                                        </button>
                                        <button
                                            onClick={() => handleRespond(req._id, 'rejected')}
                                            className="group/reject flex-1 px-6 py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-xl hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-all flex items-center justify-center gap-2 font-medium"
                                        >
                                            <X className="w-4 h-4" />
                                            Decline
                                        </button>
                                    </div>
                                )}
                                
                                {req.status === 'accepted' && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 rounded-xl border border-green-200">
                                        <Check className="w-5 h-5" />
                                        <span className="font-medium">Offer Accepted</span>
                                    </div>
                                )}
                                
                                {req.status === 'rejected' && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-100 to-pink-100 text-red-800 rounded-xl border border-red-200">
                                        <X className="w-5 h-5" />
                                        <span className="font-medium">Offer Declined</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default MyRequests;
