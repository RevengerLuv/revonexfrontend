import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Package, Filter, Search, ChevronRight, MapPin, FileText,
    Truck, Clock, CheckCircle, X, RefreshCw, Download, CreditCard,
    Phone, MessageSquare, User, ChevronDown, IndianRupee
} from 'lucide-react';
import apiService from '../../services/api';
import toast from 'react-hot-toast';

const INR = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const STATUS_CONFIG = {
    PLACED: { label: 'Placed', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', icon: Package },
    CONFIRMED: { label: 'Confirmed', color: 'text-indigo-700', bg: 'bg-indigo-50', border: 'border-indigo-200', icon: CheckCircle },
    PACKED: { label: 'Packed', color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-200', icon: Package },
    SHIPPED: { label: 'Shipped', color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', icon: Truck },
    OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', icon: Truck },
    DELIVERED: { label: 'Delivered', color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-200', icon: CheckCircle },
    CANCELLED: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', icon: X },
};

const STATUS_TRANSITIONS = {
    PLACED: 'CONFIRMED',
    CONFIRMED: 'PACKED',
    PACKED: 'SHIPPED',
    SHIPPED: 'OUT_FOR_DELIVERY',
    OUT_FOR_DELIVERY: 'DELIVERED',
};

const STATUS_ORDER = ['ALL', 'PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

function OrderDetailModal({ order, onClose, onStatusUpdate }) {
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const nextStatus = STATUS_TRANSITIONS[order.currentStatus];
    const cfg = STATUS_CONFIG[order.currentStatus] || STATUS_CONFIG.PLACED;

    const handleStatusAdvance = async () => {
        if (!nextStatus) return;
        setUpdatingStatus(true);
        try {
            await apiService.put(`/api/orders/${order._id}/status`, { status: nextStatus, note: `Marked as ${nextStatus} by seller` });
            toast.success(`Order marked as ${STATUS_CONFIG[nextStatus]?.label}`);
            onStatusUpdate();
            onClose();
        } catch { toast.error('Failed to update order status'); }
        finally { setUpdatingStatus(false); }
    };

    return (
        <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => e.target === e.currentTarget && onClose()}>
            <motion.div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
                initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}>
                {/* Header */}
                <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Order ID</p>
                        <p className="font-black text-gray-900">{order.orderId || order._id?.slice(-10).toUpperCase()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 ${cfg.bg} ${cfg.color}`}>
                            <cfg.icon size={11} /> {cfg.label}
                        </span>
                        <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
                    </div>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><User size={11} /> Customer</p>
                        <p className="font-black text-gray-900">{order.shippingAddress?.fullName || 'N/A'}</p>
                        <p className="text-sm text-gray-600 flex items-center gap-1.5 mt-1"><Phone size={12} /> {order.shippingAddress?.phoneNumber || '—'}</p>
                    </div>

                    {/* Delivery Address */}
                    {order.shippingAddress && (
                        <div className="bg-gray-50 rounded-xl p-4">
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><MapPin size={11} /> Delivery Address</p>
                            <p className="text-sm text-gray-800 leading-relaxed">
                                {order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}, {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}
                            </p>
                        </div>
                    )}

                    {/* Delivery Instructions */}
                    {order.deliveryInstructions && (
                        <div className="bg-amber-50 rounded-xl p-4">
                            <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1 flex items-center gap-1.5"><MessageSquare size={11} /> Delivery Note</p>
                            <p className="text-sm text-amber-800">{order.deliveryInstructions}</p>
                        </div>
                    )}

                    {/* Items */}
                    <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Order Items</p>
                        <div className="space-y-3">
                            {order.items?.map((item, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden border border-gray-200 flex-shrink-0">
                                        {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <Package size={18} className="text-gray-300 m-auto mt-3" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.name}</p>
                                        <p className="text-xs text-gray-400">Qty: {item.quantity} × {INR(item.price)}</p>
                                    </div>
                                    <p className="font-black text-gray-900 text-sm">{INR(item.price * item.quantity)}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Financials */}
                    <div className="rounded-xl border border-gray-200 overflow-hidden">
                        {[
                            { label: 'Subtotal', val: INR(order.financials?.subtotal) },
                            { label: 'Tax', val: INR(order.financials?.tax) },
                            { label: 'Shipping', val: order.financials?.shippingFee === 0 ? 'Free' : INR(order.financials?.shippingFee) },
                            ...(order.financials?.discount > 0 ? [{ label: 'Discount', val: `– ${INR(order.financials.discount)}`, green: true }] : []),
                        ].map(r => (
                            <div key={r.label} className="flex justify-between px-4 py-2.5 text-sm border-b border-gray-100">
                                <span className="text-gray-500 font-medium">{r.label}</span>
                                <span className={`font-bold ${r.green ? 'text-green-600' : 'text-gray-900'}`}>{r.val}</span>
                            </div>
                        ))}
                        <div className="flex justify-between px-4 py-3 bg-gray-50">
                            <span className="font-black text-gray-900">Total</span>
                            <span className="font-black text-gray-900">{INR(order.financials?.total)}</span>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3">
                        <CreditCard size={16} className="text-gray-400" />
                        <div>
                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Payment Method</p>
                            <p className="font-black text-gray-900 text-sm capitalize mt-0.5">
                                {order.paymentStrategy?.method?.toLowerCase().replace('_', ' + ')}
                                {order.paymentStrategy?.method === 'ADVANCE_COD' && ` (${order.paymentStrategy.advancePercentage}% advance paid)`}
                            </p>
                        </div>
                    </div>

                    {/* Status Advance */}
                    {nextStatus && (
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={handleStatusAdvance}
                            disabled={updatingStatus}
                            className="w-full py-3.5 rounded-xl bg-gray-900 text-white font-black text-sm hover:bg-black transition-colors disabled:opacity-60 flex items-center justify-center gap-2">
                            {updatingStatus ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Updating...</> :
                                <>Mark as {STATUS_CONFIG[nextStatus]?.label} <ChevronRight size={16} /></>}
                        </motion.button>
                    )}
                    {order.currentStatus === 'DELIVERED' && (
                        <div className="py-3 text-center text-green-700 font-black text-sm bg-green-50 rounded-xl">✅ Order Delivered Successfully</div>
                    )}
                    {order.currentStatus === 'CANCELLED' && (
                        <div className="py-3 text-center text-red-600 font-black text-sm bg-red-50 rounded-xl">❌ Order Cancelled</div>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
}

export default function SellerOrders({ storeId }) {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [search, setSearch] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [summary, setSummary] = useState({ total: 0, pending: 0, revenue: 0 });

    const fetchOrders = useCallback(async (p = 1, f = 'ALL') => {
        if (!storeId) return;
        setLoading(true);
        try {
            const params = new URLSearchParams({ page: p, limit: 15 });
            if (f !== 'ALL') params.append('status', f);
            const r = await apiService.get(`/api/stores/${storeId}/orders?${params.toString()}`);
            if (r.data?.success) {
                const data = r.data.data || r.data.orders || [];
                setOrders(data);
                setTotalPages(r.data.pages || 1);
                // Compute summary
                setSummary({
                    total: r.data.total || data.length,
                    pending: data.filter(o => ['PLACED', 'CONFIRMED', 'PACKED'].includes(o.currentStatus)).length,
                    revenue: data.reduce((s, o) => {
                        const isPaid = o.paymentStatus === 'paid' || o.paymentStrategy?.status === 'COMPLETED';
                        const isDeliveredCOD = (o.paymentMethod === 'none' || o.paymentMethod === 'cod') && o.currentStatus === 'DELIVERED';
                        if (isPaid || isDeliveredCOD) {
                            return s + (o.financials?.total || o.total || 0);
                        }
                        return s;
                    }, 0)
                });
            }
        } catch { toast.error('Failed to load orders'); }
        finally { setLoading(false); }
    }, [storeId]);

    useEffect(() => { fetchOrders(1, filter); }, [filter, fetchOrders]);

    const filtered = orders.filter(o =>
        !search || (o.orderId || o._id || '').toLowerCase().includes(search.toLowerCase()) ||
        o.shippingAddress?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        o.items?.some(i => i.name?.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="space-y-5">
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Total Orders', val: summary.total, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-100' },
                    { label: 'Pending', val: summary.pending, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-100' },
                    { label: 'Revenue', val: INR(summary.revenue), color: 'text-green-700', bg: 'bg-green-50 border-green-100' },
                ].map(c => (
                    <div key={c.label} className={`rounded-xl border p-4 ${c.bg}`}>
                        <p className="text-xs font-bold text-gray-400 uppercase">{c.label}</p>
                        <p className={`text-xl font-black ${c.color} mt-1`}>{c.val}</p>
                    </div>
                ))}
            </div>

            {/* Filters & Search */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID, customer, or product..."
                        className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium" />
                </div>
                <button onClick={() => fetchOrders(page, filter)} className="p-2.5 bg-white border border-gray-200 rounded-xl hover:border-gray-300 text-gray-400 hover:text-gray-600 transition-colors">
                    <RefreshCw size={16} />
                </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
                {STATUS_ORDER.map(f => (
                    <button key={f} onClick={() => { setFilter(f); setPage(1); }}
                        className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-gray-900 text-white' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'}`}>
                        {f === 'ALL' ? 'All' : STATUS_CONFIG[f]?.label || f}
                    </button>
                ))}
            </div>

            {/* Orders Table */}
            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-20 bg-white rounded-xl animate-pulse border border-gray-100" />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                    <Package className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                    <p className="font-bold text-gray-500">{search ? 'No matching orders' : 'No orders yet'}</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {filtered.map(order => {
                        const cfg = STATUS_CONFIG[order.currentStatus] || STATUS_CONFIG.PLACED;
                        return (
                            <motion.button
                                key={order._id}
                                layout
                                onClick={() => setSelectedOrder(order)}
                                className="w-full bg-white rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all p-4 flex items-center gap-4 text-left">
                                {/* Items preview */}
                                <div className="flex -space-x-2 flex-shrink-0">
                                    {order.items?.slice(0, 2).map((item, i) => (
                                        <div key={i} className="w-10 h-10 rounded-lg bg-gray-100 border-2 border-white overflow-hidden">
                                            {item.image ? <img src={item.image} alt="" className="w-full h-full object-cover" /> : null}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <p className="font-black text-gray-900 text-sm">{order.shippingAddress?.fullName || 'Guest'}</p>
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${cfg.bg} ${cfg.color}`}>{cfg.label}</span>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-0.5 font-medium">{order.orderId || order._id?.slice(-10).toUpperCase()} · {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{order.items?.length} item{(order.items?.length || 0) > 1 ? 's' : ''} · {order.paymentStrategy?.method?.replace('_', ' + ')}</p>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <p className="font-black text-gray-900">{INR(order.financials?.total)}</p>
                                    <ChevronRight size={14} className="text-gray-300 mt-1 ml-auto" />
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                        <button key={p} onClick={() => { setPage(p); fetchOrders(p, filter); }}
                            className={`w-9 h-9 rounded-xl text-sm font-bold ${page === p ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-500'}`}>{p}</button>
                    ))}
                </div>
            )}

            {/* Order Detail Modal */}
            <AnimatePresence>
                {selectedOrder && (
                    <OrderDetailModal
                        order={selectedOrder}
                        onClose={() => setSelectedOrder(null)}
                        onStatusUpdate={() => fetchOrders(page, filter)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
