import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag, Trash2, Plus, Minus, ArrowLeft, Shield, MapPin,
    CheckCircle, Tag, Package, FileText, Gift, Zap, ChevronRight,
    Lock, Truck, Star, Clock, CreditCard, Phone, X, Edit3, Home,
    Briefcase, PlusCircle, ChevronDown, Info, BadgeCheck, Megaphone,
    AlertTriangle, RefreshCw, PauseCircle, Sparkles, Heart,
    TrendingUp, Wallet, Building2, CircleCheck, ArrowRight,
    Crown, Gem, Rocket, Leaf, Award, ThumbsUp, Headphones
} from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useAuth } from '../../contexts/AuthContext';
import { getImageUrl } from '../../utils/imageHelpers';
import apiService from '../../services/api';
import toast from 'react-hot-toast';
import { buildOrdersUrl } from '../../utils/orderWindowUtils';
import AuthModal from '../AuthModal';

// Google Fonts import
const fontLink = document.createElement('link');
fontLink.rel = 'stylesheet';
fontLink.href = 'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500;14..32,600;14..32,700;14..32,800;14..32,900&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
document.head.appendChild(fontLink);

/* ─────────────────────────────────────────────────────── helpers ── */
const INR = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const normalizeCartProductType = (item = {}) => (
    (item.productType || item.type || 'PHYSICAL').toString().toUpperCase()
);

export const getOrderPaymentReference = (order = {}) => order.orderId || order._id || order.id;

const buildLoginRedirectUrl = () => {
    const nextPath = `${window.location.pathname}${window.location.search || ''}`;
    return `/login?redirect=${encodeURIComponent(nextPath)}`;
};

// Enhanced animation variants
const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.4, ease: [0.23, 1, 0.32, 1] }
};

const staggerContainer = {
    animate: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } }
};

const scaleOnTap = { scale: 0.97 };

