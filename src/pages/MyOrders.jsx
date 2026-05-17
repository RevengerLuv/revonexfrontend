import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag, Package, CheckCircle, Truck, MapPin, Clock,
    ChevronRight, ChevronDown, Download, X, AlertCircle,
    CreditCard, RefreshCw, Search, Filter, ArrowLeft
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../services/api';
import toast from 'react-hot-toast';
import { checkTimeWindow } from '../utils/orderWindowUtils';
import OrderActionButtons from '../components/store/OrderActionButtons';

const INR = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const STATUS_CONFIG = {
    PLACED: { label: 'Order Placed', color: 'text-blue-600', bg: 'bg-blue-50', icon: ShoppingBag, step: 0 },
    CONFIRMED: { label: 'Confirmed', color: 'text-indigo-600', bg: 'bg-indigo-50', icon: CheckCircle, step: 1 },
    PACKED: { label: 'Packed', color: 'text-purple-600', bg: 'bg-purple-50', icon: Package, step: 2 },
    SHIPPED: { label: 'Shipped', color: 'text-orange-600', bg: 'bg-orange-50', icon: Truck, step: 3 },
    OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: 'text-amber-600', bg: 'bg-amber-50', icon: Truck, step: 4 },
    DELIVERED: { label: 'Delivered', color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle, step: 5 },
    CANCELLED: { label: 'Cancelled', color: 'text-red-600', bg: 'bg-red-50', icon: X, step: -1 },
};

const STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

