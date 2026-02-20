import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { XCircle, ArrowLeft, ShoppingCart, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import apiService from '../services/api';

const OrderCancelPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const cancelOrder = async () => {
            try {
                setLoading(true);
                // Call backend to mark order as cancelled
                const response = await apiService.get(`/api/orders/${orderId}/cancel`);

                if (response.data.success) {
                    toast.success('Order cancelled successfully');
                } else {
                    setError(response.data.error || 'Failed to cancel order');
                }
            } catch (err) {
                console.error('Cancellation error:', err);
                // If 400 (already cancelled) or 404, we still show the cancel page
                if (err.response?.status === 400 && err.response?.data?.error?.includes('status')) {
                    // Already processed or invalid status, just show cancellation view
                } else {
                    setError('Failed to process cancellation');
                }
            } finally {
                setLoading(false);
            }
        };

        if (orderId) {
            cancelOrder();
        }
    }, [orderId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Processing cancellation...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden"
            >
                <div className="p-8 text-center">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <XCircle className="w-10 h-10 text-red-500" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Cancelled</h1>
                    <p className="text-gray-500 mb-8">
                        Order #{orderId} has been cancelled. No charges were made.
                    </p>

                    <div className="space-y-4">
                        <button
                            onClick={() => navigate('/cart')}
                            className="w-full py-3 bg-red-600 text-white rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            Return to Cart
                        </button>

                        <button
                            onClick={() => navigate('/')}
                            className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            Back to Store
                        </button>
                    </div>
                </div>

                <div className="bg-gray-50 px-8 py-4 border-t text-center text-sm text-gray-500">
                    If you faced issues with payment, please try a different method.
                </div>
            </motion.div>
        </div>
    );
};

export default OrderCancelPage;