/* ─────────────────────────────────────────────────── AddressForm ── */
function AddressForm({ onSave, onCancel, initial = {}, primary = '#6366f1' }) {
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

    const inp = `w-full bg-white/80 backdrop-blur-sm border-2 border-gray-100 rounded-xl px-4 py-3 text-sm focus:outline-none transition-all duration-200 hover:border-gray-300`;
    const lbl = 'block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider';

    return (
        <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={handleSave}
            className="space-y-4"
        >
            <style>{`
                .address-input:focus {
                    border-color: ${primary};
                    box-shadow: 0 0 0 3px ${primary}20;
                }
            `}</style>
            <div className="grid grid-cols-2 gap-4">
                <div><label className={lbl}>Full Name *</label><input className={`${inp} address-input`} style={{ borderColor: f.fullName ? primary : undefined }} value={f.fullName} onChange={set('fullName')} placeholder="John Doe" /></div>
                <div><label className={lbl}>Phone *</label><input className={`${inp} address-input`} value={f.phoneNumber} onChange={set('phoneNumber')} placeholder="+91 9876543210" /></div>
            </div>
            <div><label className={lbl}>Address Line 1 *</label><input className={`${inp} address-input`} value={f.addressLine1} onChange={set('addressLine1')} placeholder="House No, Street Name" /></div>
            <div><label className={lbl}>Address Line 2</label><input className={`${inp} address-input`} value={f.addressLine2} onChange={set('addressLine2')} placeholder="Landmark (optional)" /></div>
            <div className="grid grid-cols-3 gap-4">
                <div><label className={lbl}>Pincode *</label><input className={`${inp} address-input`} value={f.pincode} onChange={set('pincode')} placeholder="110001" /></div>
                <div><label className={lbl}>City *</label><input className={`${inp} address-input`} value={f.city} onChange={set('city')} placeholder="New Delhi" /></div>
                <div><label className={lbl}>State *</label><input className={`${inp} address-input`} value={f.state} onChange={set('state')} placeholder="Delhi" /></div>
            </div>
            <div>
                <label className={lbl}>Address Type</label>
                <div className="flex gap-3">
                    {['Home', 'Work', 'Other'].map(t => (
                        <motion.button
                            whileTap={scaleOnTap}
                            key={t}
                            type="button"
                            onClick={() => setF(p => ({ ...p, type: t }))}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all duration-200 ${f.type === t
                                    ? 'text-white shadow-md'
                                    : 'border-2 border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50'
                                }`}
                            style={f.type === t ? { background: `linear-gradient(135deg, ${primary}, ${primary}dd)` } : {}}
                        >
                            {t === 'Home' ? <Home size={14} /> : t === 'Work' ? <Briefcase size={14} /> : <MapPin size={14} />} {t}
                        </motion.button>
                    ))}
                </div>
            </div>
            <div className="flex gap-3 pt-2">
                <motion.button
                    whileTap={scaleOnTap}
                    type="submit"
                    className="flex-1 py-3 rounded-xl text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all duration-200"
                    style={{ background: `linear-gradient(135deg, ${primary}, ${primary}cc)` }}
                >
                    Save Address
                </motion.button>
                {onCancel &&
                    <motion.button
                        whileTap={scaleOnTap}
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-bold text-sm hover:border-gray-300 hover:bg-gray-50 transition-all"
                    >
                        Cancel
                    </motion.button>
                }
            </div>
        </motion.form>
    );
}

/* ────────────────────────────────────────────────────── main page ── */
export default function StoreCart({ store: propStore, storeSlug: propSlug, themeColors: propColors }) {
    const { slug } = useParams();
    const navigate = useNavigate();
    const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const [showConfetti, setShowConfetti] = useState(false);
    const [authOpen, setAuthOpen] = useState(false);

    /* derive store slug */
    const storeSlug = propSlug || slug;

    /* store & ecommerce settings */
    const [store, setStore] = useState(propStore || null);
    const ec = store?.ecommerceSettings || {};
    const themeColors = propColors || store?.theme?.colors || {};
    const primary = themeColors?.primary || '#6366f1';
    const secondary = themeColors?.secondary || '#8b5cf6';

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
        estimatedDelivery: ec.estimatedDeliveryDays || 'Delivery time not configured',
        whyChooseUs: ec.whyChooseUs || '',
        policies: ec.policies || {},
        announcementBanner: ec.announcementBanner || { enabled: false, message: '' },
        minimumOrderValue: ec.minimumOrderValue ?? 0,
        trustBadges: ec.trustBadges || [],
        storePaused: ec.storePaused || { enabled: false, message: '' },
    };

    const noPaymentConfigured = !settings.allowOnline && !settings.allowCOD && !settings.allowAdvanceCOD;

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

    /* ── pricing rules discounts ── */
    const [pricingDiscounts, setPricingDiscounts] = useState({});

    /* ── announcement banner dismissed ── */
    const bannerKey = `banner_dismissed_${effectiveStoreId || storeSlug}`;
    const [bannerDismissed, setBannerDismissed] = useState(() => {
        try { return localStorage.getItem(bannerKey) === '1'; } catch { return false; }
    });
    const dismissBanner = () => { setBannerDismissed(true); try { localStorage.setItem(bannerKey, '1'); } catch { } };

    const hasPhysical = cart.some(i => normalizeCartProductType(i) === 'PHYSICAL');

    /* ── financials ── */
    const subtotal = cart.reduce((sum, item) => {
        const pd = pricingDiscounts[item.productId || item.id || item._id];
        const effectivePrice = pd ? pd.finalPrice : item.price;
        return sum + effectivePrice * item.quantity;
    }, 0);
    const taxAmt = (subtotal * settings.taxPercentage) / 100;
    const shippingFee = (!hasPhysical || subtotal >= settings.freeThreshold) ? 0 : settings.baseFee;
    const total = (Number(subtotal) || 0) + (Number(taxAmt) || 0) + (Number(shippingFee) || 0) - (Number(discount.amount) || 0);
    const advanceAmt = paymentMode === 'ADVANCE_COD' ? (total * (Number(settings.advancePercentage) || 0)) / 100 : 0;
    const codBalance = total - advanceAmt;
    const belowMinimum = settings.minimumOrderValue > 0 && total < settings.minimumOrderValue;
    const minOrderGap = settings.minimumOrderValue - total;

    /* ── fetch store if not passed ── */
    useEffect(() => {
        if (!store && storeSlug) {
            apiService.get(`/api/public/stores/${storeSlug}`).then(r => {
                if (r.data?.success) {
                    const fetchedStore = r.data.data?.store || r.data.data;
                    setStore(fetchedStore);
                }
            }).catch((err) => { console.error(err); });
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

    /* ── fetch pricing rule discounts ── */
    useEffect(() => {
        if (!effectiveStoreId || cart.length === 0) return;
        if (!store?.installedPlugins?.includes('advanced-pricing')) return;
        apiService.post('/api/plugins/advanced-pricing/calculate', {
            storeId: effectiveStoreId,
            items: cart.map(i => ({ productId: i.productId || i.id || i._id, quantity: i.quantity, price: i.price }))
        }).then(r => {
            if (r.data?.success) {
                const map = {};
                (r.data.data?.prices || []).forEach(p => {
                    if (p.hasDiscount) map[p.productId] = p;
                });
                setPricingDiscounts(map);
            }
        }).catch(() => {});
    }, [effectiveStoreId, cart, store?.installedPlugins]);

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
            const r = await apiService.post('/api/coupons/validate', {
                code: couponCode.trim().toUpperCase(),
                storeId: store?._id,
                cartTotal: subtotal
            });
            if (r.data?.success) {
                const discountAmount = r.data.data?.discountAmount ?? r.data.discount ?? 0;
                setDiscount({ amount: discountAmount, code: couponCode.trim().toUpperCase() });
                toast.success(`🎉 Coupon applied! You save ${INR(discountAmount)}`);
            } else { toast.error(r.data?.error || r.data?.message || 'Invalid coupon'); }
        } catch (err) {
            const msg = err?.response?.data?.error || err?.response?.data?.message || 'Invalid or expired coupon code';
            toast.error(msg);
        } finally { setCouponLoading(false); }
    }, [couponCode, store, subtotal]);

    /* ── save address ── */
    const handleSaveAddress = async (data) => {
        if (!user) {
            toast.error('Please login to save your address');
            setAuthOpen(true);
            return;
        }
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

    /* ── place order with confetti ── */
    const handlePlaceOrder = async () => {
        // Guard 1: Must be authenticated with THIS store (not the revonex.store platform).
        // AuthContext now sets user=null on store pages if no store-scoped token exists.
        if (!user) {
            toast.error('Please login or sign up to place your order');
            setAuthOpen(true);
            return;
        }
        // Guard 2: Physical products require a saved delivery address before payment.
        if (hasPhysical && !selectedAddressId) {
            toast.error('Please save a delivery address before placing your order');
            return;
        }
        if (cart.length === 0) { toast.error('Your cart is empty'); return; }
        setPlacing(true);
        try {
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
            const r = await apiService.post('/api/orders', payload);
            if (r.data?.success) {
                const createdOrder = r.data.data || {};
                const orderId = getOrderPaymentReference(createdOrder);
                const orderStoreId = createdOrder.store || effectiveStoreId;
                if (paymentMode !== 'COD') {
                    const amtToPay = paymentMode === 'ADVANCE_COD' ? advanceAmt : total;
                    const payR = await apiService.post('/api/payments/razorpay/create', { amount: amtToPay, orderId, storeId: orderStoreId });
                    if (payR.data?.success) {
                        const selectedAddress = addresses.find(a => a._id === selectedAddressId);
                        const contactPhone = user?.phone || selectedAddress?.phoneNumber || '';
                        const opts = {
                            key: payR.data.key || process.env.REACT_APP_RAZORPAY_KEY_ID,
                            amount: payR.data.order.amount,
                            currency: payR.data.order.currency || 'INR',
                            name: store?.storeName || 'Store',
                            description: `Order #${orderId?.slice(-6)}`,
                            order_id: payR.data.order.id,
                            handler: async (resp) => {
                                try {
                                    const verifyResponse = await apiService.post('/api/payments/razorpay/verify', { ...resp, orderId });
                                    if (!verifyResponse.data?.success) {
                                        throw new Error(verifyResponse.data?.error || 'Payment verification failed');
                                    }
                                } catch (verifyErr) {
                                    console.error('Payment verification failed:', verifyErr);
                                    toast.error(verifyErr?.response?.data?.error || verifyErr?.message || 'Payment verification failed');
                                    return;
                                }
                                clearCart();
                                setShowConfetti(true);
                                setTimeout(() => setShowConfetti(false), 3000);
                                toast.success('🎉 Order Placed Successfully!');
                                setTimeout(() => {
                                    window.location.href = buildOrdersUrl(storeSlug);
                                }, 500);
                            },
                            prefill: { name: user?.name, email: user?.email, contact: contactPhone },
                            theme: { color: primary }
                        };
                        const rzp = new window.Razorpay(opts);
                        rzp.open();
                        setPlacing(false);
                        return;
                    }
                }
                clearCart();
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 3000);
                toast.success('🎉 Order Placed Successfully!');
                setTimeout(() => {
                    window.location.href = buildOrdersUrl(storeSlug);
                }, 500);
            } else { toast.error(r.data?.message || 'Could not place order'); }
        } catch (err) {
            console.error('🛒 Checkout Error:', err);
            toast.error(err.message || 'Something went wrong. Please try again.');
        } finally { setPlacing(false); }
    };

    // Inject CSS custom properties
    const pageStyle = {
        '--primary': primary,
        '--primary-dark': primary + 'cc',
        '--secondary': secondary,
        '--primary-glow': primary + '20',
        fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif"
    };

    /* ═══════════════════════ MAINTENANCE MODE ═══════════════════ */
    if (settings.storePaused?.enabled) return (
        <div className="min-h-screen bg-gradient-to-br from-[#F8F7FF] to-[#F0EFF8] flex items-center justify-center px-4" style={pageStyle}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-md">
                <div className="w-28 h-28 mx-auto mb-6 bg-gradient-to-br from-red-100 to-orange-100 rounded-full flex items-center justify-center shadow-xl">
                    <PauseCircle className="w-14 h-14 text-red-400" />
                </div>
                <h2 className="text-3xl font-black bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">Store Temporarily Closed</h2>
                <p className="text-gray-500 text-base leading-relaxed mb-6">{settings.storePaused.message || 'We are currently closed. Please check back later.'}</p>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(storeSlug ? `/${storeSlug}` : '/')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-bold text-sm shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
                    <ArrowLeft size={16} /> Back to Store
                </motion.button>
            </motion.div>
        </div>
    );

    /* ═══════════════════════════════════════ EMPTY CART ═══════════════ */
    if (cart.length === 0) return (
        <div className="min-h-screen bg-gradient-to-br from-[#F8F7FF] to-[#F0EFF8] flex items-center justify-center px-4" style={pageStyle}>
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center max-w-md"
            >
                <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="w-40 h-40 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center shadow-xl"
                >
                    <ShoppingBag className="w-20 h-20 text-blue-300" />
                </motion.div>
                <h2 className="text-4xl font-black bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-3">Your cart is empty</h2>
                <p className="text-gray-500 max-w-xs mx-auto mb-8 text-base">Looks like you haven't added anything yet. Time to go shopping! 🛍️</p>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate(storeSlug ? `/${storeSlug}` : '/')}
                    className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-bold text-base shadow-xl group"
                    style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
                >
                    <ShoppingBag size={18} className="group-hover:rotate-12 transition-transform" /> 
                    Continue Shopping
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </motion.button>
            </motion.div>
        </div>
    );

    /* ═══════════════════════════════════════ FULL PAGE ═══════════════  */
    return (
        <div 
            className="min-h-screen bg-[#FAFAFC] relative font-sans selection:bg-black selection:text-white pb-28 lg:pb-16"
            style={pageStyle}
        >
            {/* --- SEXY AMBIENT BACKGROUND --- */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 flex items-center justify-center">
                <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full opacity-[0.05] mix-blend-multiply filter blur-[120px] animate-pulse" style={{ background: primary, animationDuration: '6s' }} />
                <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] rounded-full opacity-[0.05] mix-blend-multiply filter blur-[120px] animate-pulse" style={{ background: secondary, animationDuration: '8s' }} />
                <div className="absolute top-[20%] right-[20%] w-[30vw] h-[30vw] rounded-full opacity-[0.04] mix-blend-multiply filter blur-[90px] bg-pink-400 animate-pulse" style={{ animationDuration: '10s' }} />
            </div>

            {/* Confetti Effect */}
            <AnimatePresence>
                {showConfetti && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
                    >
                        <div className="absolute inset-0 bg-white/40 backdrop-blur-md" />
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1, rotate: [0, 10, -10, 0] }}
                            transition={{ type: "spring", damping: 14, stiffness: 200 }}
                            className="bg-white rounded-[2rem] p-8 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 flex flex-col items-center gap-4"
                        >
                            <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primary}20, ${secondary}20)` }}>
                                <CheckCircle size={56} style={{ color: primary }} />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900">Order Confirmed!</h2>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Announcement Banner ── */}
            <AnimatePresence>
                {settings.announcementBanner?.enabled && settings.announcementBanner?.message && !bannerDismissed && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }} 
                        animate={{ height: 'auto', opacity: 1 }} 
                        exit={{ height: 0, opacity: 0 }}
                        className="text-white relative z-40 overflow-hidden"
                        style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
                    >
                        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center gap-4">
                            <div className="flex items-center justify-center gap-2 flex-1 min-w-0">
                                <Sparkles size={14} className="flex-shrink-0 animate-pulse text-yellow-200" />
                                <p className="text-[13px] font-bold truncate text-center">{settings.announcementBanner.message}</p>
                            </div>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={dismissBanner} className="p-1.5 rounded-full hover:bg-white/20 transition-colors flex-shrink-0 absolute right-4">
                                <X size={14} />
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Floaty Top Bar ── */}
            <div className="sticky top-4 z-40 max-w-7xl mx-auto px-4 sm:px-6 transition-all duration-300 pointer-events-none">
                <div className="backdrop-blur-2xl bg-white/70 border border-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] rounded-3xl flex items-center p-3 gap-4 mx-auto transition-all pointer-events-auto">
                    <motion.button whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,1)' }} whileTap={{ scale: 0.95 }}
                        onClick={() => navigate(-1)} className="p-3 bg-white/60 rounded-2xl shadow-sm transition-all text-gray-700">
                        <ArrowLeft size={18} />
                    </motion.button>
                    <div className="flex-1">
                        <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">Checkout</h1>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <ShoppingBag size={10} className="text-gray-400" />
                            <p className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-widest">{cart.length} item{cart.length > 1 ? 's' : ''}</p>
                        </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-100/50 shadow-inner px-4 py-2 rounded-2xl">
                        <Lock size={12} className="text-emerald-500" />
                        <span className="text-[11px] font-black tracking-widest uppercase">Secure</span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 mt-6">
                <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

                    {/* ══════════════════ LEFT COLUMN (8 cols on desktop) ══════════════════ */}
                    <div className="lg:col-span-8 space-y-6">

                        {/* ── STEP 1: Delivery Address ── */}
                        {hasPhysical && (
                            <motion.div variants={fadeInUp}>
                                <div className="relative bg-white/60 backdrop-blur-3xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-white/80 transition-colors duration-500 ring-1 ring-black/[0.02]">
                                    <div className="p-6 sm:p-8">
                                        <div className="flex items-center justify-between mb-8">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3" style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
                                                    <MapPin size={20} className="text-white" />
                                                </div>
                                                <div>
                                                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Delivery Details</h2>
                                                    <p className="text-sm text-gray-500 font-medium mt-0.5">Where should we send your order?</p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {showAddressForm ? (
                                            <div className="bg-white/50 p-6 rounded-3xl border border-white/60 shadow-inner">
                                                <AddressForm
                                                    initial={editingAddress || {}}
                                                    onSave={handleSaveAddress}
                                                    onCancel={() => { setShowAddressForm(false); setEditingAddress(null); }}
                                                    primary={primary}
                                                />
                                            </div>
                                        ) : (
                                            <>
                                                {loadingAddresses ? (
                                                    <div className="py-12 flex justify-center"><div className="w-10 h-10 border-4 rounded-full border-t-transparent animate-spin" style={{ borderColor: primary, borderTopColor: 'transparent' }} /></div>
                                                ) : addresses.length === 0 ? (
                                                    <motion.div whileHover={{ scale: 1.01 }} className="border-2 border-dashed border-gray-200/80 rounded-[2rem] py-12 flex flex-col items-center gap-4 bg-white/40">
                                                        <div className="w-16 h-16 rounded-3xl flex items-center justify-center shadow-sm" style={{ background: `linear-gradient(135deg, ${primary}15, ${secondary}15)` }}>
                                                            <MapPin size={28} style={{ color: primary }} />
                                                        </div>
                                                        <div className="text-center">
                                                            <p className="text-gray-600 text-base font-bold">No saved addresses</p>
                                                            {!user && <p className="text-[11px] text-orange-500 font-bold flex items-center justify-center gap-1 mt-1 uppercase tracking-wider"><Lock size={10} /> Login to this store to save your address</p>}
                                                        </div>
                                                        {!user ? (
                                                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                                                onClick={() => setAuthOpen(true)}
                                                                className="px-8 py-3.5 text-white rounded-2xl text-sm font-black shadow-[0_8px_20px_-8px_rgba(0,0,0,0.3)] hover:shadow-lg transition-all mt-2"
                                                                style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
                                                                Login / Sign Up
                                                            </motion.button>
                                                        ) : (
                                                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                                                onClick={() => setShowAddressForm(true)}
                                                                className="px-8 py-3.5 text-white rounded-2xl text-sm font-black shadow-[0_8px_20px_-8px_rgba(0,0,0,0.3)] hover:shadow-lg transition-all mt-2"
                                                                style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
                                                                Add New Address
                                                            </motion.button>
                                                        )}
                                                    </motion.div>
                                                ) : (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        {addresses.map(addr => (
                                                            <motion.div 
                                                                key={addr._id} 
                                                                layout 
                                                                onClick={() => setSelectedAddressId(addr._id)}
                                                                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                                                                whileTap={{ scale: 0.98 }}
                                                                className={`relative p-5 rounded-[1.5rem] cursor-pointer transition-all duration-300 group ${
                                                                    selectedAddressId === addr._id 
                                                                        ? 'bg-white shadow-[0_8px_25px_rgb(0,0,0,0.08)] ring-2' 
                                                                        : 'border border-gray-100 bg-white/40 hover:bg-white border-transparent hover:shadow-[0_8px_25px_rgb(0,0,0,0.04)]'
                                                                }`}
                                                                style={selectedAddressId === addr._id ? { ringColor: primary, border: 'none' } : {}}
                                                            >
                                                                <div className="flex items-start justify-between mb-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all shadow-inner`}
                                                                            style={selectedAddressId === addr._id ? { borderColor: primary, background: primary } : { borderColor: '#d1d5db', background: 'white' }}>
                                                                            {selectedAddressId === addr._id && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                                                        </div>
                                                                        <span className="font-black text-gray-900 text-sm tracking-tight">{addr.fullName}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        {addr.isDefault && <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest bg-amber-50 text-amber-600 border border-amber-100/50 object-right">Default</span>}
                                                                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest flex justify-center items-center gap-1 ${
                                                                            addr.type === 'Home' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100/50' : 
                                                                            addr.type === 'Work' ? 'bg-blue-50 text-blue-600 border border-blue-100/50' : 'bg-purple-50 text-purple-600 border border-purple-100/50'
                                                                        }`}>
                                                                            {addr.type === 'Home' ? <Home size={8}/> : addr.type === 'Work' ? <Briefcase size={8}/> : <MapPin size={8}/>} {addr.type}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <div className="pl-7 space-y-1">
                                                                    <p className="text-[13px] text-gray-500 leading-relaxed font-medium">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                                                                    <p className="text-[13px] text-gray-500 leading-relaxed font-medium">{addr.city}, {addr.state} — {addr.pincode}</p>
                                                                    <p className="text-[12px] text-gray-400 font-bold mt-2 pt-2 border-t border-gray-100/60 inline-block">{addr.phoneNumber}</p>
                                                                </div>
                                                                <motion.button whileHover={{ scale: 1.1, backgroundColor: 'rgba(0,0,0,0.05)' }} whileTap={{ scale: 0.9 }} onClick={e => { e.stopPropagation(); setEditingAddress(addr); setShowAddressForm(true); }}
                                                                    className="absolute bottom-5 right-5 p-2 rounded-xl transition-colors text-gray-400 hover:text-blue-600 bg-white/50 border border-gray-100 opacity-0 group-hover:opacity-100">
                                                                    <Edit3 size={14} />
                                                                </motion.button>
                                                            </motion.div>
                                                        ))}
                                                        
                                                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                                            onClick={() => setShowAddressForm(true)}
                                                            className="h-full min-h-[140px] rounded-[1.5rem] border-2 border-dashed border-gray-200/80 bg-white/20 text-gray-500 hover:text-gray-900 hover:border-gray-300 hover:bg-white/40 transition-all flex flex-col items-center justify-center gap-2 font-bold shadow-sm">
                                                            <PlusCircle size={24} className="text-gray-400" />
                                                            <span className="text-sm">Add Address</span>
                                                        </motion.button>
                                                    </div>
                                                )}
                                                
                                                {/* Delivery Instructions */}
                                                <div className="mt-8 pt-6 border-t border-gray-100/50">
                                                    <label className="block text-[11px] font-black text-gray-500 mb-2 flex items-center gap-2 uppercase tracking-widest pl-1">
                                                        <Info size={14} className="text-gray-400" /> Delivery Instructions <span className="text-gray-300 font-medium normal-case tracking-normal">(Optional)</span>
                                                    </label>
                                                    <textarea value={instructions} onChange={e => setInstructions(e.target.value)}
                                                        placeholder="e.g. Leave at the guard's desk, ring the bell twice..."
                                                        className="w-full h-24 p-4 bg-white/50 backdrop-blur-md border border-gray-200/80 shadow-inner rounded-[1.5rem] focus:outline-none resize-none text-[13px] font-medium text-gray-700 transition-all hover:bg-white/80 focus:bg-white"
                                                        style={{ focusRingColor: primary }}
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        
                        {/* ── STEP 2: Cart Items ── */}
                        <motion.div variants={fadeInUp}>
                            <div className="relative bg-white/60 backdrop-blur-3xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-white/80 transition-colors duration-500 ring-1 ring-black/[0.02]">
                                <div className="p-6 sm:p-8">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3" style={{ background: `linear-gradient(135deg, ${secondary}, ${primary})` }}>
                                            <Package size={20} className="text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Order Items</h2>
                                            <p className="text-sm text-gray-500 font-medium mt-0.5">Review your selections</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        {cart.map((item, i) => (
                                            <motion.div 
                                                key={`${item.productId}-${i}`}
                                                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 24 }}
                                                className="relative group bg-white/50 hover:bg-white rounded-[1.5rem] p-4 border border-gray-100 shadow-sm hover:shadow-[0_8px_20px_rgb(0,0,0,0.04)] transition-all duration-300 pr-5"
                                            >
                                                {/* Hover Remove Button */}
                                                <motion.button
                                                    initial={{ opacity: 0 }}
                                                    whileHover={{ scale: 1.1 }}
                                                    onClick={() => removeFromCart(item.productId, item.variantId || item.options)}
                                                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 p-2.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white shadow-sm z-10"
                                                >
                                                    <Trash2 size={14} />
                                                </motion.button>
                                                
                                                <div className="flex gap-5 sm:gap-6">
                                                    {/* Image */}
                                                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-white/80 flex-shrink-0 shadow-[0_2px_10px_rgb(0,0,0,0.05)] border border-gray-100 relative group-hover:shadow-[0_8px_20px_rgb(0,0,0,0.08)] transition-all">
                                                        {item.image ? (
                                                            <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out" />
                                                        ) : <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingBag size={28} /></div>}
                                                    </div>
                                                    {/* Details */}
                                                    <div className="flex-1 min-w-0 py-1">
                                                        <div className="flex justify-between gap-4">
                                                            <div className="min-w-0 pr-8">
                                                                <p className="font-black text-gray-900 text-base sm:text-lg tracking-tight leading-tight line-clamp-2 mb-2">{item.name}</p>
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${
                                                                        normalizeCartProductType(item) === 'PHYSICAL' ? 'bg-orange-50 text-orange-600 border border-orange-100/50' : 'bg-blue-50 text-blue-600 border border-blue-100/50'
                                                                    }`}>
                                                                        {normalizeCartProductType(item) === 'PHYSICAL' ? '📦 Physical' : '⚡ Digital'}
                                                                    </span>
                                                                    {item.variantName && <span className="px-2 py-1 bg-gray-50 border border-gray-200 text-gray-600 rounded-md text-[9px] font-black uppercase tracking-widest">{item.variantName}</span>}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-end justify-between mt-4">
                                                            <div className="flex flex-col">
                                                                {item.comparePrice && item.comparePrice > item.price && (
                                                                    <p className="text-xs text-gray-400 line-through font-medium mb-0.5">{INR(item.comparePrice * item.quantity)}</p>
                                                                )}
                                                                <p className="font-black text-xl sm:text-2xl tracking-tighter" style={{ color: primary, fontFeatureSettings: "'tnum'" }}>{INR(item.price * item.quantity)}</p>
                                                            </div>
                                                            {/* Qty Controls */}
                                                            <div className="flex items-center rounded-2xl overflow-hidden bg-white shadow-[0_2px_8px_rgb(0,0,0,0.04)] border border-gray-100">
                                                                <motion.button 
                                                                    whileTap={{ scale: 0.9 }}
                                                                    onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId || item.options)}
                                                                    className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                                                                >
                                                                    <Minus size={14} />
                                                                </motion.button>
                                                                <motion.span 
                                                                    key={item.quantity}
                                                                    initial={{ y: -10, opacity: 0 }}
                                                                    animate={{ y: 0, opacity: 1 }}
                                                                    className="w-8 h-10 flex items-center justify-center font-black text-sm text-gray-900 bg-gray-50/50"
                                                                >
                                                                    {item.quantity}
                                                                </motion.span>
                                                                <motion.button 
                                                                    whileTap={{ scale: 0.9 }}
                                                                    onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId || item.options)}
                                                                    className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
                                                                >
                                                                    <Plus size={14} />
                                                                </motion.button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                        
                        {/* ── STEP 3: Payment Method ── */}
                        <motion.div variants={fadeInUp}>
                            <div className="relative bg-white/60 backdrop-blur-3xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden border border-white/80 transition-colors duration-500 ring-1 ring-black/[0.02]">
                                <div className="p-6 sm:p-8">
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-3" style={{ background: `linear-gradient(135deg, #10b981, #059669)` }}>
                                            <CreditCard size={20} className="text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-gray-900 tracking-tight">Payment Method</h2>
                                            <p className="text-sm text-gray-500 font-medium mt-0.5">How would you like to pay?</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {settings.allowOnline && (
                                            <div className="col-span-1 md:col-span-2">
                                                <PayOption
                                                    active={paymentMode === 'ONLINE'}
                                                    onClick={() => setPaymentMode('ONLINE')}
                                                    icon={<Zap size={20} />}
                                                    title="Pay Full Online"
                                                    subtitle="Pay securely via UPI, Cards, Netbanking instantly"
                                                    badge="Fastest"
                                                    primary={primary}
                                                    secondary={secondary}
                                                />
                                            </div>
                                        )}
                                        {settings.allowAdvanceCOD && hasPhysical && (
                                            <div className="col-span-1 border-t md:border-t-0 md:border-l border-white/40 pt-4 md:pt-0 md:pl-2">
                                                <PayOption
                                                    active={paymentMode === 'ADVANCE_COD'}
                                                    onClick={() => setPaymentMode('ADVANCE_COD')}
                                                    icon={<BadgeCheck size={20} />}
                                                    title={`Pay ${settings.advancePercentage}% Advance`}
                                                    subtitle={`Pay ${INR(total * settings.advancePercentage / 100)} now, rest later.`}
                                                    badge="Popular"
                                                    primary={primary}
                                                    secondary={secondary}
                                                />
                                            </div>
                                        )}
                                        {settings.allowCOD && hasPhysical && (
                                            <div className="col-span-1">
                                                <PayOption
                                                    active={paymentMode === 'COD'}
                                                    onClick={() => setPaymentMode('COD')}
                                                    icon={<Truck size={20} />}
                                                    title="Cash on Delivery"
                                                    subtitle="Pay with cash at your doorstep"
                                                    badge="Easy"
                                                    primary={primary}
                                                    secondary={secondary}
                                                />
                                            </div>
                                        )}
                                        {noPaymentConfigured && (
                                            <div className="col-span-1 md:col-span-2 p-6 rounded-[1.5rem] border-2 border-dashed border-gray-200 bg-white/40 text-center shadow-inner">
                                                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <AlertTriangle size={24} className="text-amber-500" />
                                                </div>
                                                <p className="text-base font-black text-gray-800 tracking-tight">Payments Not Configured</p>
                                                <p className="text-sm text-gray-500 mt-1 font-medium">This store hasn't set up payment methods yet. Please contact the owner.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* ══════════════════ RIGHT COLUMN (4 cols on desktop) ══════════════════ */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24">
                            {/* Order Summary Card - Frosted Glass Premium */}
                            <motion.div
                                variants={fadeInUp}
                                className="backdrop-blur-xl bg-white/60 rounded-2xl shadow-2xl overflow-hidden border border-white/40"
                            >
                                <div className="px-5 pt-5 pb-4 border-b border-white/40 bg-gradient-to-r from-white/50 to-transparent">
                                    <h2 className="font-black text-gray-900 flex items-center gap-2 text-lg">
                                        <FileText size={16} className="text-gray-500" /> Order Summary
                                    </h2>
                                </div>

                                {/* Coupon Block */}
                                <div className="px-5 py-4 border-b border-white/40 bg-white/30">
                                    <div className="relative">
                                        <Tag size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="text"
                                            value={couponCode}
                                            onChange={e => setCouponCode(e.target.value)}
                                            disabled={!!discount.code}
                                            placeholder="Enter promo / coupon code"
                                            className={`w-full pl-10 pr-24 py-3 text-sm rounded-full border outline-none transition-all font-medium ${discount.code
                                                    ? 'bg-green-50/80 border-green-300 text-green-800'
                                                    : 'bg-white/80 border-gray-200 focus:ring-2 text-gray-700'
                                                }`}
                                            style={!discount.code ? { focusRingColor: primary, borderColor: '#e5e7eb' } : {}}
                                        />
                                        {discount.code ? (
                                            <motion.button whileTap={{ scale: 0.95 }}
                                                onClick={() => { setDiscount({ amount: 0, code: null }); setCouponCode(''); }}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold rounded-full transition-colors flex items-center gap-1">
                                                <X size={10} /> Remove
                                            </motion.button>
                                        ) : (
                                            <motion.button whileTap={{ scale: 0.95 }}
                                                onClick={handleApplyCoupon} disabled={couponLoading || !couponCode}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 text-white text-xs font-bold rounded-full transition-all disabled:opacity-40 shadow-md"
                                                style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}>
                                                {couponLoading ? '...' : 'Apply'}
                                            </motion.button>
                                        )}
                                    </div>
                                    {discount.code && (
                                        <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-green-700 font-semibold mt-2 flex items-center gap-1">
                                            <CheckCircle size={12} /> Coupon <span className="font-black">"{discount.code}"</span> applied! You save {INR(discount.amount)}
                                        </motion.p>
                                    )}
                                </div>

                                {/* Price Breakdown */}
                                <div className="px-5 py-4 space-y-3 bg-white/20">
                                    <SummaryRow label="Subtotal" value={INR(subtotal)} />
                                    {settings.taxPercentage > 0 && <SummaryRow label={`Tax (${settings.taxPercentage}% GST)`} value={INR(taxAmt)} />}
                                    {hasPhysical && (
                                        <SummaryRow
                                            label={<span className="flex items-center gap-1">Shipping {shippingFee === 0 && <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[9px] font-black rounded-full uppercase">Free Shipping 🎉</span>}</span>}
                                            value={shippingFee === 0 ? <span className="text-green-600 font-bold">FREE</span> : INR(shippingFee)}
                                            hint={shippingFee > 0 && settings.freeThreshold > 0 ? `Free above ${INR(settings.freeThreshold)}` : null}
                                        />
                                    )}
                                    {discount.amount > 0 && <SummaryRow label="Discount" value={<span className="text-green-600 font-bold">- {INR(discount.amount)}</span>} />}
                                </div>

                                {/* Total - Highlighted */}
                                <div className="px-5 py-4 bg-gradient-to-r from-white/40 to-transparent border-t border-white/40">
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-gray-900 text-lg">Total Amount</span>
                                        <div className="text-right">
                                            <p className="text-3xl font-black bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent" style={{ fontFeatureSettings: "'tnum'" }}>{INR(total)}</p>
                                            <p className="text-[10px] text-gray-400 font-medium">Incl. all taxes</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Advance COD Breakdown */}
                                <AnimatePresence>
                                    {paymentMode === 'ADVANCE_COD' && (
                                        <motion.div
                                            key="adv"
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="px-5 py-4 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 border-t border-blue-100/50"
                                        >
                                            <p className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-2 flex items-center gap-2">💰 Payment Split</p>
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-sm"><span className="text-blue-600 font-semibold">Pay Now (Online)</span><span className="font-black text-blue-700 text-lg" style={{ fontFeatureSettings: "'tnum'" }}>{INR(advanceAmt)}</span></div>
                                                <div className="flex justify-between text-sm"><span className="text-orange-600 font-semibold">Pay on Delivery</span><span className="font-black text-orange-700 text-lg" style={{ fontFeatureSettings: "'tnum'" }}>{INR(codBalance)}</span></div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Minimum Order Warning */}
                                <AnimatePresence>
                                    {belowMinimum && (
                                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                            className="px-5 py-3 bg-gradient-to-r from-amber-50/80 to-orange-50/80 border-t border-amber-100/50">
                                            <div className="flex items-center gap-2 text-amber-700">
                                                <AlertTriangle size={14} className="flex-shrink-0" />
                                                <p className="text-xs font-semibold">Add {INR(minOrderGap)} more to proceed — minimum order is {INR(settings.minimumOrderValue)}</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Place Order CTA with Shimmer */}
                                <div className="px-5 pb-5 pt-4">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handlePlaceOrder}
                                        disabled={placing || belowMinimum || noPaymentConfigured}
                                        className="relative w-full py-4 rounded-xl text-white font-black text-base shadow-xl disabled:opacity-60 transition-all overflow-hidden group"
                                        style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
                                    >
                                        {/* Shimmer effect */}
                                        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                                        {placing ? (
                                            <span className="flex items-center justify-center gap-2"><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</span>
                                        ) : belowMinimum ? (
                                            <span className="flex items-center justify-center gap-2">Add {INR(minOrderGap)} more to proceed</span>
                                        ) : (
                                            <span className="flex items-center justify-center gap-2">
                                                {paymentMode === 'ADVANCE_COD' ? `Pay ${INR(advanceAmt)} Securely` : paymentMode === 'COD' ? 'Place Order (COD)' : `Pay ${INR(total)} Securely`}
                                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                            </span>
                                        )}
                                    </motion.button>

                                    {/* Trust Strip */}
                                    <div className="flex items-center justify-center gap-4 mt-4">
                                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 font-medium">
                                            <Lock size={12} className="text-green-500" /> Secure
                                        </div>
                                        <div className="w-px h-3 bg-gray-300" />
                                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 font-medium">
                                            <RefreshCw size={12} className="text-blue-500" /> Easy Returns
                                        </div>
                                        <div className="w-px h-3 bg-gray-300" />
                                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 font-medium">
                                            <Rocket size={12} className="text-purple-500" /> Fast Delivery
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Delivery & Trust Box */}
                            <motion.div variants={fadeInUp} className="mt-5 backdrop-blur-xl bg-white/60 rounded-2xl shadow-xl p-5 space-y-4 border border-white/40">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primary}20, ${secondary}20)` }}>
                                        <Clock size={18} style={{ color: primary }} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estimated Delivery</p>
                                        <p className="font-black text-gray-900 text-base">{settings.estimatedDelivery}</p>
                                    </div>
                                </div>

                                {settings.whyChooseUs && (
                                    <div className="border-t border-white/40 pt-4">
                                        <div className="flex items-start gap-3">
                                            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, #10b98120, #05966920)` }}>
                                                <Award size={18} className="text-green-600" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Why Choose Us</p>
                                                <p className="text-sm text-gray-600 leading-relaxed">{settings.whyChooseUs}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Trust Icons Grid */}
                                <div className="border-t border-white/40 pt-4">
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="bg-white/50 rounded-xl py-2 flex flex-col items-center gap-1 shadow-sm">
                                            <Shield size={16} style={{ color: primary }} />
                                            <span className="text-[10px] font-bold text-gray-600">Secure Pay</span>
                                        </div>
                                        {settings.policies?.returns?.isAllowed ? (
                                            <div className="bg-green-50/50 rounded-xl py-2 flex flex-col items-center gap-1 shadow-sm">
                                                <div className="relative">
                                                    <Truck size={16} className="text-green-600" />
                                                    <div className="absolute -top-1 -right-1 bg-green-100 w-3 h-3 rounded-full flex items-center justify-center">
                                                        <span className="text-[6px] font-black text-green-700">✓</span>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-bold text-green-700">{settings.policies.returns.daysToReturn}-Day Return</span>
                                            </div>
                                        ) : (
                                            <div className="bg-white/50 rounded-xl py-2 flex flex-col items-center gap-1 shadow-sm">
                                                <Rocket size={16} className="text-purple-500" />
                                                <span className="text-[10px] font-bold text-gray-600">Fast Ship</span>
                                            </div>
                                        )}
                                        {settings.policies?.cancellations?.isAllowed ? (
                                            <div className="bg-indigo-50/50 rounded-xl py-2 flex flex-col items-center gap-1 shadow-sm">
                                                <Clock size={16} className="text-indigo-600" />
                                                <span className="text-[10px] font-bold text-indigo-700">
                                                    {settings.policies.cancellations.windowHours === 0 ? 'Easy Cancel' : `${settings.policies.cancellations.windowHours}h Cancel`}
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="bg-white/50 rounded-xl py-2 flex flex-col items-center gap-1 shadow-sm">
                                                <Gem size={16} className="text-emerald-500" />
                                                <span className="text-[10px] font-bold text-gray-600">Authentic</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Trust Badges */}
                                {settings.trustBadges.length > 0 && (
                                    <div className="border-t border-white/40 pt-4">
                                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">💳 Accepted Payments</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {settings.trustBadges.map(badge => (
                                                <span key={badge} className="px-2 py-1 bg-white/70 border border-gray-200 rounded-lg text-[10px] font-bold text-gray-700 uppercase tracking-wide shadow-sm">
                                                    {badge === 'ssl' ? '🔒 SSL' : badge === 'cod' ? '💵 COD' : badge === 'upi' ? 'UPI' : badge === 'razorpay' ? '⚡ Razorpay' : badge === 'visa' ? '💳 Visa' : badge === 'mastercard' ? '💳 MC' : badge}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Customer Support */}
                                <div className="border-t border-white/40 pt-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, #a855f720, #d946ef20)` }}>
                                            <Headphones size={18} className="text-purple-600" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">24/7 Customer Support</p>
                                            <p className="text-xs font-semibold text-gray-700">Need help? We're here for you</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Recommendations */}
                            {recs.length > 0 && (
                                <motion.div variants={fadeInUp} className="mt-5 backdrop-blur-xl bg-white/60 rounded-2xl shadow-xl p-5 border border-white/40">
                                    <h3 className="font-black text-gray-900 text-base flex items-center gap-2 mb-4">
                                        <Sparkles size={18} className="text-pink-500" /> You Might Also Love
                                    </h3>
                                    <div className="space-y-3">
                                        {recs.map(p => (
                                            <motion.div
                                                key={p._id}
                                                whileHover={{ x: 4 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => navigate(`/${storeSlug}/product/${p.slug || p._id}`)}
                                                className="flex gap-3 cursor-pointer group"
                                            >
                                                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex-shrink-0 shadow-md">
                                                    {p.images?.[0] ? <img src={getImageUrl(p.images[0])} alt={p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-gray-400" /></div>}
                                                </div>
                                                <div className="flex-1 min-w-0 flex flex-col justify-center">
                                                    <p className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">{p.name}</p>
                                                    <p className="text-base font-black" style={{ color: primary }}>{INR(p.price)}</p>
                                                </div>
                                                <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-400 transition-colors self-center flex-shrink-0" />
                                            </motion.div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Mobile Sticky Bottom Bar (hidden on desktop) */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-200 p-4 shadow-2xl z-40">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">Total Amount</span>
                    <span className="text-2xl font-black" style={{ color: primary }}>{INR(total)}</span>
                </div>
                <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={handlePlaceOrder}
                    disabled={placing || belowMinimum || noPaymentConfigured}
                    className="w-full py-3 rounded-xl text-white font-bold text-sm shadow-lg disabled:opacity-60"
                    style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
                >
                    {placing ? 'Processing...' : (belowMinimum ? `Add ${INR(minOrderGap)} more` : `Proceed to Pay ${INR(paymentMode === 'ADVANCE_COD' ? advanceAmt : total)}`)}
                </motion.button>
            </div>
            {/* Add padding for mobile sticky bar */}
            <div className="lg:hidden h-28" />

            <AuthModal
                isOpen={authOpen}
                onClose={() => setAuthOpen(false)}
                onLoginSuccess={() => window.location.reload()}
                theme="dark"
                storeName={store?.storeName}
                storeSlug={storeSlug}
            />
        </div>
    );
}

/* ─────────────────────────────────────────── small reusable bits ── */
function Section({ icon, badge, title, children }) {
    return (
        <div className="bg-white/60 backdrop-blur-3xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 transition-all duration-500 hover:shadow-[0_20px_50px_rgb(0,0,0,0.06)] border border-white/80 ring-1 ring-black/[0.02]">
            <div className="flex items-center gap-4 mb-8">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 ${badge}`}>
                    {React.cloneElement(icon, { className: "text-white w-5 h-5" })}
                </div>
                <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">{title}</h2>
                </div>
            </div>
            {children}
        </div>
    );
}

function PayOption({ active, onClick, icon, title, subtitle, badge, primary, secondary }) {
    return (
        <motion.div 
            whileHover={{ scale: 1.01, y: -2 }}
            whileTap={{ scale: 0.98 }} 
            onClick={onClick}
            className={`relative p-5 sm:p-6 rounded-2xl sm:rounded-[1.5rem] cursor-pointer transition-all duration-300 overflow-hidden ${
                active 
                    ? 'bg-white shadow-[0_8px_25px_rgb(0,0,0,0.06)] border border-transparent' 
                    : 'border border-gray-100 bg-white/40 hover:bg-white/80 hover:shadow-sm'
            }`}
        >
            {active && <div className="absolute inset-0 bg-gradient-to-r from-[var(--primary-glow)] to-transparent opacity-30 pointer-events-none" style={{ '--primary-glow': primary }} />}
            {active && <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: `linear-gradient(to bottom, ${primary}, ${secondary})` }} />}
            
            {badge && (
                <span 
                    className="absolute top-4 right-4 px-2.5 py-1 rounded-lg text-[9px] font-black uppercase text-white tracking-widest shadow-sm"
                    style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
                >
                    {badge}
                </span>
            )}
            <div className="flex items-start gap-4">
                <div className={`mt-0.5 w-6 h-6 rounded-full border-[2.5px] flex items-center justify-center flex-shrink-0 transition-all shadow-inner bg-white ${
                    active ? 'border-primary' : 'border-gray-200'
                }`}
                style={active ? { borderColor: primary } : {}}>
                    {active && <div className="w-2.5 h-2.5 rounded-full" style={{ background: primary }} />}
                </div>
                <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className={`mt-0.5 w-10 h-10 rounded-[14px] flex items-center justify-center flex-shrink-0 shadow-sm transition-all ${active ? 'bg-white' : ''}`} style={!active ? { background: `linear-gradient(135deg, ${primary}10, ${secondary}10)` } : {}}>
                        {React.cloneElement(icon, { size: 20, style: { color: active ? primary : '#6b7280' } })}
                    </div>
                    <div className="pt-0.5 flex-1 pr-14">
                        <p className={`font-black text-base tracking-tight ${active ? 'text-gray-900' : 'text-gray-700'}`}>{title}</p>
                        <p className="text-[13px] text-gray-500 mt-1 leading-relaxed font-medium">{subtitle}</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

function SummaryRow({ label, value, hint }) {
    return (
        <div className="flex items-center justify-between text-sm py-1 border-b border-dashed border-gray-200/60 last:border-0">
            <span className="text-gray-500 font-medium flex items-center gap-1">
                {label}
                {hint && <span className="text-[10px] text-gray-400 font-normal">({hint})</span>}
            </span>
            <span className="font-bold text-gray-900" style={{ fontFeatureSettings: "'tnum'" }}>{value}</span>
        </div>
    );
}