function OrderTimeline({ timeline }) {
    return (
        <div className="space-y-0">
            {STEPS.map((step, i) => {
                const entry = (timeline || []).findLast(t => t.status === step);
                const isCancelled = (timeline || []).some(t => t.status === 'CANCELLED');
                const latestActive = isCancelled ? -1 : STEPS.findLastIndex(s => (timeline || []).some(t => t.status === s));
                const isDone = i <= latestActive;
                const isCurrent = i === latestActive && !isCancelled;
                const cfg = STATUS_CONFIG[step];
                const Icon = cfg.icon;
                return (
                    <div key={step} className="flex gap-4">
                        {/* Dot + Line */}
                        <div className="flex flex-col items-center">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all z-10 ${isDone ? `${cfg.bg} border-current ${cfg.color}` : 'bg-gray-50 border-gray-200 text-gray-300'}`}>
                                <Icon size={16} />
                            </div>
                            {i < STEPS.length - 1 && (
                                <div className={`w-0.5 flex-1 my-1 min-h-[24px] ${i < latestActive ? 'bg-gray-300' : 'bg-gray-100'}`} />
                            )}
                        </div>
                        {/* Text */}
                        <div className="pb-5 flex-1">
                            <p className={`font-bold text-sm ${isDone ? 'text-gray-900' : 'text-gray-300'}`}>{cfg.label}</p>
                            {entry && <p className="text-xs text-gray-400 mt-0.5">{new Date(entry.date).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>}
                            {entry?.note && <p className="text-xs text-gray-500 mt-1 italic">{entry.note}</p>}
                        </div>
                    </div>
                );
            })}
            {/* Cancelled extra */}
            {(timeline || []).some(t => t.status === 'CANCELLED') && (() => {
                const entry = timeline.find(t => t.status === 'CANCELLED');
                return (
                    <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className="w-9 h-9 rounded-full flex items-center justify-center border-2 bg-red-50 border-red-300 text-red-500">
                                <X size={16} />
                            </div>
                        </div>
                        <div className="pb-5">
                            <p className="font-bold text-sm text-red-600">Cancelled</p>
                            {entry && <p className="text-xs text-gray-400 mt-0.5">{new Date(entry.date).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>}
                            {entry?.note && <p className="text-xs text-gray-500 mt-1 italic">{entry.note}</p>}
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}

function OrderCard({ order, onCancel }) {
    const [expanded, setExpanded] = useState(false);
    const cfg = STATUS_CONFIG[order.currentStatus] || STATUS_CONFIG.PLACED;
    const Icon = cfg.icon;
    const isDelivered = order.currentStatus === 'DELIVERED';

    return (
        <motion.div layout className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-5 py-4 flex items-center justify-between border-b border-gray-50">
                <div>
                    <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Order ID</p>
                    <p className="font-black text-gray-900 text-sm">{order.orderId || order._id?.slice(-10).toUpperCase()}</p>
                </div>
                <div className="text-right">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${cfg.bg} ${cfg.color}`}>
                        <Icon size={11} /> {cfg.label}
                    </span>
                </div>
            </div>

            {/* Items Preview */}
            <div className="px-5 py-4">
                <div className="flex gap-3">
                    <div className="flex -space-x-2 flex-shrink-0">
                        {order.items?.slice(0, 3).map((item, i) => (
                            <div key={i} className="w-12 h-12 rounded-lg bg-gray-100 border-2 border-white overflow-hidden">
                                {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><Package size={16} /></div>}
                            </div>
                        ))}
                        {(order.items?.length || 0) > 3 && (
                            <div className="w-12 h-12 rounded-lg bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">+{order.items.length - 3}</div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900 text-sm line-clamp-1">{order.items?.[0]?.name}{order.items?.length > 1 ? ` + ${order.items.length - 1} more` : ''}</p>
                        <p className="text-xs text-gray-400 font-medium mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                        <p className="font-black text-gray-900">{INR(order.financials?.total)}</p>
                        <p className="text-xs text-gray-400 capitalize">{order.paymentStrategy?.method?.toLowerCase().replace('_', ' ')}</p>
                    </div>
                </div>

                {/* Expand Toggle */}
                <button onClick={() => setExpanded(e => !e)} className="mt-4 w-full flex items-center justify-between text-sm text-gray-500 hover:text-gray-700 font-semibold transition-colors">
                    <span>{expanded ? 'Hide Details' : 'View Details'}</span>
                    <ChevronDown size={16} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>
            </div>

            {/* Expanded Details */}
            <AnimatePresence>
                {expanded && (
                    <motion.div key="exp" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                        <div className="px-5 pb-5 border-t border-gray-50 pt-4 space-y-5">
                            {/* Tracking Stepper */}
                            <OrderTimeline timeline={order.timeline} />

                            {/* Cancellation / Refund Notice */}
                            {order.currentStatus === 'CANCELLED' && order.cancellationReason && (
                                <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                                    <p className="text-sm font-bold text-red-700 mb-1">Order Cancelled</p>
                                    <p className="text-sm text-red-600">{order.cancellationReason}</p>
                                    <p className="text-xs text-gray-500 mt-2">A full refund has been initiated and will reflect in 5–7 business days.</p>
                                </div>
                            )}

                            {/* Delivery Address */}
                            {order.shippingAddress && (
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><MapPin size={11} /> Delivery Address</p>
                                    <p className="font-bold text-gray-900 text-sm">{order.shippingAddress.fullName} · {order.shippingAddress.phoneNumber}</p>
                                    <p className="text-sm text-gray-600 mt-0.5 leading-relaxed">{order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}, {order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
                                </div>
                            )}

                            {/* Delivery Instructions */}
                            {order.deliveryInstructions && (
                                <div className="bg-amber-50 rounded-xl p-4">
                                    <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Delivery Note</p>
                                    <p className="text-sm text-amber-800">{order.deliveryInstructions}</p>
                                </div>
                            )}

                            {/* Financials */}
                            <div className="rounded-xl border border-gray-200 divide-y divide-gray-100">
                                {[
                                    { label: 'Subtotal', val: INR(order.financials?.subtotal) },
                                    { label: 'Tax', val: INR(order.financials?.tax) },
                                    { label: 'Shipping', val: order.financials?.shippingFee === 0 ? 'Free' : INR(order.financials?.shippingFee) },
                                    ...(order.financials?.discount > 0 ? [{ label: 'Discount', val: `– ${INR(order.financials.discount)}`, green: true }] : []),
                                ].map(r => (
                                    <div key={r.label} className="flex justify-between items-center px-4 py-2.5 text-sm">
                                        <span className="text-gray-500 font-medium">{r.label}</span>
                                        <span className={`font-bold ${r.green ? 'text-green-600' : 'text-gray-900'}`}>{r.val}</span>
                                    </div>
                                ))}
                                <div className="flex justify-between items-center px-4 py-3 bg-gray-50">
                                    <span className="font-black text-gray-900">Total Paid</span>
                                    <span className="font-black text-gray-900 text-base">{INR(order.financials?.total)}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 flex-wrap items-center">
                                {isDelivered && (
                                    <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-black transition-colors">
                                        <Download size={14} /> Download Invoice
                                    </button>
                                )}

                                <OrderActionButtons 
                                    order={order} 
                                    ecommerceSettings={order.store?.ecommerceSettings} 
                                    variant="modern"
                                    onCancel={onCancel}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default function MyOrders() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { slug } = useParams();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const FILTERS = ['ALL', 'PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

    const fetchOrders = async (p = 1, f = filter) => {
        if (!user) return;
        setLoading(true);
        try {
            const params = new URLSearchParams({ page: p, limit: 8 });
            if (f !== 'ALL') params.append('status', f);
            if (slug) params.append('storeSlug', slug);
            const r = await apiService.get(`/api/orders?${params.toString()}`);
            if (r.data?.success) {
                setOrders(r.data.data);
                setTotalPages(r.data.pages || 1);
            }
        } catch { toast.error('Failed to load orders'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchOrders(1, filter); }, [filter, user]);

    const handleCancel = async (orderId) => {
        const reason = prompt('Reason for cancellation (optional):');
        if (reason === null) return;
        try {
            await apiService.put(`/api/orders/${orderId}/cancel`, { reason });
            toast.success('Order cancelled');
            fetchOrders(page, filter);
        } catch (e) { toast.error(e?.response?.data?.message || 'Cannot cancel this order'); }
    };

    const filtered = orders.filter(o =>
        search ? (o.orderId || o._id || '').toLowerCase().includes(search.toLowerCase()) ||
            o.items?.some(i => i.name?.toLowerCase().includes(search.toLowerCase())) : true
    );

    if (!user) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="text-center">
                <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h2 className="text-xl font-black text-gray-900 mb-2">No Orders Yet! / Login to view your orders</h2>
                {/* <button onClick={() => navigate('/login')} className="px-6 py-3 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-colors">Login</button> */}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Bar */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
                <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"><ArrowLeft size={20} /></button>
                    <div>
                        <h1 className="text-xl font-black text-gray-900">My Orders</h1>
                        <p className="text-xs text-gray-400 font-medium">{orders.length} orders total</p>
                    </div>
                    <button onClick={() => fetchOrders(page, filter)} className="ml-auto p-2 rounded-xl hover:bg-gray-100 text-gray-400 transition-colors"><RefreshCw size={18} /></button>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
                {/* Search */}
                <div className="relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order ID or product name..."
                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium placeholder-gray-400" />
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {FILTERS.map(f => (
                        <button key={f} onClick={() => { setFilter(f); setPage(1); }}
                            className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all ${filter === f ? 'bg-gray-900 text-white shadow-lg' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'}`}>
                            {f === 'ALL' ? 'All Orders' : STATUS_CONFIG[f]?.label || f}
                        </button>
                    ))}
                </div>

                {/* Orders List */}
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-2xl h-36 animate-pulse border border-gray-100" />)}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
                        <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-lg font-black text-gray-900 mb-2">No orders found</h3>
                        <p className="text-gray-400 text-sm">{search ? 'Try a different search term' : 'You have no orders yet'}</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filtered.map(order => (
                            <OrderCard key={order._id} order={order} onCancel={handleCancel} />
                        ))}
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex justify-center gap-2">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                            <button key={p} onClick={() => { setPage(p); fetchOrders(p, filter); }}
                                className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${page === p ? 'bg-gray-900 text-white' : 'bg-white text-gray-500 border border-gray-200 hover:border-gray-300'}`}>
                                {p}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
