import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Settings, Truck, Clock, ShieldCheck, DollarSign,
    Package, Save, CheckCircle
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
    }
};

function ToggleSwitch({ on, onToggle, label, desc }) {
    return (
        <div onClick={onToggle} className={`flex items-center justify-between p-4 rounded-xl border-2 cursor-pointer transition-all ${on ? 'border-green-400 bg-green-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
            <div>
                <p className="font-bold text-gray-900 text-sm">{label}</p>
                {desc && <p className="text-xs text-gray-500 font-medium mt-0.5">{desc}</p>}
            </div>
            <div className={`w-12 h-6 rounded-full relative transition-colors ${on ? 'bg-green-500' : 'bg-gray-300'}`}>
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${on ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </div>
        </div>
    );
}

function NumberInput({ label, value, onChange, prefix, suffix, min = 0, hint }) {
    return (
        <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">{label}</label>
            <div className="relative flex items-center">
                {prefix && <span className="absolute left-3 text-gray-400 text-sm font-bold">{prefix}</span>}
                <input type="number" value={value} onChange={e => onChange(Number(e.target.value))} min={min}
                    className={`w-full py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${prefix ? 'pl-8' : 'pl-4'} ${suffix ? 'pr-10' : 'pr-4'}`} />
                {suffix && <span className="absolute right-3 text-gray-400 text-sm font-bold">{suffix}</span>}
            </div>
            {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
        </div>
    );
}

export default function EcommerceSettings({ storeId }) {
    const [settings, setSettings] = useState(DEFAULTS);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        if (!storeId) return;
        apiService.get(`/api/stores/${storeId}/ecommerce-settings`).then(r => {
            if (r.data?.success && r.data.data) {
                // Merge carefully to preserve deep default objects like policies
                const fetchedSettings = r.data.data;
                const mergedPolicies = {
                    returns: { ...DEFAULTS.policies.returns, ...(fetchedSettings.policies?.returns || {}) },
                    refunds: { ...DEFAULTS.policies.refunds, ...(fetchedSettings.policies?.refunds || {}) },
                    cancellations: { ...DEFAULTS.policies.cancellations, ...(fetchedSettings.policies?.cancellations || {}) }
                };
                setSettings({
                    ...DEFAULTS,
                    ...fetchedSettings,
                    policies: mergedPolicies
                });
            }
        }).catch(() => { }).finally(() => setLoading(false));
    }, [storeId]);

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

    const handleSave = async () => {
        setSaving(true);
        try {
            await apiService.put(`/api/stores/${storeId}/ecommerce-settings`, settings);
            toast.success('Settings saved successfully!');
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch {
            toast.error('Failed to save settings. Please try again.');
        } finally { setSaving(false); }
    };

    if (loading) return (
        <div className="py-16 flex justify-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
    );

    return (
        <div className="max-w-2xl mx-auto space-y-6 py-2">
            {/* ── Delivery Settings ── */}
            <Section icon={<Clock size={16} className="text-amber-600" />} bg="bg-amber-50" title="Delivery Settings">
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Estimated Delivery Time</label>
                        <input value={settings.estimatedDeliveryDays} onChange={e => set('estimatedDeliveryDays', e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            placeholder="e.g. 3–5 Business Days" />
                        <p className="text-xs text-gray-400 mt-1">Displayed to customers in the cart</p>
                    </div>
                    <ToggleSwitch
                        on={settings.autoConfirmOrders}
                        onToggle={() => set('autoConfirmOrders', !settings.autoConfirmOrders)}
                        label="Auto-Confirm Orders"
                        desc="Automatically mark new orders as 'Confirmed' when placed"
                    />
                </div>
            </Section>

            {/* ── Payment Methods ── */}
            <Section icon={<ShieldCheck size={16} className="text-green-600" />} bg="bg-green-50" title="Payment Methods">
                <div className="space-y-3">
                    <ToggleSwitch
                        on={settings.paymentModes?.allowOnline}
                        onToggle={() => setNested('paymentModes', 'allowOnline', !settings.paymentModes?.allowOnline)}
                        label="Full Online Payment"
                        desc="Allow customers to pay the full amount online (UPI, Card, Netbanking)"
                    />
                    <ToggleSwitch
                        on={settings.paymentModes?.allowCOD}
                        onToggle={() => setNested('paymentModes', 'allowCOD', !settings.paymentModes?.allowCOD)}
                        label="Cash on Delivery (COD)"
                        desc="Customer pays in cash when the order is delivered"
                    />
                    <ToggleSwitch
                        on={settings.paymentModes?.allowAdvanceCOD}
                        onToggle={() => setNested('paymentModes', 'allowAdvanceCOD', !settings.paymentModes?.allowAdvanceCOD)}
                        label="Advance + COD"
                        desc={`Customer pays ${settings.advancePercentage}% advance online, rest on delivery`}
                    />
                    {settings.paymentModes?.allowAdvanceCOD && (
                        <div className="ml-4 pt-2">
                            <NumberInput
                                label="Advance Percentage"
                                value={settings.advancePercentage}
                                onChange={v => set('advancePercentage', v)}
                                suffix="%"
                                min={1}
                                hint="Minimum % the customer pays upfront (default: 17%)"
                            />
                        </div>
                    )}
                </div>
            </Section>

            {/* ── Pricing & Fees ── */}
            <Section icon={<DollarSign size={16} className="text-blue-600" />} bg="bg-blue-50" title="Pricing & Fees">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <NumberInput
                        label="Tax Rate (GST %)"
                        value={settings.taxPercentage}
                        onChange={v => set('taxPercentage', v)}
                        suffix="%"
                        min={0}
                        hint="Applied to all products"
                    />
                    <NumberInput
                        label="Base Shipping Fee"
                        value={settings.shippingRules?.baseFee}
                        onChange={v => setNested('shippingRules', 'baseFee', v)}
                        prefix="₹"
                        min={0}
                        hint="Charged per order for physical delivery"
                    />
                    <div className="sm:col-span-2">
                        <NumberInput
                            label="Free Shipping Threshold"
                            value={settings.shippingRules?.freeShippingThreshold}
                            onChange={v => setNested('shippingRules', 'freeShippingThreshold', v)}
                            prefix="₹"
                            min={0}
                            hint="Orders above this value get free shipping (set 0 to disable)"
                        />
                    </div>
                </div>
            </Section>

            {/* ── Why Choose Us ── */}
            <Section icon={<ShieldCheck size={16} className="text-purple-600" />} bg="bg-purple-50" title="Why Choose Us">
                <textarea value={settings.whyChooseUs} onChange={e => set('whyChooseUs', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                    placeholder="e.g. 100% Authentic Products • Secure Payments • Easy 7-day Returns" />
                <p className="text-xs text-gray-400 mt-2">Shown in the cart page as a trust signal to customers</p>
            </Section>

            {/* ── Store Policies ── */}
            <Section icon={<ShieldCheck size={16} className="text-indigo-600" />} bg="bg-indigo-50" title="Store Policies">
                <div className="space-y-6">
                    {/* Returns */}
                    <div className="space-y-3">
                        <ToggleSwitch
                            on={settings.policies?.returns?.isAllowed}
                            onToggle={() => setPolicy('returns', 'isAllowed', !settings.policies?.returns?.isAllowed)}
                            label="Allow Returns"
                            desc="Let customers return items after delivery"
                        />
                        {settings.policies?.returns?.isAllowed && (
                            <div className="ml-4 p-4 border-l-2 border-indigo-200 space-y-4">
                                <NumberInput
                                    label="Return Window (Days)"
                                    value={settings.policies?.returns?.daysToReturn}
                                    onChange={v => setPolicy('returns', 'daysToReturn', v)}
                                    suffix="Days"
                                    min={1}
                                />
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Return Policy Rules</label>
                                    <textarea value={settings.policies?.returns?.policyText} onChange={e => setPolicy('returns', 'policyText', e.target.value)}
                                        rows={2} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="e.g. Items must be unused and in original packaging." />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Refunds */}
                    <div className="space-y-3 pt-4 border-t border-gray-100">
                        <ToggleSwitch
                            on={settings.policies?.refunds?.isAllowed}
                            onToggle={() => setPolicy('refunds', 'isAllowed', !settings.policies?.refunds?.isAllowed)}
                            label="Offer Refunds"
                            desc="Refund money for returned or faulty items"
                        />
                        {settings.policies?.refunds?.isAllowed && (
                            <div className="ml-4 p-4 border-l-2 border-indigo-200">
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Refund Conditions</label>
                                <textarea value={settings.policies?.refunds?.policyText} onChange={e => setPolicy('refunds', 'policyText', e.target.value)}
                                    rows={2} className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g. Refunds processed within 5-7 working days to original payment method." />
                            </div>
                        )}
                    </div>

                    {/* Cancellations */}
                    <div className="space-y-3 pt-4 border-t border-gray-100">
                        <ToggleSwitch
                            on={settings.policies?.cancellations?.isAllowed}
                            onToggle={() => setPolicy('cancellations', 'isAllowed', !settings.policies?.cancellations?.isAllowed)}
                            label="Allow Order Cancellations"
                            desc="Let customers cancel before the order is shipped"
                        />
                        {settings.policies?.cancellations?.isAllowed && (
                            <div className="ml-4 p-4 border-l-2 border-indigo-200">
                                <NumberInput
                                    label="Cancellation Window (Hours)"
                                    value={settings.policies?.cancellations?.windowHours}
                                    onChange={v => setPolicy('cancellations', 'windowHours', v)}
                                    suffix="Hours"
                                    min={0}
                                    hint="Set to 0 to allow cancellation anytime before processing"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </Section>

            {/* ── Save Button ── */}
            <div className="flex justify-end">
                <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-white font-black text-sm shadow-lg disabled:opacity-60 transition-all bg-gray-900 hover:bg-black">
                    {saved ? <><CheckCircle size={16} /> Saved!</> : saving ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</> : <><Save size={16} /> Save Settings</>}
                </motion.button>
            </div>
        </div>
    );
}

function Section({ icon, bg, title, children }) {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-3 mb-5">
                <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>{icon}</div>
                <h3 className="text-base font-black text-gray-900">{title}</h3>
            </div>
            {children}
        </div>
    );
}
