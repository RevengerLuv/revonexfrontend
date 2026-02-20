import React from 'react';
import { User, Building2, Check } from 'lucide-react';

const AdAccountSelector = ({ formData, setFormData, nextStep, prevStep }) => {
    const modes = [
        {
            id: 'user',
            name: 'Use My Own Ad Account',
            icon: User,
            badge: 'Best for Experienced Users',
            badgeColor: 'bg-blue-100 text-blue-700',
            features: [
                'You pay Meta directly',
                'Lower risk for Revonex',
                'Full control over your account',
                'Keep all your ad data',
                'Flat service fee of ₹999'
            ],
            note: 'You must grant Revonex partner access to your Meta Business Account'
        },
        {
            id: 'revonex',
            name: 'Revonex Managed Ads',
            icon: Building2,
            badge: 'Best for Beginners',
            badgeColor: 'bg-green-100 text-green-700',
            features: [
                'Fully done for you',
                'We handle everything',
                'No Meta account needed',
                'Expert campaign management',
                '15% management fee on ad spend'
            ],
            note: 'We run ads through our agency accounts'
        }
    ];

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Account Mode</h2>
                <p className="text-gray-600">How do you want to manage your ads?</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {modes.map((mode) => {
                    const isSelected = formData.adAccountMode === mode.id;
                    const Icon = mode.icon;

                    return (
                        <div
                            key={mode.id}
                            onClick={() => setFormData({ ...formData, adAccountMode: mode.id })}
                            className={`
                                cursor-pointer p-6 rounded-2xl border-2 transition-all duration-200
                                ${isSelected
                                    ? 'border-blue-500 bg-blue-50 shadow-lg'
                                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                                }
                            `}
                        >
                            {/* Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`p-3 rounded-lg ${isSelected ? 'bg-blue-600' : 'bg-gray-100'}`}>
                                        <Icon className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-gray-600'}`} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{mode.name}</h3>
                                        <span className={`inline-block mt-1 px-2 py-1 rounded-full text-xs font-semibold ${mode.badgeColor}`}>
                                            {mode.badge}
                                        </span>
                                    </div>
                                </div>
                                {isSelected && (
                                    <div className="bg-blue-600 rounded-full p-1">
                                        <Check className="w-4 h-4 text-white" />
                                    </div>
                                )}
                            </div>

                            {/* Features */}
                            <ul className="space-y-3 mb-4">
                                {mode.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                        <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            {/* Note */}
                            <div className={`p-3 rounded-lg text-xs ${isSelected ? 'bg-white' : 'bg-gray-50'}`}>
                                <p className="text-gray-600">
                                    <span className="font-semibold">Note: </span>
                                    {mode.note}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* User Ad Account ID Input */}
            {formData.adAccountMode === 'user' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Meta Ad Account ID (Optional)
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. act_123456789"
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formData.userAdAccountId}
                        onChange={(e) => setFormData({ ...formData, userAdAccountId: e.target.value })}
                    />
                    <p className="mt-2 text-xs text-gray-600">
                        You can provide this later. Make sure to grant Revonex partner access to your Business Manager.
                    </p>
                </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between pt-4">
                <button
                    onClick={prevStep}
                    className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition font-semibold"
                >
                    ← Back
                </button>
                <button
                    onClick={nextStep}
                    disabled={!formData.adAccountMode}
                    className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                    Continue
                </button>
            </div>
        </div>
    );
};

export default AdAccountSelector;
