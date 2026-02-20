import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Check, X, Eye, Loader, ExternalLink } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';

const OwnerAdRequests = () => {
    const { user, loading: authLoading } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [actionNote, setActionNote] = useState('');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await api.get('/api/ads');
            setRequests(res.data.data);
        } catch (error) {
            toast.error("Failed to load ad requests");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, status) => {
        if (status === 'rejected' && !actionNote) {
            toast.error("Please provide a rejection reason.");
            return;
        }

        try {
            await api.put(`/api/ads/${id}/status`, {
                status,
                rejectionReason: status === 'rejected' ? actionNote : undefined,
                adminNotes: actionNote
            });
            toast.success(`Request ${status} successfully`);
            fetchRequests();
            setSelectedRequest(null);
            setActionNote('');
        } catch (error) {
            toast.error("Failed to update status");
        }
    };

    if (authLoading) return <div className="p-8 text-center">Loading...</div>;
    // OWNER ONLY ACCESS
    if (!user || user.role !== 'owner') return <Navigate to="/" />;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">Ad Requests Management</h1>

            {loading ? (
                <div className="flex justify-center p-12">
                    <Loader className="animate-spin text-blue-600" />
                </div>
            ) : (
                <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-200">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-gray-600">Store</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Platform</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Mode</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Budget</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Status</th>
                                <th className="p-4 text-sm font-semibold text-gray-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map(req => (
                                <tr key={req._id} className="border-b border-gray-100 hover:bg-gray-50">
                                    <td className="p-4">
                                        <div className="font-medium">{req.store?.storeName}</div>
                                        <div className="text-xs text-gray-500">{req.user?.name}</div>
                                    </td>
                                    <td className="p-4 capitalize">{req.platform}</td>
                                    <td className="p-4 capitalize">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${req.adAccountMode === 'revonex' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                                            }`}>
                                            {req.adAccountMode}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="text-sm font-medium">₹{req.budget.dailyBudget}/day</div>
                                        <div className="text-xs text-gray-500">{req.budget.durationDays} days</div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${req.status === 'approved' ? 'bg-green-100 text-green-800' :
                                            req.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                req.status === 'running' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {req.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <button
                                            onClick={() => setSelectedRequest(req)}
                                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {requests.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">
                                        No ad requests found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Detail Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white">
                            <h2 className="text-xl font-bold">Request Details</h2>
                            <button onClick={() => setSelectedRequest(null)} className="p-2 hover:bg-gray-100 rounded-full">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <h4 className="font-semibold mb-2 text-gray-700">Campaign</h4>
                                    <div className="text-sm space-y-1">
                                        <p><span className="text-gray-500">Goal:</span> {selectedRequest.campaignGoal}</p>
                                        <p><span className="text-gray-500">Platform:</span> {selectedRequest.platform}</p>
                                        <p><span className="text-gray-500">Daily Budget:</span> ₹{selectedRequest.budget.dailyBudget}</p>
                                        <p><span className="text-gray-500">Duration:</span> {selectedRequest.budget.durationDays} days</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <h4 className="font-semibold mb-2 text-gray-700">Account</h4>
                                    <div className="text-sm space-y-1">
                                        <p><span className="text-gray-500">Mode:</span> {selectedRequest.adAccountMode}</p>
                                        {selectedRequest.userAdAccountId && (
                                            <p><span className="text-gray-500">Ad Account ID:</span> {selectedRequest.userAdAccountId}</p>
                                        )}
                                        <p><span className="text-gray-500">Total Paid:</span> ₹{selectedRequest.pricing.totalPaid}</p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-semibold mb-2 bg-gray-100 p-2 rounded">Targeting</h4>
                                <div className="text-sm grid grid-cols-2 gap-2 p-2">
                                    <p><span className="text-gray-500">Countries:</span> {selectedRequest.targeting.countries?.join(', ') || 'Global'}</p>
                                    <p><span className="text-gray-500">Age:</span> {selectedRequest.targeting.ageMin} - {selectedRequest.targeting.ageMax}</p>
                                    <p><span className="text-gray-500">Gender:</span> {selectedRequest.targeting.gender}</p>
                                    <p><span className="text-gray-500">Interests:</span> {selectedRequest.targeting.interests}</p>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-semibold mb-2 bg-gray-100 p-2 rounded">Creative</h4>
                                <div className="p-2 space-y-2">
                                    <p className="text-sm font-medium">{selectedRequest.creative.headline}</p>
                                    <p className="text-sm text-gray-600">{selectedRequest.creative.primaryText}</p>
                                    {selectedRequest.creative.mediaUrl && (
                                        <a href={selectedRequest.creative.mediaUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm flex items-center gap-1">
                                            <ExternalLink className="w-3 h-3" /> View Media
                                        </a>
                                    )}
                                </div>
                            </div>

                            <hr className="my-4" />

                            <div>
                                <h4 className="font-semibold mb-2">Admin Actions</h4>
                                <textarea
                                    className="w-full border rounded-lg p-3 mb-4 text-sm"
                                    placeholder="Add notes or rejection reason..."
                                    value={actionNote}
                                    onChange={(e) => setActionNote(e.target.value)}
                                />
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleStatusUpdate(selectedRequest._id, 'approved')}
                                        className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 font-medium"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(selectedRequest._id, 'rejected')}
                                        className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 font-medium"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => handleStatusUpdate(selectedRequest._id, 'running')}
                                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 font-medium"
                                    >
                                        Mark Running
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OwnerAdRequests;
