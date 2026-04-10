import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Facebook, Instagram, LayoutList, Target, CreditCard, CheckCircle,
    AlertCircle, ChevronRight, ChevronLeft, Loader
} from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

// Steps
import PlatformSelector from './PlatformSelector';
import AdAccountSelector from './AdAccountSelector';
import CampaignForm from './CampaignForm';
import PricingSummary from './PricingSummary';
import TermsAgreement from './TermsAgreement';

const AdsManager = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [stores, setStores] = useState([]);

    // Form State
    const [formData, setFormData] = useState({
        platform: 'both', // facebook, instagram, both
        adAccountMode: '', // user, revonex
        userAdAccountId: '',
        storeId: '',
        productId: '',
        campaignGoal: 'traffic',
        targeting: {
            countries: [],
            ageMin: 18,
            ageMax: 65,
            gender: 'all',
            interests: ''
        },
        budget: {
            dailyBudget: 500,
            durationDays: 7,
            currency: 'INR'
        },
        creative: {
            headline: '',
            primaryText: '',
            description: '',
            mediaUrl: ''
        },
        policyAgreement: false
    });

    // Fetch User's Stores on Mount
    useEffect(() => {
        const fetchStores = async () => {
            try {
                const res = await api.get('/api/stores/my-stores');
                // Backend returns { success: true, data: { stores: [...] } }
                // Backend returns { success: true, data: { stores: [...] } }
                const rawStores = res.data.data?.stores || res.data.stores || [];
                const storeData = Array.isArray(rawStores) ? rawStores : [];

                // Deduplicate by _id
                const uniqueStores = Array.from(new Map(storeData.map(store => [store._id, store])).values());

                setStores(uniqueStores);
            } catch (err) {
                console.error("Failed to fetch stores", err);
                toast.error("Could not load your stores.");
                setStores([]);
            }
        };
        fetchStores();
    }, []);

    const nextStep = () => setStep(prev => prev + 1);
    const prevStep = () => setStep(prev => prev - 1);

    const calculateTotal = () => {
        const { dailyBudget, durationDays } = formData.budget;
        const adSpend = dailyBudget * durationDays;

        // Revonex Managed Mode logic
        if (formData.adAccountMode === 'revonex') {
            const managementFeePercent = 0.15; // 15% Management Fee (Configurable in real app)
            const managementFee = Math.round(adSpend * managementFeePercent);
            return {
                adSpend,
                managementFee,
                serviceFee: 0,
                total: adSpend + managementFee
            };
        }
        // User Ad Account Mode logic
        else {
            // Flat service fee or percentage
            const serviceFee = 999; // Flat fee for setup
            return {
                adSpend: 0, // User pays directly to Meta
                managementFee: 0,
                serviceFee,
                total: serviceFee
            };
        }
    };

    const pricing = calculateTotal();

    const handleSubmit = async () => {
        if (!formData.policyAgreement) {
            toast.error("You must agree to the policy.");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                ...formData,
                pricing: {
                    adSpend: pricing.adSpend,
                    managementFee: pricing.managementFee,
                    serviceFee: pricing.serviceFee,
                    totalPaid: pricing.total
                }
            };

            await api.post('/api/ads', payload);
            toast.success("Ad request submitted successfully!");
            // Reset or redirect
            setStep(1);
            // Ideally redirect to a "My Ads" list
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.error || "Failed to submit ad request.");
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return <PlatformSelector formData={formData} setFormData={setFormData} nextStep={nextStep} />;
            case 2:
                return <AdAccountSelector formData={formData} setFormData={setFormData} nextStep={nextStep} prevStep={prevStep} />;
            case 3:
                return <CampaignForm formData={formData} setFormData={setFormData} stores={stores} nextStep={nextStep} prevStep={prevStep} />;
            case 4:
                return <PricingSummary formData={formData} pricing={pricing} nextStep={nextStep} prevStep={prevStep} />;
            case 5:
                return <TermsAgreement formData={formData} setFormData={setFormData} submit={handleSubmit} prevStep={prevStep} loading={loading} />;
            default:
                return <PlatformSelector formData={formData} setFormData={setFormData} nextStep={nextStep} />;
        }
    };

    const steps = [
        { number: 1, label: 'Platform', icon: Facebook },
        { number: 2, label: 'Account', icon: Target },
        { number: 3, label: 'Campaign', icon: LayoutList },
        { number: 4, label: 'Pricing', icon: CreditCard },
        { number: 5, label: 'Review', icon: CheckCircle }
    ];

    return (
        <div className="max-w-5xl mx-auto px-4 relative">
            {/* Coming Soon Overlay */}
            <div className="absolute inset-0 z-50 flex items-center justify-center backdrop-blur-[2px] bg-white/30 rounded-2xl">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gray-900/90 text-white p-10 rounded-3xl shadow-2xl border border-gray-700 text-center max-w-md mx-auto"
                >
                    <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl">
                        <Rocket className="w-10 h-10 text-white animate-pulse" />
                    </div>
                    <h2 className="text-3xl font-black mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                        Coming Soon
                    </h2>
                    <p className="text-gray-300 text-lg leading-relaxed">
                        This plugin is currently under development. We're working hard to bring you a powerful advertising experience.
                    </p>
                    <div className="mt-8 flex items-center justify-center gap-2 text-sm text-gray-400 font-medium">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        Beta version launching soon
                    </div>
                </motion.div>
            </div>

            {/* Existing Content (partially obscured) */}
            <div className="opacity-20 pointer-events-none select-none filter blur-[1px]">
                {/* Enhanced Progress Bar */}
                <div className="mb-8 bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between">
                        {steps.map((stepItem, idx) => {
                            const Icon = stepItem.icon;
                            const isActive = step === stepItem.number;
                            const isCompleted = step > stepItem.number;

                            return (
                                <React.Fragment key={stepItem.number}>
                                    <div className="flex flex-col items-center">
                                        <div className={`
                                            w-12 h-12 rounded-full flex items-center justify-center mb-2 transition-all
                                            ${isActive ? 'bg-blue-600 shadow-lg' : ''}
                                            ${isCompleted ? 'bg-green-500' : ''}
                                            ${!isActive && !isCompleted ? 'bg-gray-200' : ''}
                                        `}>
                                            <Icon className={`
                                                w-6 h-6
                                                ${isActive || isCompleted ? 'text-white' : 'text-gray-400'}
                                            `} />
                                        </div>
                                        <span className={`
                                            text-xs font-semibold
                                            ${isActive ? 'text-blue-600' : ''}
                                            ${isCompleted ? 'text-green-600' : ''}
                                            ${!isActive && !isCompleted ? 'text-gray-400' : ''}
                                        `}>
                                            {stepItem.label}
                                        </span>
                                    </div>
                                    {idx < steps.length - 1 && (
                                        <div className={`
                                            flex-1 h-1 mx-2 rounded-full transition-all
                                            ${step > stepItem.number ? 'bg-green-500' : 'bg-gray-200'}
                                        `} />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden min-h-[500px]">
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={step}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                            className="p-6 md:p-8"
                        >
                            {renderStep()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default AdsManager;
