import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag, Trash2, Plus, Minus, ArrowLeft, Shield, MapPin,
    CheckCircle, Tag, Package, FileText, Gift, Zap, ChevronRight,
    Lock, Truck, Star, Clock, CreditCard, Phone, X, Edit3, Home,
    Briefcase, PlusCircle, ChevronDown, Info, BadgeCheck
} from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { getImageUrl } from '../../utils/imageHelpers';
import apiService from '../../services/api';
import toast from 'react-hot-toast';

/* ─────────────────────────────────────────────────────── helpers ── */
const INR = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

/* ─────────────────────────────────────────────────── AddressForm ── */
function AddressForm({ onSave, onCancel, initial = {} }) {
    const [f, setF] = useState({
        fullName: '', phoneNumber: '', pincode: '', addressLine1: '',
        addressLine2: '', city: '', state: '', country: 'India', type: 'Home',
        ...initial
    });
    const set = (k) => (e) => setF(p => ({ ...p, [k]: e.target.value }));
    const handleSave = (e) => {
        e.preventDefault();
        if (!f.fullName || !f.phoneNumber || !f.pincode || !f.addressLine1 || !f.city || !f.state)
            return toast.error('Please fill all required fields');
        onSave(f);
    };
    const inp = 'w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all';
    const lbl = 'block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider';
    return (
        <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div><label className={lbl}>Full Name *</label><input className={inp} value={f.fullName} onChange={set('fullName')} placeholder="John Doe" /></div>
                <div><label className={lbl}>Phone *</label><input className={inp} value={f.phoneNumber} onChange={set('phoneNumber')} placeholder="+91 9876543210" /></div>
            </div>
            <div><label className={lbl}>Address Line 1 *</label><input className={inp} value={f.addressLine1} onChange={set('addressLine1')} placeholder="House No, Street Name" /></div>
            <div><label className={lbl}>Address Line 2</label><input className={inp} value={f.addressLine2} onChange={set('addressLine2')} placeholder="Landmark (optional)" /></div>
            <div className="grid grid-cols-3 gap-4">
                <div><label className={lbl}>Pincode *</label><input className={inp} value={f.pincode} onChange={set('pincode')} placeholder="110001" /></div>
                <div><label className={lbl}>City *</label><input className={inp} value={f.city} onChange={set('city')} placeholder="New Delhi" /></div>
                <div><label className={lbl}>State *</label><input className={inp} value={f.state} onChange={set('state')} placeholder="Delhi" /></div>
            </div>
            <div>
                <label className={lbl}>Address Type</label>
                <div className="flex gap-3">
                    {['Home', 'Work', 'Other'].map(t => (
                        <button key={t} type="button" onClick={() => setF(p => ({ ...p, type: t }))}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${f.type === t ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500 hover:border-blue-300'}`}>
                            {t === 'Home' ? <Home size={14} /> : t === 'Work' ? <Briefcase size={14} /> : <MapPin size={14} />} {t}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-black transition-colors">Save Address</button>
                {onCancel && <button type="button" onClick={onCancel} className="px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold text-sm hover:border-gray-300 transition-colors">Cancel</button>}
            </div>
        </form>
    );
}

/* ────────────────────────────────────────────────────── main page ── */
export default function StoreCart({ store: propStore, storeSlug: propSlug, themeColors: propColors }) {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
    const { user } = useAuth();

    /* derive store slug */
    const storeSlug = propSlug || slug;

    /* store & ecommerce settings */
    const [store, setStore] = useState(propStore || null);
    const ec = store?.ecommerceSettings || {};
    const themeColors = propColors || store?.theme?.colors || {};
    const primary = themeColors?.primary || '#2563EB';

    /* derive effective storeId — use store prop, or fall back to cart item's stored storeId */
    const effectiveStoreId = store?._id || cart[0]?.storeId || null;


    const settings = {
        allowCOD: ec.paymentModes?.allowCOD ?? true,
        allowOnline: ec.paymentModes?.allowOnline ?? true,
        allowAdvanceCOD: ec.paymentModes?.allowAdvanceCOD ?? true,
        advancePercentage: ec.advancePercentage ?? 17,
        taxPercentage: ec.taxPercentage ?? 0,
        baseFee: ec.shippingRules?.baseFee ?? 0,
        freeThreshold: ec.shippingRules?.freeShippingThreshold ?? 999,
        estimatedDelivery: ec.estimatedDeliveryDays ?? '3–5 Days',
        whyChooseUs: ec.whyChooseUs ?? '100% Authentic Products • Secure Payments • Fast Delivery',
    };

    /* ── addresses ── */
    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [loadingAddresses, setLoadingAddresses] = useState(false);

    /* ── coupon ── */
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState({ amount: 0, code: null });
    const [couponLoading, setCouponLoading] = useState(false);

    /* ── payment method ── */
    const [paymentMode, setPaymentMode] = useState('ONLINE');

    /* ── delivery instructions ── */
    const [instructions, setInstructions] = useState('');

    /* ── recommendations ── */
    const [recs, setRecs] = useState([]);

    /* ── placing order ── */
    const [placing, setPlacing] = useState(false);

    const hasPhysical = cart.some(i => i.productType === 'PHYSICAL' || !i.productType);

    /* ── financials ── */
    const subtotal = cartTotal;
    const taxAmt = (subtotal * settings.taxPercentage) / 100;
    const shippingFee = (!hasPhysical || subtotal >= settings.freeThreshold) ? 0 : settings.baseFee;
    const total = (Number(subtotal) || 0) + (Number(taxAmt) || 0) + (Number(shippingFee) || 0) - (Number(discount.amount) || 0);
    const advanceAmt = paymentMode === 'ADVANCE_COD' ? (total * (Number(settings.advancePercentage) || 0)) / 100 : 0;
    const codBalance = total - advanceAmt;

    /* ── fetch store if not passed ── */
    useEffect(() => {
        if (!store && storeSlug) {
            apiService.get(`/api/public/stores/${storeSlug}`).then(r => {
                if (r.data?.success) setStore(r.data.data);
            }).catch(() => { });
        }
    }, [storeSlug]);

    /* ── fetch saved addresses ── */
    useEffect(() => {
        if (user && hasPhysical) {
            setLoadingAddresses(true);
            apiService.get('/api/users/addresses').then(r => {
                const list = r.data?.data || [];
                setAddresses(list);
                const def = list.find(a => a.isDefault) || list[0];
                if (def) setSelectedAddressId(def._id);
            }).catch(() => { }).finally(() => setLoadingAddresses(false));
        }
    }, [user, hasPhysical]);

    /* ── fetch recommendations ── */
    useEffect(() => {
        if (!storeSlug) return;
        apiService.get(`/api/public/stores/${storeSlug}/products?limit=6`).then(r => {
            const cartIds = new Set(cart.map(c => c.productId));
            const all = r.data?.data?.products || r.data?.products || [];
            setRecs(all.filter(p => !cartIds.has(p._id)).slice(0, 4));
        }).catch(() => { });
    }, [storeSlug]);

    /* ── set default payment ── */
    useEffect(() => {
        if (!settings.allowOnline && settings.allowCOD) setPaymentMode('COD');
        if (!settings.allowOnline && !settings.allowCOD && settings.allowAdvanceCOD) setPaymentMode('ADVANCE_COD');
    }, []);

    /* ── apply coupon ── */
    const handleApplyCoupon = useCallback(async () => {
        if (!couponCode.trim()) return toast.error('Enter a coupon code');
        setCouponLoading(true);
        try {
            const r = await apiService.post('/api/coupons/apply', { code: couponCode, storeId: store?._id, subtotal });
            if (r.data?.success) {
                setDiscount({ amount: r.data.discount, code: couponCode });
                toast.success(`Coupon applied! You save ${INR(r.data.discount)}`);
            } else { toast.error(r.data?.message || 'Invalid coupon'); }
        } catch {
            // fallback demo coupon
            if (couponCode.toUpperCase() === 'SAVE10') {
                const val = subtotal * 0.1;
                setDiscount({ amount: val, code: couponCode });
                toast.success(`Coupon applied! You save ${INR(val)}`);
            } else { toast.error('Invalid or expired coupon code'); }
        } finally { setCouponLoading(false); }
    }, [couponCode, store, subtotal]);

    /* ── save address ── */
    const handleSaveAddress = async (data) => {
        try {
            const r = await apiService.post('/api/users/addresses', data);
            if (r.data?.success) {
                const newAddr = r.data.data;
                setAddresses(prev => [...prev, newAddr]);
                setSelectedAddressId(newAddr._id);
                setShowAddressForm(false);
                setEditingAddress(null);
                toast.success('Address saved!');
            }
        } catch { toast.error('Could not save address. Please try again.'); }
    };

    /* ── place order ── */
    const handlePlaceOrder = async () => {
        if (!user) {
            toast.error('Please login to place your order');
            navigate('/login?redirect=' + encodeURIComponent(window.location.pathname));
            return;
        }
        if (hasPhysical && !selectedAddressId) { toast.error('Please select a delivery address'); return; }
        if (cart.length === 0) { toast.error('Your cart is empty'); return; }
        setPlacing(true);
        try {
            console.log('🛒 Placing order — effectiveStoreId:', effectiveStoreId, 'storeSlug:', storeSlug, 'cart[0]:', cart[0]);
            const payload = {
                storeId: effectiveStoreId,
                storeSlug: storeSlug || null,
                items: cart.map(i => ({ productId: i.productId || i.id || i._id, quantity: i.quantity, variantId: i.variantId })),
                addressId: selectedAddressId,
                deliveryInstructions: instructions,
                paymentMode,
                couponCode: discount.code,
                financials: {
                    subtotal: Number(subtotal) || 0,
                    tax: Number(taxAmt) || 0,
                    shippingFee: Number(shippingFee) || 0,
                    discount: Number(discount.amount) || 0,
                    total: Number(total) || 0
                }
            };
            console.log('🚀 Sending order payload:', JSON.stringify(payload, null, 2));
            const r = await apiService.post('/api/orders', payload);
            console.log('✅ API Order Response:', r.data);
            if (r.data?.success) {
                const orderId = r.data.data?._id;
                const orderStoreId = r.data.data?.store;
                // If Razorpay needed (ONLINE / ADVANCE_COD)
                if (paymentMode !== 'COD') {
                    const amtToPay = paymentMode === 'ADVANCE_COD' ? advanceAmt : total;
                    const payR = await apiService.post('/api/payments/razorpay/create', { amount: amtToPay, orderId, storeId: orderStoreId });
                    if (payR.data?.success) {
                        const opts = {
                            key: payR.data.key || process.env.REACT_APP_RAZORPAY_KEY_ID,
                            amount: payR.data.order.amount,
                            currency: payR.data.order.currency || 'INR',
                            name: store?.storeName || 'Store',
                            description: `Order #${orderId?.slice(-6)}`,
                            order_id: payR.data.order.id,
                            handler: async (resp) => {
                                await apiService.post('/api/payments/razorpay/verify', { ...resp, orderId });
                                clearCart();
                                toast.success('🎉 Order Placed Successfully!');
                                navigate(`/orders/${orderId}`);
                            },
                            prefill: { name: user?.name, email: user?.email },
                            theme: { color: primary }
                        };
                        const rzp = new window.Razorpay(opts);
                        rzp.open();
                        setPlacing(false);
                        return;
                    }
                }
                clearCart();
                toast.success('🎉 Order Placed Successfully!');
                navigate(`/orders/${orderId}`);
            } else { toast.error(r.data?.message || 'Could not place order'); }
        } catch (err) {
            console.error('🛒 Checkout Error:', err);
            toast.error(err.message || 'Something went wrong. Please try again.');
        } finally { setPlacing(false); }
    };

    /* ═══════════════════════════════════════ EMPTY CART ═══════════════ */
    if (cart.length === 0) return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="text-center">
                <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-16 h-16 text-blue-300" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-2">Your cart is empty</h2>
                <p className="text-gray-500 max-w-xs mx-auto mb-8 text-base">Looks like you haven't added anything yet. Browse our collection!</p>
                <button onClick={() => navigate(storeSlug ? `/${storeSlug}` : '/')}
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-bold text-base shadow-xl hover:-translate-y-1 transition-all duration-200"
                    style={{ background: `linear-gradient(135deg, ${primary}, ${primary}cc)` }}>
                    <ShoppingBag size={18} /> Continue Shopping
                </button>
            </div>
        </div>
    );

    /* ═══════════════════════════════════════ FULL PAGE ═══════════════  */
    return (
        <div className="min-h-screen bg-gray-50">
            {/* ── Top Bar ── */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
                    <button onClick={() => navigate(-1)} className="p-2.5 rounded-xl hover:bg-gray-100 transition-colors text-gray-600">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-black text-gray-900 leading-tight">Checkout</h1>
                        <p className="text-xs text-gray-400 font-medium">{cart.length} item{cart.length > 1 ? 's' : ''} in cart</p>
                    </div>
                    <div className="ml-auto flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                        <Lock size={13} />
                        <span className="text-xs font-bold">Secure Checkout</span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* ══════════════════ LEFT COLUMN ══════════════════ */}
                    <div className="lg:col-span-7 xl:col-span-8 space-y-6">

                        {/* ── STEP 1: Delivery Address ── */}
                        {hasPhysical && (
                            <Section icon={<MapPin size={18} className="text-blue-600" />} badge="bg-blue-50" title="Delivery Address">
                                {showAddressForm ? (
                                    <div className="mt-4">
                                        <AddressForm
                                            initial={editingAddress || {}}
                                            onSave={handleSaveAddress}
                                            onCancel={() => { setShowAddressForm(false); setEditingAddress(null); }} />
                                    </div>
                                ) : (
                                    <>
                                        {loadingAddresses ? (
                                            <div className="py-8 flex justify-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
                                        ) : addresses.length === 0 ? (
                                            <div className="mt-4 border-2 border-dashed border-gray-200 rounded-2xl py-10 flex flex-col items-center gap-3">
                                                <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                                                    <MapPin className="text-blue-400" size={22} />
                                                </div>
                                                <p className="text-gray-500 text-sm font-medium">No saved addresses</p>
                                                {!user && <p className="text-xs text-orange-500 font-semibold">Login to save addresses for faster checkout</p>}
                                                <button onClick={() => setShowAddressForm(true)}
                                                    className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-bold hover:bg-black transition-colors mt-1">
                                                    + Add Address
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="mt-4 space-y-3">
                                                {addresses.map(addr => (
                                                    <motion.div key={addr._id} onClick={() => setSelectedAddressId(addr._id)}
                                                        whileTap={{ scale: 0.99 }}
                                                        className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all ${selectedAddressId === addr._id ? 'border-blue-600 bg-blue-50/50' : 'border-gray-200 hover:border-blue-200 bg-white'}`}>
                                                        <div className="flex items-start justify-between">
                                                            <div className="flex items-start gap-3">
                                                                <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedAddressId === addr._id ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}`}>
                                                                    {selectedAddressId === addr._id && <div className="w-2 h-2 bg-white rounded-full" />}
                                                                </div>
                                                                <div>
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <span className="font-bold text-gray-900 text-sm">{addr.fullName}</span>
                                                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${addr.type === 'Home' ? 'bg-green-100 text-green-700' : addr.type === 'Work' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{addr.type}</span>
                                                                        {addr.isDefault && <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-100 text-amber-700">Default</span>}
                                                                    </div>
                                                                    <p className="text-sm text-gray-600 leading-relaxed">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}, {addr.city}, {addr.state} — {addr.pincode}</p>
                                                                    <p className="text-xs text-gray-400 font-medium mt-1">{addr.phoneNumber}</p>
                                                                </div>
                                                            </div>
                                                            <button onClick={e => { e.stopPropagation(); setEditingAddress(addr); setShowAddressForm(true); }}
                                                                className="p-1.5 rounded-lg hover:bg-white transition-colors text-gray-400 hover:text-blue-600">
                                                                <Edit3 size={14} />
                                                            </button>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                                <button onClick={() => setShowAddressForm(true)}
                                                    className="w-full py-3 rounded-2xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-blue-400 hover:text-blue-600 text-sm font-semibold transition-all flex items-center justify-center gap-2">
                                                    <PlusCircle size={16} /> Add New Address
                                                </button>
                                            </div>
                                        )}

                                        {/* Delivery Instructions */}
                                        <div className="mt-6 pt-5 border-t border-gray-100">
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Delivery Instructions <span className="text-gray-400 font-normal">(Optional)</span></label>
                                            <textarea value={instructions} onChange={e => setInstructions(e.target.value)}
                                                placeholder="e.g. Leave at the guard's desk, ring the bell twice, call before arriving..."
                                                className="w-full h-24 p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-sm text-gray-700 transition-all" />
                                        </div>
                                    </>
                                )}
                            </Section>
                        )}

                        {/* ── STEP 2: Cart Items ── */}
                        <Section icon={<Package size={18} className="text-purple-600" />} badge="bg-purple-50" title="Order Items">
                            <div className="mt-4 divide-y divide-gray-100">
                                {cart.map((item, i) => (
                                    <div key={`${item.productId}-${i}`} className="py-5 flex gap-4">
                                        {/* Image */}
                                        <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-200">
                                            {item.image ? (
                                                <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                                            ) : <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingBag size={28} /></div>}
                                        </div>
                                        {/* Details */}
                                        <div className="flex-1 flex flex-col min-w-0">
                                            <div className="flex justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">{item.name}</p>
                                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${item.productType === 'PHYSICAL' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                                                            {item.productType === 'PHYSICAL' ? '📦 Physical' : '⚡ Digital'}
                                                        </span>
                                                        {item.variantName && <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-[10px] font-medium">{item.variantName}</span>}
                                                    </div>
                                                </div>
                                                <div className="text-right flex-shrink-0">
                                                    <p className="font-black text-gray-900 text-base">{INR(item.price * item.quantity)}</p>
                                                    {item.comparePrice && item.comparePrice > item.price && (
                                                        <p className="text-xs text-gray-400 line-through">{INR(item.comparePrice * item.quantity)}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between mt-auto pt-3">
                                                {/* Qty Controls */}
                                                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white">
                                                    <button onClick={() => updateQuantity(item.productId, item.quantity - 1, item.options)}
                                                        className="px-3 py-2 text-gray-500 hover:bg-gray-100 transition-colors">
                                                        <Minus size={14} />
                                                    </button>
                                                    <span className="px-4 py-2 font-bold text-sm text-gray-900 bg-gray-50 min-w-[40px] text-center">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.productId, item.quantity + 1, item.options)}
                                                        className="px-3 py-2 text-gray-500 hover:bg-gray-100 transition-colors">
                                                        <Plus size={14} />
                                                    </button>
                                                </div>
                                                <button onClick={() => removeFromCart(item.productId, item.options)}
                                                    className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-500 transition-colors px-3 py-2 rounded-lg hover:bg-red-50">
                                                    <Trash2 size={13} /> Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Section>

                        {/* ── STEP 3: Payment Method ── */}
                        <Section icon={<CreditCard size={18} className="text-emerald-600" />} badge="bg-emerald-50" title="Payment Method">
                            <div className="mt-4 space-y-3">
                                {settings.allowOnline && (
                                    <PayOption
                                        active={paymentMode === 'ONLINE'}
                                        onClick={() => setPaymentMode('ONLINE')}
                                        icon={<Zap size={20} className="text-green-500" />}
                                        title="Pay Full Online"
                                        subtitle="Pay securely via UPI, Debit/Credit Card, Netbanking"
                                        badge={null}
                                        primary={primary}
                                    />
                                )}
                                {settings.allowAdvanceCOD && hasPhysical && (
                                    <PayOption
                                        active={paymentMode === 'ADVANCE_COD'}
                                        onClick={() => setPaymentMode('ADVANCE_COD')}
                                        icon={<BadgeCheck size={20} className="text-blue-500" />}
                                        title={`Pay ${settings.advancePercentage}% Advance + Rest on Delivery`}
                                        subtitle={`Pay ${INR(total * settings.advancePercentage / 100)} now. Pay ${INR(total - (total * settings.advancePercentage / 100))} when your item arrives.`}
                                        badge="Most Popular"
                                        primary={primary}
                                    />
                                )}
                                {settings.allowCOD && hasPhysical && (
                                    <PayOption
                                        active={paymentMode === 'COD'}
                                        onClick={() => setPaymentMode('COD')}
                                        icon={<Truck size={20} className="text-gray-600" />}
                                        title="Cash on Delivery"
                                        subtitle="Pay with cash when your order arrives at your doorstep"
                                        badge={null}
                                        primary={primary}
                                    />
                                )}
                            </div>
                        </Section>

                    </div>

                    {/* ══════════════════ RIGHT COLUMN ══════════════════ */}
                    <div className="lg:col-span-5 xl:col-span-4">
                        <div className="sticky top-24 space-y-5">

                            {/* ── Order Summary Card ── */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
                                <div className="px-6 pt-6 pb-4 border-b border-gray-100">
                                    <h2 className="font-black text-gray-900 flex items-center gap-2">
                                        <FileText size={16} className="text-gray-500" /> Order Summary
                                    </h2>
                                </div>

                                {/* Coupon Block */}
                                <div className="px-6 py-4 border-b border-gray-100">
                                    <div className="relative">
                                        <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input type="text" value={couponCode}
                                            onChange={e => setCouponCode(e.target.value)}
                                            disabled={!!discount.code}
                                            placeholder="Enter promo / coupon code"
                                            className={`w-full pl-9 pr-24 py-3 text-sm border rounded-xl outline-none transition-all font-medium ${discount.code ? 'bg-green-50 border-green-300 text-green-800' : 'bg-gray-50 border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'}`} />
                                        {discount.code ? (
                                            <button onClick={() => { setDiscount({ amount: 0, code: null }); setCouponCode(''); }}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-lg transition-colors flex items-center gap-1">
                                                <X size={10} /> Remove
                                            </button>
                                        ) : (
                                            <button onClick={handleApplyCoupon} disabled={couponLoading || !couponCode}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 text-white text-xs font-bold rounded-lg transition-colors disabled:opacity-40"
                                                style={{ backgroundColor: primary }}>
                                                {couponLoading ? '...' : 'Apply'}
                                            </button>
                                        )}
                                    </div>
                                    {discount.code && (
                                        <p className="text-xs text-green-700 font-semibold mt-2 flex items-center gap-1">
                                            <CheckCircle size={12} /> Coupon <span className="font-black">"{discount.code}"</span> applied! You save {INR(discount.amount)}
                                        </p>
                                    )}
                                </div>

                                {/* Price Breakdown */}
                                <div className="px-6 py-4 space-y-3">
                                    <SummaryRow label="Subtotal" value={INR(subtotal)} />
                                    {settings.taxPercentage > 0 && <SummaryRow label={`Tax (${settings.taxPercentage}% GST)`} value={INR(taxAmt)} />}
                                    {hasPhysical && (
                                        <SummaryRow
                                            label="Shipping"
                                            value={shippingFee === 0 ? <span className="text-green-600 font-bold">FREE</span> : INR(shippingFee)}
                                            hint={shippingFee > 0 ? `Free above ${INR(settings.freeThreshold)}` : null}
                                        />
                                    )}
                                    {discount.amount > 0 && <SummaryRow label={`Discount`} value={<span className="text-green-600">- {INR(discount.amount)}</span>} />}
                                </div>

                                {/* Total */}
                                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-gray-900">Total Amount</span>
                                        <div className="text-right">
                                            <p className="text-2xl font-black text-gray-900">{INR(total)}</p>
                                            <p className="text-[10px] text-gray-400 font-medium">Incl. all taxes</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Advance COD Breakdown */}
                                <AnimatePresence>
                                    {paymentMode === 'ADVANCE_COD' && (
                                        <motion.div key="adv" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                            className="px-6 py-4 bg-blue-50 border-t border-blue-100">
                                            <p className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2">Payment Split</p>
                                            <div className="space-y-1.5">
                                                <div className="flex justify-between text-sm"><span className="text-blue-600 font-medium">Pay Now (Online)</span><span className="font-black text-blue-700">{INR(advanceAmt)}</span></div>
                                                <div className="flex justify-between text-sm"><span className="text-orange-600 font-medium">Pay on Delivery</span><span className="font-black text-orange-700">{INR(codBalance)}</span></div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Place Order CTA */}
                                <div className="px-6 pb-6 pt-4">
                                    <motion.button
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handlePlaceOrder}
                                        disabled={placing}
                                        className="w-full py-4 rounded-2xl text-white font-black text-base shadow-xl disabled:opacity-60 transition-all overflow-hidden relative"
                                        style={{ background: `linear-gradient(135deg, ${primary}, ${primary}cc)` }}>
                                        {placing ? (
                                            <span className="flex items-center justify-center gap-2"><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</span>
                                        ) : (
                                            <span className="flex items-center justify-center gap-2">
                                                {paymentMode === 'ADVANCE_COD' ? `Pay ${INR(advanceAmt)} Securely` : paymentMode === 'COD' ? 'Place Order (COD)' : `Pay ${INR(total)} Securely`}
                                                <ChevronRight size={18} />
                                            </span>
                                        )}
                                    </motion.button>
                                    <p className="text-center text-xs text-gray-400 font-medium mt-3 flex items-center justify-center gap-1.5">
                                        <Lock size={10} /> Secured by 256-bit SSL encryption
                                    </p>
                                </div>
                            </div>

                            {/* ── Delivery & Trust Box ── */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
                                        <Clock size={17} className="text-amber-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estimated Delivery</p>
                                        <p className="font-black text-gray-900 text-sm">{settings.estimatedDelivery}</p>
                                    </div>
                                </div>
                                <div className="border-t border-gray-100 pt-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center flex-shrink-0">
                                            <Shield size={17} className="text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Why Choose Us</p>
                                            <p className="text-sm text-gray-600 leading-relaxed">{settings.whyChooseUs}</p>
                                        </div>
                                    </div>
                                </div>
                                {/* Trust Icons */}
                                <div className="border-t border-gray-100 pt-4 grid grid-cols-3 gap-2 text-center">
                                    <div className="bg-gray-50 rounded-xl py-3 flex flex-col items-center gap-1.5">
                                        <Shield size={16} className="text-blue-500" />
                                        <span className="text-[10px] font-bold text-gray-500">Secure Pay</span>
                                    </div>

                                    {/* Returns Policy Badge */}
                                    {settings.policies?.returns?.isAllowed ? (
                                        <div className="bg-green-50 rounded-xl py-3 flex flex-col items-center gap-1.5" title={settings.policies.returns.policyText}>
                                            <div className="relative">
                                                <Truck size={16} className="text-green-600" />
                                                <div className="absolute -top-1 -right-1 bg-green-100 w-3 h-3 rounded-full flex items-center justify-center">
                                                    <span className="text-[7px] font-black text-green-700">✓</span>
                                                </div>
                                            </div>
                                            <span className="text-[10px] font-bold text-green-700">{settings.policies.returns.daysToReturn}-Day Return</span>
                                        </div>
                                    ) : (
                                        <div className="bg-gray-50 rounded-xl py-3 flex flex-col items-center gap-1.5">
                                            <Truck size={16} className="text-purple-500" />
                                            <span className="text-[10px] font-bold text-gray-500">Fast Ship</span>
                                        </div>
                                    )}

                                    {/* Cancellation Policy Badge */}
                                    {settings.policies?.cancellations?.isAllowed ? (
                                        <div className="bg-indigo-50 rounded-xl py-3 flex flex-col items-center gap-1.5">
                                            <Clock size={16} className="text-indigo-600" />
                                            <span className="text-[10px] font-bold text-indigo-700">
                                                {settings.policies.cancellations.windowHours === 0 ? 'Easy Cancel' : `${settings.policies.cancellations.windowHours}hr Cancel`}
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="bg-gray-50 rounded-xl py-3 flex flex-col items-center gap-1.5">
                                            <BadgeCheck size={16} className="text-green-500" />
                                            <span className="text-[10px] font-bold text-gray-500">Authentic</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* ── You Might Also Love ── */}
                            {recs.length > 0 && (
                                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                                    <h3 className="font-black text-gray-900 text-sm flex items-center gap-2 mb-4">
                                        <Gift size={15} className="text-pink-500" /> You Might Also Love
                                    </h3>
                                    <div className="space-y-3">
                                        {recs.map(p => (
                                            <motion.div key={p._id} whileTap={{ scale: 0.98 }}
                                                onClick={() => navigate(`/${storeSlug}/product/${p.slug || p._id}`)}
                                                className="flex gap-3 cursor-pointer group">
                                                <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0 border border-gray-200">
                                                    {p.images?.[0] ? <img src={getImageUrl(p.images[0])} alt={p.name} className="w-full h-full object-cover" /> : null}
                                                </div>
                                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                    <p className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">{p.name}</p>
                                                    <p className="text-sm font-black text-gray-700">{INR(p.price)}</p>
                                                </div>
                                                <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-400 transition-colors self-center flex-shrink-0" />
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────── small reusable bits ── */
function Section({ icon, badge, title, children }) {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${badge} flex items-center justify-center flex-shrink-0`}>{icon}</div>
                <h2 className="text-lg font-black text-gray-900">{title}</h2>
            </div>
            {children}
        </div>
    );
}

function PayOption({ active, onClick, icon, title, subtitle, badge, primary }) {
    return (
        <motion.div whileTap={{ scale: 0.99 }} onClick={onClick}
            className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all ${active ? 'border-blue-600 bg-blue-50/40 shadow-sm' : 'border-gray-200 hover:border-blue-200 bg-white hover:bg-gray-50'}`}>
            {badge && (
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase bg-blue-600 text-white tracking-wide">{badge}</span>
            )}
            <div className="flex items-start gap-3">
                <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${active ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}`}>
                    {active && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="mt-0.5 flex-shrink-0">{icon}</div>
                    <div>
                        <p className="font-bold text-gray-900 text-sm">{title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{subtitle}</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function SummaryRow({ label, value, hint }) {
    return (
        <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500 font-medium flex items-center gap-1">{label}
                {hint && <span className="text-[10px] text-gray-400">({hint})</span>}
            </span>
            <span className="font-bold text-gray-900">{value}</span>
        </div>
    );
}
