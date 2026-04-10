/*
 * ═══════════════════════════════════════════════════════════════
 *  EcommerceSettings — Extreme Premium Redesign (Phase 2)
 * ═══════════════════════════════════════════════════════════════
 *  Featuring: Mouse-tracking glows, Elastic UI, Progress tracking,
 *  and Visual Brand Integration.
 * ═══════════════════════════════════════════════════════════════
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
    Settings, Truck, Clock, ShieldCheck, DollarSign,
    Package, Save, CheckCircle, Megaphone, AlertTriangle,
    BadgeCheck, PauseCircle, Layout, Info, CreditCard,
    ArrowRight, Percent, ChevronRight, Store, FileText,
    Zap, Sparkles, Trophy, Target, Activity
} from 'lucide-react';
import apiService from '../../services/api';
import toast from 'react-hot-toast';

const DEFAULTS = {
    estimatedDeliveryDays: '3–5 Days',
    whyChooseUs: '100% Authentic Products • Secure & Fast Delivery • Easy Returns',
    paymentModes: { allowCOD: true, allowOnline: true, allowAdvanceCOD: true },
    advancePercentage: 17,
    taxPercentage: 0,
    shippingRules: { baseFee: 50, freeShippingThreshold: 999 },
    autoConfirmOrders: false,
    policies: {
        returns: { isAllowed: false, daysToReturn: 7, policyText: '' },
        refunds: { isAllowed: false, policyText: '' },
        cancellations: { isAllowed: false, windowHours: 24 }
    },
    announcementBanner: { enabled: false, message: '' },
    minimumOrderValue: 0,
    trustBadges: [],
    storePaused: { enabled: false, message: 'We are currently closed. Please check back later.' }
};

const TRUST_BADGE_OPTIONS = [
    { id: 'visa', label: 'Visa', color: '#1A1F71', icon: CreditCard },
    { id: 'mastercard', label: 'Mastercard', color: '#EB001B', icon: CreditCard },
    { id: 'upi', label: 'UPI', color: '#61D095', icon: Zap },
    { id: 'razorpay', label: 'Razorpay', color: '#3395FF', icon: ShieldCheck },
    { id: 'ssl', label: 'SSL Secured', color: '#059669', icon: ShieldCheck },
    { id: 'cod', label: 'COD Available', color: '#7C3AED', icon: Truck },
];

const TABS = [
    { id: 'storefront', label: 'Appearance', icon: Layout, color: 'from-pink-500 to-rose-500' },
    { id: 'operations', label: 'Operations', icon: Activity, color: 'from-amber-500 to-orange-500' },
    { id: 'payments', label: 'Payments', icon: CreditCard, color: 'from-blue-500 to-indigo-500' },
    { id: 'policies', label: 'Legal Rules', icon: FileText, color: 'from-purple-500 to-violet-500' },
];

// ── Custom Hook: Mouse Position for Glow Effect ──
function useMousePosition() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    useEffect(() => {
        const handleMouseMove = (e) => setMousePosition({ x: e.clientX, y: e.clientY });
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);
    return mousePosition;
}

// ── Helper Components ──

function MouseGlowCard({ children, className = "" }) {
    const cardRef = useRef(null);
    const [glowPos, setGlowPos] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        setGlowPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`relative overflow-hidden bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-2xl p-6 transition-all duration-500 ${className}`}
        >
            <div
                className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-500"
                style={{
                    background: `radial-gradient(600px circle at ${glowPos.x}px ${glowPos.y}px, rgba(139, 92, 246, 0.15), transparent 40%)`,
                    opacity: isHovered ? 1 : 0
                }}
            />
            <div className="relative z-10">{children}</div>
        </div>
    );
}

function ModernToggle({ on, onToggle, label, desc, icon: Icon }) {
    return (
        <label className="group relative flex items-center justify-between p-5 rounded-3xl border border-white/5 bg-white/5 hover:bg-white/[0.08] hover:border-white/10 transition-all cursor-pointer overflow-hidden backdrop-blur-md">
            <input type="checkbox" className="sr-only" checked={on} onChange={onToggle} />
            <div className="flex items-center gap-5 relative z-10">
                {Icon && (
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${on ? 'bg-purple-600 text-white shadow-[0_0_25px_rgba(147,51,234,0.5)] scale-110' : 'bg-white/10 text-gray-500 group-hover:text-gray-300'}`}>
                        <Icon size={24} />
                    </div>
                )}
                <div>
                    <p className="font-black text-white text-sm tracking-tight">{label}</p>
                    {desc && <p className="text-xs text-gray-500 font-bold leading-tight mt-1 group-hover:text-gray-400 transition-colors uppercase tracking-wider text-[10px]">{desc}</p>}
                </div>
            </div>
            <div className={`w-14 h-8 rounded-full relative transition-all duration-500 border ${on ? 'bg-purple-600 border-purple-500/50' : 'bg-gray-800 border-white/5'}`}>
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${on ? 'translate-x-[24px]' : 'translate-x-[4px]'}`} />
            </div>
        </label>
    );
}

function ModernInput({ label, value, onChange, prefix, suffix, type = 'text', placeholder, hint, icon: Icon }) {
    return (
        <div className="space-y-2.5">
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                    {Icon && <Icon size={14} className="text-purple-500" />}
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] leading-none">{label}</label>
                </div>
                {type === 'number' && <span className="text-[9px] font-black text-purple-500/50 uppercase tracking-widest">Numerical</span>}
            </div>
            <div className="relative group">
                {prefix && <span className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-black z-10 transition-colors group-focus-within:text-purple-400">{prefix}</span>}
                <input
                    type={type}
                    value={value}
                    onChange={e => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
                    placeholder={placeholder}
                    className={`w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-black text-white placeholder:text-gray-700 focus:bg-white/[0.1] focus:border-purple-600 focus:ring-[6px] focus:ring-purple-600/10 outline-none transition-all duration-300 ${prefix ? 'pl-10' : 'pl-6'} ${suffix ? 'pr-14' : 'pr-6'}`}
                />
                {suffix && <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-black z-10 transition-colors group-focus-within:text-purple-400">{suffix}</span>}
            </div>
            {hint && <p className="text-[10px] text-gray-500 px-2 font-black italic tracking-tight">{hint}</p>}
        </div>
    );
}

function Section({ title, icon: Icon, children, color }) {
    const staggerItems = {
        hidden: { opacity: 0, y: 10 },
        show: {
            opacity: 1, y: 0,
            transition: { staggerChildren: 0.1 }
        }
    };

    return (
        <MouseGlowCard className="group">
            <div className="flex items-center gap-5 mb-8 relative z-10">
                <div className={`w-14 h-14 rounded-[1.25rem] bg-gradient-to-br ${color || 'from-purple-600 to-indigo-700'} flex items-center justify-center text-white shadow-2xl scale-100 group-hover:scale-105 transition-transform duration-500 shadow-purple-500/20`}>
                    {Icon && <Icon size={28} className="drop-shadow-lg" />}
                </div>
                <div>
                    <h3 className="text-xl font-black text-white tracking-tighter leading-none mb-1.5 uppercase">{title}</h3>
                    <div className="h-1 w-16 bg-gradient-to-r from-purple-500 to-transparent rounded-full opacity-60 group-hover:w-24 transition-all duration-700" />
                </div>
            </div>
            <motion.div variants={staggerItems} initial="hidden" animate="show" className="relative z-10 space-y-6">
                {children}
            </motion.div>
        </MouseGlowCard>
    );
}

export default function EcommerceSettings({ storeId, storeType }) {
    const [settings, setSettings] = useState(DEFAULTS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [activeTab, setActiveTab] = useState('storefront');

    const isDigital = storeType === 'digital';

    useEffect(() => {
        if (!storeId) return;
        apiService.get(`/api/stores/${storeId}/ecommerce-settings`).then(r => {
            if (r.data?.success && r.data.data) {
                const fetchedSettings = r.data.data;
                const mergedPolicies = {
                    returns: { ...DEFAULTS.policies.returns, ...(fetchedSettings.policies?.returns || {}) },
                    refunds: { ...DEFAULTS.policies.refunds, ...(fetchedSettings.policies?.refunds || {}) },
                    cancellations: { ...DEFAULTS.policies.cancellations, ...(fetchedSettings.policies?.cancellations || {}) }
                };
                setSettings({
                    ...DEFAULTS,
                    ...fetchedSettings,
                    policies: mergedPolicies,
                    announcementBanner: { ...DEFAULTS.announcementBanner, ...(fetchedSettings.announcementBanner || {}) },
                    storePaused: { ...DEFAULTS.storePaused, ...(fetchedSettings.storePaused || {}) },
                    trustBadges: fetchedSettings.trustBadges || [],
                });
            }
        }).catch(() => { }).finally(() => setLoading(false));
    }, [storeId]);

    // ── Progress Calculation ──
    const completionProgress = useMemo(() => {
        let score = 0;
        let total = 8; // Max possible weightage

        if (settings.announcementBanner?.enabled && settings.announcementBanner?.message) score += 1;
        if (settings.paymentModes?.allowOnline || settings.paymentModes?.allowCOD) score += 1;
        if (settings.taxPercentage > 0) score += 1;
        if (!isDigital && settings.shippingRules?.baseFee >= 0) score += 1;
        if (settings.whyChooseUs && settings.whyChooseUs.length > 20) score += 1;
        if (settings.trustBadges?.length > 0) score += 1;
        if (!isDigital && settings.policies?.returns?.isAllowed) score += 1;
        if (!settings.storePaused?.enabled) score += 1;

        return Math.round((score / total) * 100);
    }, [settings, isDigital]);

    const set = (key, val) => setSettings(p => ({ ...p, [key]: val }));
    const setNested = (key, subKey, val) => setSettings(p => ({ ...p, [key]: { ...p[key], [subKey]: val } }));
    const setPolicy = (policyType, field, val) => setSettings(p => ({
        ...p,
        policies: {
            ...p.policies,
            [policyType]: {
                ...p.policies[policyType],
                [field]: val
            }
        }
    }));

    const toggleBadge = (badgeId) => {
        setSettings(p => {
            const current = p.trustBadges || [];
            if (current.includes(badgeId)) {
                return { ...p, trustBadges: current.filter(b => b !== badgeId) };
            }
            return { ...p, trustBadges: [...current, badgeId] };
        });
    };

    const handleSave = async () => {
        if (settings.paymentModes?.allowAdvanceCOD && (settings.advancePercentage < 1 || settings.advancePercentage > 99)) {
            toast.error('Advance percentage must be between 1 and 99');
            return;
        }
        setSaving(true);
        try {
            await apiService.put(`/api/stores/${storeId}/ecommerce-settings`, settings);
            toast.success('Settings synchronized successfully!');
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch {
            toast.error('Sync failed. Please verify your connection.');
        } finally { setSaving(false); }
    };

    if (loading) return (
        <div className="py-32 flex flex-col items-center justify-center gap-6">
            <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-[6px] border-purple-600/10 rounded-full" />
                <div className="absolute inset-0 border-[6px] border-purple-600 border-t-transparent rounded-full animate-spin shadow-[0_0_30px_rgba(147,51,234,0.3)]" />
            </div>
            <div className="text-center">
                <p className="text-white font-black text-lg tracking-widest animate-pulse uppercase">Revonex Intelligence</p>
                <p className="text-purple-400 text-[10px] font-black tracking-[0.3em] uppercase mt-1">Fetching Store Protocols...</p>
            </div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto py-10 px-6 space-y-12">
            
            {/* ── Progress Dashboard Header ── */}
            <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 relative overflow-hidden group">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                    <div className="flex items-center gap-6">
                        <div className="relative group/logo flex items-center justify-center h-20">
                            <img 
                                src="/revonexLogo.jpg" 
                                alt="Revonex" 
                                className="h-full w-auto rounded-[1.75rem] shadow-2xl relative z-10 border-2 border-white/10 group-hover/logo:scale-105 transition-transform duration-500 object-contain"
                            />
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-3xl font-black text-white tracking-tight uppercase">Ecommerce Core</h1>
                                <span className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/30 text-[9px] font-black text-purple-400 uppercase tracking-widest">v2.0 Extreme</span>
                            </div>
                            <p className="text-gray-400 text-sm font-bold max-w-sm leading-relaxed tracking-tight group-hover:text-gray-300 transition-colors">Configure your global storefront intelligence and operational protocols.</p>
                        </div>
                    </div>
                    
                    {/* Progress Tracker */}
                    <div className="flex flex-col items-end gap-3 min-w-[240px]">
                        <div className="flex justify-between w-full text-[10px] font-black uppercase tracking-[0.2em]">
                            <span className="text-gray-500">Setup Completion</span>
                            <span className="text-purple-400">{completionProgress}%</span>
                        </div>
                        <div className="w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5 flex items-center p-[2px]">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${completionProgress}%` }}
                                transition={{ type: 'spring', damping: 20, stiffness: 60 }}
                                className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-pink-500 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                            />
                        </div>
                        <p className="text-[9px] font-black text-gray-500 flex items-center gap-1.5 grayscale group-hover:grayscale-0 transition-all duration-700">
                            <Sparkles size={10} className="text-amber-500" /> {completionProgress === 100 ? 'Store Ready for High Sales' : 'Complete setup to boost customer trust'}
                        </p>
                    </div>
                </div>
                
                {/* Decorative Background Glows */}
                <div className="absolute top-0 right-0 w-[400px] h-full bg-gradient-to-l from-purple-600/5 to-transparent blur-3xl rounded-full -z-0 opacity-50" />
            </div>

            {/* ── Tab Navigation (Elastic) ── */}
            <div className="p-2 bg-black/20 backdrop-blur-2xl border border-white/5 rounded-[3rem] sticky top-6 z-50 shadow-2xl overflow-x-auto no-scrollbar">
                <div className="flex min-w-max md:min-w-0 md:w-full gap-2">
                    {TABS.map(tab => {
                        const isActive = activeTab === tab.id;
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex items-center justify-center gap-3 py-4 px-6 rounded-[2.5rem] text-xs font-black transition-all relative overflow-hidden group/tab ${isActive ? 'text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="premiumTab"
                                        className={`absolute inset-0 bg-gradient-to-br ${tab.color} shadow-[0_10px_30px_rgba(0,0,0,0.4)]`}
                                        transition={{ type: 'spring', bounce: 0.35, duration: 0.8 }}
                                    />
                                )}
                                <Icon size={18} className={`relative z-10 transition-transform duration-500 ${isActive ? 'scale-110 drop-shadow-md' : 'group-hover/tab:scale-110'}`} />
                                <span className="relative z-10 uppercase tracking-widest">{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Tab Content (Staggered) ── */}
            <div className="min-h-[500px]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, scale: 0.95, filter: 'blur(20px)' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 100 }}
                        className="space-y-8"
                    >
                        {activeTab === 'storefront' && (
                            <div className="grid grid-cols-1 gap-8">
                                <Section title="Marketing Banner" icon={Megaphone} color="from-orange-600 to-rose-700">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                                        <div className="space-y-6">
                                            <ModernToggle
                                                on={settings.announcementBanner?.enabled}
                                                onToggle={() => setNested('announcementBanner', 'enabled', !settings.announcementBanner?.enabled)}
                                                label="Enable Announcement Bar"
                                                desc="Universal header alert system"
                                                icon={Target}
                                            />
                                            {settings.announcementBanner?.enabled && (
                                                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                                                    <ModernInput
                                                        label="Marketing Message"
                                                        value={settings.announcementBanner?.message || ''}
                                                        onChange={v => setNested('announcementBanner', 'message', v)}
                                                        placeholder="e.g. 🎉 NEW SEASON COLLECTION LIVE! USE 'REVONEX25'"
                                                        icon={Sparkles}
                                                        hint="Maximized for attention at the top of every page."
                                                    />
                                                </motion.div>
                                            )}
                                        </div>
                                        
                                        {/* Premium Storefront Preview */}
                                        <div className="p-8 rounded-[2.5rem] bg-black/40 border-2 border-white/5 border-dashed relative group/preview h-full flex flex-col justify-center">
                                            <p className="absolute top-5 left-8 text-[10px] uppercase font-black text-white/50 tracking-[0.3em] flex items-center gap-3">
                                                <Layout size={12} className="text-purple-500" /> Interactive Preview
                                            </p>
                                            <div className="relative pt-6">
                                                <motion.div 
                                                    animate={{ opacity: settings.announcementBanner?.enabled ? 1 : 0.2, scale: settings.announcementBanner?.enabled ? 1 : 0.98 }}
                                                    className="w-full h-14 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl border border-white/10 overflow-hidden px-10 text-center"
                                                >
                                                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                                                    <p className="text-xs text-white font-black tracking-widest uppercase truncate relative z-10">
                                                        {settings.announcementBanner?.message || 'NO MESSAGE DEFINED'}
                                                    </p>
                                                    <div className="absolute right-4 animate-pulse opacity-50"><ArrowRight size={14} className="text-white" /></div>
                                                </motion.div>
                                                {!settings.announcementBanner?.enabled && (
                                                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[2px] rounded-2xl border border-white/5">
                                                        <span className="text-[10px] font-black text-gray-500 tracking-[.5em] uppercase">Banner Disabled</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </Section>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                    <Section title="Brand Verticals" icon={BadgeCheck} color="from-emerald-600 to-teal-800">
                                        <div className="space-y-6">
                                            <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
                                                {TRUST_BADGE_OPTIONS.map(badge => {
                                                    const isChecked = (settings.trustBadges || []).includes(badge.id);
                                                    const BIcon = badge.icon;
                                                    return (
                                                        <motion.div 
                                                            key={badge.id} 
                                                            onClick={() => toggleBadge(badge.id)}
                                                            whileHover={{ scale: 1.02 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            className={`relative p-5 rounded-3xl border transition-all duration-500 cursor-pointer overflow-hidden ${isChecked ? 'bg-white/10 border-white/20 ring-4 ring-purple-600/10' : 'bg-white/5 border-white/5 hover:bg-white/[0.08]'}`}
                                                        >
                                                            {isChecked && <div className="absolute top-0 right-0 p-3"><div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,1)]" /></div>}
                                                            <div className={`p-3 rounded-xl inline-flex mb-4 transition-all duration-500 ${isChecked ? 'bg-purple-600 text-white shadow-xl' : 'bg-white/5 text-gray-600'}`}>
                                                                <BIcon size={20} />
                                                            </div>
                                                            <p className={`text-xs font-black tracking-widest uppercase ${isChecked ? 'text-white' : 'text-gray-500'}`}>{badge.label}</p>
                                                            {isChecked && <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-purple-600/10 blur-xl rounded-full" />}
                                                        </motion.div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </Section>

                                    <Section title="Trust Signal" icon={ShieldCheck} color="from-blue-600 to-indigo-900">
                                        <div className="space-y-6">
                                            <textarea
                                                value={settings.whyChooseUs}
                                                onChange={e => set('whyChooseUs', e.target.value)}
                                                rows={5}
                                                className="w-full p-6 bg-white/5 border border-white/10 rounded-3xl text-sm font-black text-gray-200 focus:bg-white/10 focus:border-purple-600 focus:ring-8 focus:ring-purple-600/10 outline-none transition-all resize-none placeholder:text-gray-700 tracking-tight leading-relaxed"
                                                placeholder="Detail 3 major trust points..."
                                            />
                                            <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 flex items-start gap-3">
                                                <Info size={16} className="text-indigo-400 mt-0.5 shrink-0" />
                                                <p className="text-[10px] text-indigo-300 font-bold leading-normal uppercase tracking-widest">Displayed on checkout. Use dots (•) to separate bullet points for maximum impact.</p>
                                            </div>
                                        </div>
                                    </Section>
                                </div>
                            </div>
                        )}

                        {activeTab === 'operations' && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <Section title="Availability Control" icon={PauseCircle} color="from-rose-600 to-red-900">
                                    <div className="space-y-6">
                                        <ModernToggle
                                            on={settings.storePaused?.enabled}
                                            onToggle={() => setNested('storePaused', 'enabled', !settings.storePaused?.enabled)}
                                            label="Activate Maintenance Mode"
                                            desc="Hard-pause all incoming orders"
                                            icon={AlertTriangle}
                                        />
                                        {settings.storePaused?.enabled && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                                                <ModernInput
                                                    label="Maintenance Directive"
                                                    value={settings.storePaused?.message || ''}
                                                    onChange={v => setNested('storePaused', 'message', v)}
                                                    placeholder="Message to display to customers"
                                                    icon={Info}
                                                />
                                            </motion.div>
                                        )}
                                    </div>
                                </Section>

                                <Section title="Logistics & Rules" icon={Truck} color="from-amber-600 to-orange-800">
                                    <div className="space-y-8">
                                        {!isDigital && (
                                            <ModernInput
                                                label="Global Shipping Window"
                                                value={settings.estimatedDeliveryDays}
                                                onChange={v => set('estimatedDeliveryDays', v)}
                                                placeholder="e.g. 2–3 WORKING DAYS"
                                                icon={Clock}
                                            />
                                        )}
                                        <ModernInput
                                            type="number"
                                            label="Checkout Threshold"
                                            value={settings.minimumOrderValue}
                                            onChange={v => set('minimumOrderValue', v)}
                                            prefix="₹"
                                            icon={Target}
                                            hint="Customers cannot proceed below this order total."
                                        />
                                    </div>
                                </Section>
                            </div>
                        )}

                        {activeTab === 'payments' && (
                            <div className="grid grid-cols-1 gap-8">
                                <Section title="Financial Protocols" icon={CreditCard} color="from-blue-600 to-sky-900">
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        <ModernToggle
                                            on={settings.paymentModes?.allowOnline}
                                            onToggle={() => setNested('paymentModes', 'allowOnline', !settings.paymentModes?.allowOnline)}
                                            label="Gateway Sync"
                                            desc="Enable Card/UPI/Wallets"
                                            icon={Sparkles}
                                        />
                                        {!isDigital && (
                                            <>
                                                <ModernToggle
                                                    on={settings.paymentModes?.allowCOD}
                                                    onToggle={() => setNested('paymentModes', 'allowCOD', !settings.paymentModes?.allowCOD)}
                                                    label="Offline Liquidity"
                                                    desc="Enable Cash on Delivery"
                                                    icon={DollarSign}
                                                />
                                                <div className="md:col-span-1">
                                                    <div className="h-full p-6 rounded-[2rem] bg-white/5 border border-white/5 space-y-6">
                                                        <ModernToggle
                                                            on={settings.paymentModes?.allowAdvanceCOD}
                                                            onToggle={() => setNested('paymentModes', 'allowAdvanceCOD', !settings.paymentModes?.allowAdvanceCOD)}
                                                            label="Hybrid Payments"
                                                            desc="Advance + Remaining COD"
                                                        />
                                                        {settings.paymentModes?.allowAdvanceCOD && (
                                                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                                                <ModernInput
                                                                    type="number"
                                                                    label="Deposit Multiplier (%)"
                                                                    value={settings.advancePercentage}
                                                                    onChange={v => set('advancePercentage', v)}
                                                                    suffix="%"
                                                                />
                                                            </motion.div>
                                                        )}
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </Section>

                                <Section title="System Levies" icon={Percent} color="from-indigo-600 to-violet-900">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
                                        <ModernInput
                                            type="number"
                                            label="General Tax (GST)"
                                            value={settings.taxPercentage}
                                            onChange={v => set('taxPercentage', v)}
                                            suffix="%"
                                            hint="Global calculation applied at checkout."
                                        />
                                        {!isDigital && (
                                            <>
                                                <ModernInput
                                                    type="number"
                                                    label="Base Logistics Fee"
                                                    value={settings.shippingRules?.baseFee}
                                                    onChange={v => setNested('shippingRules', 'baseFee', v)}
                                                    prefix="₹"
                                                />
                                                <ModernInput
                                                    type="number"
                                                    label="Waive Threshold"
                                                    value={settings.shippingRules?.freeShippingThreshold}
                                                    onChange={v => setNested('shippingRules', 'freeShippingThreshold', v)}
                                                    prefix="₹"
                                                    hint="Zero shipping above this amount."
                                                />
                                            </>
                                        )}
                                    </div>
                                </Section>
                            </div>
                        )}

                        {activeTab === 'policies' && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {!isDigital ? (
                                    <>
                                        <Section title="Returns Vault" icon={Truck} color="from-violet-600 to-purple-900">
                                            <div className="space-y-6">
                                                <ModernToggle
                                                    on={settings.policies?.returns?.isAllowed}
                                                    onToggle={() => setPolicy('returns', 'isAllowed', !settings.policies?.returns?.isAllowed)}
                                                    label="Return Authorization"
                                                    desc="Enable product retrieval"
                                                />
                                                {settings.policies?.returns?.isAllowed && (
                                                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                                                        <ModernInput
                                                            type="number"
                                                            label="Validity Window"
                                                            value={settings.policies?.returns?.daysToReturn}
                                                            onChange={v => setPolicy('returns', 'daysToReturn', v)}
                                                            suffix="DAYS"
                                                        />
                                                        <textarea
                                                            value={settings.policies?.returns?.policyText}
                                                            onChange={e => setPolicy('returns', 'policyText', e.target.value)}
                                                            rows={4}
                                                            className="w-full p-6 bg-white/5 border border-white/10 rounded-3xl text-sm font-black text-gray-200 focus:bg-white/10 focus:border-purple-600 outline-none transition-all resize-none placeholder:text-gray-700"
                                                            placeholder="Legal parameters for returns..."
                                                        />
                                                    </motion.div>
                                                )}
                                            </div>
                                        </Section>

                                        <Section title="Refund Protocols" icon={ShieldCheck} color="from-fuchsia-600 to-rose-900">
                                            <div className="space-y-6">
                                                <ModernToggle
                                                    on={settings.policies?.refunds?.isAllowed}
                                                    onToggle={() => setPolicy('refunds', 'isAllowed', !settings.policies?.refunds?.isAllowed)}
                                                    label="Refund Liquidity"
                                                    desc="Enable fiscal reversal"
                                                />
                                                {settings.policies?.refunds?.isAllowed && (
                                                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                                        <textarea
                                                            value={settings.policies?.refunds?.policyText}
                                                            onChange={e => setPolicy('refunds', 'policyText', e.target.value)}
                                                            rows={10}
                                                            className="w-full p-6 bg-white/5 border border-white/10 rounded-3xl text-sm font-black text-gray-200 focus:bg-white/10 focus:border-purple-600 outline-none transition-all resize-none placeholder:text-gray-700"
                                                            placeholder="Standard refund procedures..."
                                                        />
                                                    </motion.div>
                                                )}
                                            </div>
                                        </Section>
                                    </>
                                ) : (
                                    <div className="col-span-2 py-20 bg-white/5 rounded-[3rem] border border-white/5 border-dashed flex flex-col items-center justify-center text-center gap-6">
                                        <div className="w-20 h-20 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                                            <ShieldCheck size={40} />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-white uppercase tracking-tighter">Digital Policy Isolation</h4>
                                            <p className="text-gray-500 text-sm font-bold mt-2 max-w-sm mx-auto">Digital products use synchronized global download policies. Individual return parameters are locked at the protocol level.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* ── Global Action Bar ── */}
            <footer className="pt-10 border-t border-white/5 flex flex-col lg:flex-row items-center justify-between gap-10">
                <div className="flex items-center gap-6">
                    <div className="relative group/help">
                        <div className="absolute inset-0 bg-blue-500 blur-xl opacity-0 group-hover/help:opacity-20 transition-opacity" />
                        <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-gray-500 border border-white/5 group-hover:border-white/20 transition-all cursor-help relative z-10">
                            <Info size={24} />
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-black text-white uppercase tracking-[0.2em] mb-1">Central Sync Cluster</p>
                        <p className="text-[10px] text-gray-500 font-bold max-w-[200px] leading-tight uppercase tracking-widest">Settings propagate to all storefront templates in real-time.</p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex flex-col items-end gap-1 px-4 border-r border-white/5">
                        <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none">Status</span>
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)] animate-pulse" />
                            <span className="text-[9px] font-black text-green-500 uppercase tracking-[0.3em]">Encrypted Connection</span>
                        </div>
                    </div>
                    
                    <motion.button
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSave}
                        disabled={saving}
                        className="relative group px-12 py-5 rounded-[2rem] overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 transition-transform group-hover:scale-110 duration-700" />
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
                        
                        <div className="relative z-10 flex items-center gap-3">
                            {saved ? (
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                                    <Trophy size={20} className="text-white animate-bounce" />
                                    <span className="text-white font-black uppercase text-sm tracking-widest">Configuration Synced</span>
                                </motion.div>
                            ) : saving ? (
                                <div className="flex items-center gap-3">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span className="text-white/80 font-black uppercase text-xs tracking-[0.2em]">Writing Data...</span>
                                </div>
                            ) : (
                                <>
                                    <Save size={20} className="text-white group-hover:rotate-12 transition-transform duration-500" />
                                    <span className="text-white font-black uppercase text-sm tracking-widest">Save Settings</span>
                                    <Zap size={16} className="text-white/50 group-hover:text-amber-400 group-hover:scale-125 transition-all duration-700" />
                                </>
                            )}
                        </div>
                        
                        {/* Hover Border Glow */}
                        <div className="absolute inset-px rounded-[2rem] border border-white/20 z-20 pointer-events-none group-hover:border-white/40 transition-colors" />
                    </motion.button>
                </div>
            </footer>
        </div>
    );
}

