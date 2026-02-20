import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Palette, Image, DollarSign, Upload, Settings,
    Sparkles, CheckCircle, ChevronRight, RotateCw,
    Type, Gradient, Layout, Zap, Globe, Award,
    Eye, Lock, CreditCard
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import VIPCard3DScene from './VIPCard3DScene';
import apiService from '../../services/api';

const CreateVIPCardModal = ({ onClose, onCardCreated }) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [createdCard, setCreatedCard] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const fileInputRef = useRef(null);

    // Subscription limits state
    const [cardLimits, setCardLimits] = useState({
        subscription: 'free',
        currentCount: 0,
        maxCards: 0,
        canCreate: false,
        remaining: 0,
        loading: true
    });

    const [formData, setFormData] = useState({
        cardType: 'vip-card',
        appearance: {
            cardColor: '',
            gradientStart: '#4f46e5',
            gradientEnd: '#ec4899',
            gradientAngle: 135,
            brandName: 'ELITE MEMBER',
            cardHolderName: '',
            logoUrl: '',
            logoScale: 0.4,
            logoPosition: [1.2, 0.6, 0.07],
            edgeGlowColor: '#ffffff',
            glowIntensity: 0.3,
            metalness: 0.85,
            roughness: 0.15
        },
        metadata: {
            storeName: '',
            contactEmail: '',
            contactPhone: '',
            websiteLink: '',
            notes: ''
        },
        initialAmount: 1000,
        currency: 'INR'
    });
    const [showFullPreview, setShowFullPreview] = useState(false);

    // Fetch card limits on mount
    useEffect(() => {
        const fetchLimits = async () => {
            try {
                const response = await apiService.get('/api/vip-cards/limits');
                if (response.data.success) {
                    setCardLimits({
                        ...response.data.data,
                        loading: false
                    });
                }
            } catch (error) {
                console.error('Error fetching card limits:', error);
                setCardLimits(prev => ({ ...prev, loading: false }));
            }
        };
        fetchLimits();
    }, []);

    // Check if inputs should be disabled (Free plan users)
    const isInputDisabled = !cardLimits.canCreate || cardLimits.subscription === 'free';

    useEffect(() => {
        // Debounce updates to prevent performance issues
        const handler = setTimeout(() => {
            // The 3D scene re-renders automatically when formData changes
        }, 300);

        return () => clearTimeout(handler);
    }, [formData]);
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleLogoUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Validate file type
        if (!file.type.match('image.*')) {
            toast.error('Please upload an image file');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5MB');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const logoUrl = e.target.result;
            setLogoPreview(logoUrl);
            handleChange('appearance.logoUrl', logoUrl);
            toast.success('Logo uploaded successfully!');
        };
        reader.readAsDataURL(file);
    };

    const handleChange = (field, value) => {
        if (field.includes('.')) {
            const [parent, child] = field.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [field]: value }));
        }
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);

            if (!formData.appearance.cardHolderName) {
                toast.error('Card holder name is required');
                setLoading(false);
                return;
            }

            if (formData.initialAmount < 100) {
                toast.error('Minimum initial amount is ₹100');
                setLoading(false);
                return;
            }

            if (formData.initialAmount > 10000) {
                toast.error('Maximum initial balance is ₹10,000');
                setLoading(false);
                return;
            }

            // Real API call
            const response = await apiService.post('/api/vip-cards/create', formData);

            if (response.data.success) {
                setCreatedCard(response.data.data);
                setStep(3);
                toast.success('VIP Card Created Successfully!');
            } else {
                toast.error(response.data.message || 'Failed to create VIP card');
            }

        } catch (error) {
            console.error('Error creating VIP card:', error);
            toast.error(error.response?.data?.message || 'Failed to create VIP card');
        } finally {
            setLoading(false);
        }
    };

    const ColorPresets = [
        { name: 'Royal Purple', start: '#4f46e5', end: '#ec4899' },
        { name: 'Ocean Deep', start: '#0ea5e9', end: '#0d9488' },
        { name: 'Blood Moon', start: '#dc2626', end: '#f97316' },
        { name: 'Emerald', start: '#10b981', end: '#3b82f6' },
        { name: 'Midnight', start: '#1e1b4b', end: '#3730a3' },
        { name: 'Sunset', start: '#f59e0b', end: '#ef4444' }
    ];

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                {/* Cinematic Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/90 backdrop-blur-xl"
                >
                    {/* Animated background particles */}
                    <div className="absolute inset-0 overflow-hidden">
                        {[...Array(20)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="absolute w-[1px] h-[1px] bg-white/20 rounded-full"
                                initial={{
                                    x: Math.random() * 100 + 'vw',
                                    y: Math.random() * 100 + 'vh',
                                }}
                                animate={{
                                    x: Math.random() * 100 + 'vw',
                                    y: Math.random() * 100 + 'vh',
                                }}
                                transition={{
                                    duration: Math.random() * 10 + 10,
                                    repeat: Infinity,
                                    ease: "linear"
                                }}
                            />
                        ))}
                    </div>
                </motion.div>

                {/* Modal Container */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="relative w-full max-w-[1600px] h-[90vh] bg-gradient-to-br from-gray-900/90 via-gray-900/70 to-black/90 border border-gray-800/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row z-10 backdrop-blur-md"
                >
                    {/* LEFT SIDE: CINEMATIC 3D PREVIEW (70%) */}
                    <div className="relative w-full lg:w-[70%] h-[45vh] lg:h-full overflow-hidden bg-black/20">
                        {/* Scene Title Overlay */}
                        <div className="absolute top-6 left-6 lg:top-8 lg:left-8 z-30">
                            <motion.h2
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                className="text-2xl lg:text-4xl font-black text-white tracking-tighter"
                            >
                                DESIGN YOUR <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">LEGEND</span>
                            </motion.h2>
                            <motion.p
                                initial={{ x: -20, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className="text-gray-400 text-xs lg:text-sm mt-1 lg:mt-2 flex items-center gap-2"
                            >
                                <Sparkles className="w-3 h-3 lg:w-4 lg:h-4 text-purple-400" />
                                Real-time 3D Preview • Drag to rotate
                            </motion.p>
                        </div>

                        {/* 3D Card Scene */}
                        <div className="absolute inset-0">
                            <VIPCard3DScene
                                cardData={createdCard || formData}
                                logoUrl={logoPreview || formData.appearance.logoUrl}
                            />
                        </div>

                        {/* Ambient Glow Effects */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] lg:w-[800px] h-[300px] lg:h-[800px] bg-purple-600/10 rounded-full blur-[60px] lg:blur-[120px] pointer-events-none" />
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />
                    </div>

                    {/* RIGHT SIDE: CONTROL PANEL (30%) */}
                    <div className="w-full lg:w-[30%] h-full bg-gradient-to-b from-gray-900/80 to-black/80 backdrop-blur-md border-l border-gray-800/50 flex flex-col">
                        {/* Panel Header */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-800/50">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1">
                                    {[1, 2, 3].map((i) => (
                                        <div
                                            key={i}
                                            className={`w-2 h-2 rounded-full transition-all ${step >= i ? 'bg-purple-500' : 'bg-gray-700'}`}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-gray-400">
                                    Step {step} of 3
                                </span>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 hover:bg-gray-800/50 rounded-xl transition-all text-gray-400 hover:text-white"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Scrollable Controls */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                            {step === 3 && createdCard ? (
                                <div className="space-y-8 pt-6">
                                    <div className="text-center">
                                        <motion.div
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            className="w-20 h-20 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-green-500/30 shadow-lg shadow-green-500/10"
                                        >
                                            <CheckCircle className="w-10 h-10 text-green-500" />
                                        </motion.div>

                                        <h3 className="text-3xl font-black text-white tracking-tight">LEGEND FORGED</h3>
                                        <p className="text-gray-400 mt-2">Your masterpiece is ready for use.</p>
                                    </div>

                                    {/* Success Details Card */}
                                    <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6 backdrop-blur-xl relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-purple-500/20 transition-colors" />

                                        <div className="space-y-4 relative z-10">
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <CreditCard className="w-4 h-4" />
                                                    <span className="text-sm font-medium">Card Number</span>
                                                </div>
                                                <span className="text-white font-mono font-bold tracking-widest text-lg">
                                                    {createdCard.cardNumber}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <Lock className="w-4 h-4" />
                                                    <span className="text-sm font-medium">Security (CVV)</span>
                                                </div>
                                                <span className="text-purple-400 font-mono text-xl font-bold">
                                                    {createdCard.cvv}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center pt-4 border-t border-white/5">
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <DollarSign className="w-4 h-4 text-green-400" />
                                                    <span className="text-sm font-medium">Initial Balance</span>
                                                </div>
                                                <span className="text-2xl font-black text-green-400">
                                                    ₹{createdCard.initialAmount?.toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <button
                                            onClick={() => { onCardCreated(createdCard); onClose(); }}
                                            className="w-full py-4 bg-gradient-to-r from-white to-gray-200 text-black font-bold rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                                        >
                                            Complete Setup
                                        </button>
                                        <button
                                            onClick={() => navigator.clipboard.writeText(createdCard.cardNumber)}
                                            className="w-full py-3 bg-gray-800/50 border border-gray-700/50 rounded-2xl text-white hover:bg-gray-800 transition-colors"
                                        >
                                            Copy Card Details
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Upgrade Banner for Free Users */}
                                    {isInputDisabled && (
                                        <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl p-4 mb-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                                    <Lock className="w-5 h-5 text-amber-400" />
                                                </div>
                                                <div>
                                                    <h4 className="text-amber-400 font-bold">Upgrade Required</h4>
                                                    <p className="text-sm text-gray-400">
                                                        {cardLimits.subscription === 'free'
                                                            ? 'VIP Cards require Pro or Enterprise subscription'
                                                            : `You've reached your limit of ${cardLimits.maxCards} cards`
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Card Limit Info for Pro/Enterprise */}
                                    {!isInputDisabled && cardLimits.maxCards > 0 && (
                                        <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 mb-6">
                                            <p className="text-sm text-purple-300">
                                                <span className="font-bold">{cardLimits.remaining}</span> of <span className="font-bold">{cardLimits.maxCards}</span> cards remaining ({cardLimits.subscription} plan)
                                            </p>
                                        </div>
                                    )}

                                    {/* SECTION 1: IDENTITY */}
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                                                <Type className="w-4 h-4 text-purple-400" />
                                            </div>
                                            <h4 className="text-lg font-semibold text-white">Identity</h4>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-sm font-medium text-gray-300 block mb-2">
                                                    Card Holder Name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.appearance.cardHolderName}
                                                    onChange={(e) => !isInputDisabled && handleChange('appearance.cardHolderName', e.target.value.toUpperCase())}
                                                    placeholder="JOHN DOE"
                                                    disabled={isInputDisabled}
                                                    className={`w-full bg-gray-800/50 border border-gray-700/50 rounded-xl px-4 py-3.5 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all font-mono uppercase text-lg ${isInputDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                />
                                            </div>

                                            <div>
                                                <label className="text-sm font-medium text-gray-300 block mb-2">
                                                    Brand Title
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formData.appearance.brandName}
                                                    onChange={(e) => !isInputDisabled && handleChange('appearance.brandName', e.target.value)}
                                                    placeholder="ELITE MEMBER"
                                                    disabled={isInputDisabled}
                                                    className={`w-full bg-gray-800/50 border border-gray-700/50 rounded-xl px-4 py-3.5 text-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition-all ${isInputDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* SECTION 2: VISUAL DESIGN */}
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-pink-500/20 rounded-lg flex items-center justify-center">
                                                <Palette className="w-4 h-4 text-pink-400" />
                                            </div>
                                            <h4 className="text-lg font-semibold text-white">Visual Design</h4>
                                        </div>

                                        {/* Color Presets */}
                                        <div>
                                            <label className="text-sm font-medium text-gray-300 block mb-3">
                                                Color Presets
                                            </label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {ColorPresets.map((preset, idx) => (
                                                    <button
                                                        key={idx}
                                                        onClick={() => {
                                                            handleChange('appearance.gradientStart', preset.start);
                                                            handleChange('appearance.gradientEnd', preset.end);
                                                        }}
                                                        className="relative h-12 rounded-xl overflow-hidden group"
                                                        style={{
                                                            background: `linear-gradient(135deg, ${preset.start}, ${preset.end})`
                                                        }}
                                                    >
                                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                                                        <span className="absolute bottom-1 left-1 right-1 text-[10px] text-white/80 text-center font-medium truncate px-1">
                                                            {preset.name}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Custom Gradient */}
                                        <div className="space-y-3">
                                            <label className="text-sm font-medium text-gray-300">
                                                Custom Gradient
                                            </label>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div>
                                                    <div className="text-xs text-gray-400 mb-1">Start Color</div>
                                                    <div className="relative h-10 w-full rounded-lg overflow-hidden ring-1 ring-gray-700">
                                                        <input
                                                            type="color"
                                                            value={formData.appearance.gradientStart}
                                                            onChange={(e) => handleChange('appearance.gradientStart', e.target.value)}
                                                            className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] p-0 border-0 cursor-pointer"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="text-xs text-gray-400 mb-1">End Color</div>
                                                    <div className="relative h-10 w-full rounded-lg overflow-hidden ring-1 ring-gray-700">
                                                        <input
                                                            type="color"
                                                            value={formData.appearance.gradientEnd}
                                                            onChange={(e) => handleChange('appearance.gradientEnd', e.target.value)}
                                                            className="absolute -top-[50%] -left-[50%] w-[200%] h-[200%] p-0 border-0 cursor-pointer"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Material Properties */}
                                        <div className="space-y-3">
                                            <label className="text-sm font-medium text-gray-300">
                                                Material Properties
                                            </label>
                                            <div className="space-y-4">
                                                <div>
                                                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                                                        <span>Metalness</span>
                                                        <span>{Math.round(formData.appearance.metalness * 100)}%</span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="1"
                                                        step="0.05"
                                                        value={formData.appearance.metalness}
                                                        onChange={(e) => handleChange('appearance.metalness', parseFloat(e.target.value))}
                                                        className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-500"
                                                    />
                                                </div>
                                                <div>
                                                    <div className="flex justify-between text-xs text-gray-400 mb-1">
                                                        <span>Roughness</span>
                                                        <span>{Math.round(formData.appearance.roughness * 100)}%</span>
                                                    </div>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="1"
                                                        step="0.05"
                                                        value={formData.appearance.roughness}
                                                        onChange={(e) => handleChange('appearance.roughness', parseFloat(e.target.value))}
                                                        className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-pink-500"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* SECTION 3: LOGO & BRANDING */}
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center">
                                                <Image className="w-4 h-4 text-blue-400" />
                                            </div>
                                            <h4 className="text-lg font-semibold text-white">Logo & Branding</h4>
                                        </div>

                                        <div className="space-y-4">
                                            {/* Logo Upload */}
                                            <div>
                                                <label className="text-sm font-medium text-gray-300 block mb-2">
                                                    Upload Logo
                                                </label>
                                                <div
                                                    onClick={() => fileInputRef.current?.click()}
                                                    className="border-2 border-dashed border-gray-700/50 rounded-2xl p-8 text-center cursor-pointer hover:border-purple-500/50 hover:bg-gray-800/30 transition-all group"
                                                >
                                                    <input
                                                        ref={fileInputRef}
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleLogoUpload}
                                                        className="hidden"
                                                    />
                                                    <Upload className="w-10 h-10 text-gray-500 mx-auto mb-3 group-hover:text-purple-400" />
                                                    <p className="text-gray-400 group-hover:text-gray-300">
                                                        Drag & drop or click to upload
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        PNG, SVG recommended • Max 5MB
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Logo Preview */}
                                            {(logoPreview || formData.appearance.logoUrl) && (
                                                <div className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-4">
                                                    <div className="text-sm text-gray-300 mb-2">Logo Preview</div>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-12 h-12 bg-gray-900/50 rounded-xl flex items-center justify-center border border-gray-700">
                                                                <img
                                                                    src={logoPreview || formData.appearance.logoUrl}
                                                                    alt="Logo preview"
                                                                    className="w-8 h-8 object-contain"
                                                                />
                                                            </div>
                                                            <div>
                                                                <div className="text-sm text-white">Logo Loaded</div>
                                                                <div className="text-xs text-gray-400">Ready for 3D rendering</div>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => {
                                                                setLogoPreview(null);
                                                                handleChange('appearance.logoUrl', '');
                                                            }}
                                                            className="px-3 py-1.5 text-sm bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-colors"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Logo Size Control */}
                                            <div>
                                                <div className="flex justify-between text-sm text-gray-300 mb-2">
                                                    <span>Logo Size</span>
                                                    <span>{Math.round(formData.appearance.logoScale * 100)}%</span>
                                                </div>
                                                <input
                                                    type="range"
                                                    min="0.1"
                                                    max="0.8"
                                                    step="0.05"
                                                    value={formData.appearance.logoScale}
                                                    onChange={(e) => handleChange('appearance.logoScale', parseFloat(e.target.value))}
                                                    className="w-full h-2 bg-gray-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* SECTION 4: VALUE */}
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                                                <DollarSign className="w-4 h-4 text-green-400" />
                                            </div>
                                            <h4 className="text-lg font-semibold text-white">Value</h4>
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium text-gray-300 block mb-2">
                                                Initial Balance
                                            </label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-400">₹</span>
                                                <input
                                                    type="number"
                                                    value={formData.initialAmount}
                                                    onChange={(e) => !isInputDisabled && handleChange('initialAmount', parseFloat(e.target.value) || 0)}
                                                    min="100"
                                                    max="10000"
                                                    step="100"
                                                    disabled={isInputDisabled}
                                                    className={`w-full bg-gray-800/50 border border-gray-700/50 rounded-xl pl-12 pr-4 py-4 text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/30 font-mono font-bold text-2xl ${isInputDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                />
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                                    <div className="text-sm text-gray-400">INR</div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 mt-3">
                                                {[500, 1000, 5000, 10000].map((amount) => (
                                                    <button
                                                        key={amount}
                                                        onClick={() => !isInputDisabled && handleChange('initialAmount', amount)}
                                                        disabled={isInputDisabled}
                                                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${formData.initialAmount === amount
                                                            ? 'bg-purple-600 text-white'
                                                            : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800'
                                                            } ${isInputDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                    >
                                                        ₹{amount.toLocaleString()}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Action Footer */}
                        {step !== 3 && (
                            <div className="p-6 border-t border-gray-800/50 bg-gradient-to-t from-black/50 to-transparent">
                                <button
                                    onClick={handleSubmit}
                                    disabled={loading || !formData.appearance.cardHolderName || isInputDisabled}
                                    className="relative w-full py-5 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 rounded-2xl text-white font-bold text-lg hover:shadow-2xl hover:shadow-purple-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed overflow-hidden group"
                                >
                                    {/* Animated background */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    <div className="absolute -inset-[100%] bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] opacity-0 group-hover:opacity-100 group-hover:animate-shimmer" />

                                    <span className="relative flex items-center justify-center gap-3">
                                        {loading ? (
                                            <>
                                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Crafting Your Legend...
                                            </>
                                        ) : (
                                            <>
                                                <Zap className="w-5 h-5" />
                                                Forge VIP Card
                                                <ChevronRight className="w-5 h-5" />
                                            </>
                                        )}
                                    </span>
                                </button>

                                <button
                                    onClick={() => setShowFullPreview(true)}
                                    className="w-full mt-3 py-3 bg-white/5 border border-white/10 rounded-2xl text-white font-semibold hover:bg-white/10 transition-all flex items-center justify-center gap-2 group"
                                >
                                    <Eye className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
                                    Preview Your Card
                                </button>

                                <div className="text-center mt-4">
                                    <p className="text-xs text-gray-500">
                                        By creating this card, you agree to our terms
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1">
                                        This is a cinematic preview. Actual card details will be generated.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Full-Screen Preview Overlay */}
                <AnimatePresence>
                    {showFullPreview && (
                        <div className="fixed inset-0 z-[120] flex items-center justify-center p-8">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setShowFullPreview(false)}
                                className="absolute inset-0 bg-black/95 backdrop-blur-2xl"
                            />

                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                className="relative w-full max-w-4xl aspect-video z-10"
                            >
                                <div className="absolute -top-16 left-0 right-0 flex justify-between items-center text-white">
                                    <h3 className="text-2xl font-black italic tracking-tighter">CINEMATIC PREVIEW</h3>
                                    <button
                                        onClick={() => setShowFullPreview(false)}
                                        className="p-3 bg-white/10 rounded-full hover:bg-white/20 transition-all"
                                    >
                                        <X className="w-6 h-6" />
                                    </button>
                                </div>

                                <VIPCard3DScene
                                    cardData={createdCard || formData}
                                    logoUrl={logoPreview || formData.appearance.logoUrl}
                                />

                                <div className="absolute -bottom-16 left-0 right-0 text-center text-gray-500 text-sm">
                                    Dragging is enabled • Rotate to see material properties
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </AnimatePresence>
    );
};

export default CreateVIPCardModal;