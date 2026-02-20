import React from 'react';
import { Target, DollarSign, Image as ImageIcon, Store, Package } from 'lucide-react';

const CampaignForm = ({ formData, setFormData, stores = [], nextStep, prevStep }) => {

    const handleTargetingChange = (key, value) => {
        setFormData({
            ...formData,
            targeting: {
                ...formData.targeting,
                [key]: value
            }
        });
    };

    const handleBudgetChange = (key, value) => {
        setFormData({
            ...formData,
            budget: {
                ...formData.budget,
                [key]: value
            }
        });
    };

    const handleCreativeChange = (key, value) => {
        setFormData({
            ...formData,
            creative: {
                ...formData.creative,
                [key]: value
            }
        });
    };

    const goals = [
        { id: 'traffic', label: 'Traffic', description: 'Drive visitors to your store' },
        { id: 'conversions', label: 'Conversions', description: 'Get more sales and sign-ups' },
        { id: 'sales', label: 'Sales', description: 'Maximize revenue' }
    ];

    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Campaign Details</h2>
                <p className="text-gray-600">Configure your campaign settings</p>
            </div>

            {/* Store & Product Selection */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <Store className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Store & Product</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Store *
                        </label>
                        <select
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.storeId}
                            onChange={(e) => setFormData({ ...formData, storeId: e.target.value })}
                        >
                            <option value="">-- Choose Store --</option>
                            {stores.map(store => (
                                <option key={store._id} value={store._id}>{store.storeName}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Product <span className="text-gray-500">(Optional)</span>
                        </label>
                        <input
                            type="text"
                            placeholder="Enter Product ID or Name"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.productId}
                            onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                        />
                    </div>
                </div>
            </div>

            {/* Campaign Goal */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Campaign Goal</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">Choose what you want this campaign to achieve</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {goals.map(goal => (
                        <div
                            key={goal.id}
                            onClick={() => setFormData({ ...formData, campaignGoal: goal.id })}
                            className={`
                                cursor-pointer p-4 rounded-lg border-2 transition-all
                                ${formData.campaignGoal === goal.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300'
                                }
                            `}
                        >
                            <div className="font-semibold text-gray-900">{goal.label}</div>
                            <div className="text-xs text-gray-600 mt-1">{goal.description}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Audience Targeting */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Audience Targeting</h3>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Countries</label>
                            <input
                                type="text"
                                placeholder="e.g. US, IN, UK"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Age Range</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    min="18"
                                    className="w-20 border border-gray-300 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={formData.targeting.ageMin}
                                    onChange={(e) => handleTargetingChange('ageMin', e.target.value)}
                                />
                                <span className="text-gray-500">to</span>
                                <input
                                    type="number"
                                    max="65"
                                    className="w-20 border border-gray-300 rounded-lg px-2 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={formData.targeting.ageMax}
                                    onChange={(e) => handleTargetingChange('ageMax', e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                            <select
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.targeting.gender}
                                onChange={(e) => handleTargetingChange('gender', e.target.value)}
                            >
                                <option value="all">All</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
                        <textarea
                            placeholder="e.g. Fashion, Technology, Gaming"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 h-20 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.targeting.interests}
                            onChange={(e) => handleTargetingChange('interests', e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Budget & Duration */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Budget & Duration</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Daily Budget (INR)</label>
                        <input
                            type="number"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.budget.dailyBudget}
                            onChange={(e) => handleBudgetChange('dailyBudget', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Duration (Days)</label>
                        <input
                            type="number"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.budget.durationDays}
                            onChange={(e) => handleBudgetChange('durationDays', e.target.value)}
                        />
                    </div>
                </div>

                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm font-semibold text-gray-700">Total Ad Spend</div>
                    <div className="text-2xl font-bold text-blue-600">
                        ₹{(formData.budget.dailyBudget * formData.budget.durationDays).toLocaleString()}
                    </div>
                </div>
            </div>

            {/* Ad Creative */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <ImageIcon className="w-5 h-5 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Ad Creative</h3>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Media URL <span className="text-gray-500">(Optional)</span></label>
                        <input
                            type="text"
                            placeholder="https://example.com/image.jpg"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.creative.mediaUrl}
                            onChange={(e) => handleCreativeChange('mediaUrl', e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Headline</label>
                            <input
                                type="text"
                                placeholder="Best Product Ever"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.creative.headline}
                                onChange={(e) => handleCreativeChange('headline', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                            <input
                                type="text"
                                placeholder="Shop Now"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.creative.description}
                                onChange={(e) => handleCreativeChange('description', e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Primary Text</label>
                        <textarea
                            placeholder="Ad copy goes here..."
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={formData.creative.primaryText}
                            onChange={(e) => handleCreativeChange('primaryText', e.target.value)}
                        />
                    </div>
                </div>
            </div>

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
                    disabled={!formData.storeId}
                    className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                    Continue to Pricing
                </button>
            </div>
        </div>
    );
};

export default CampaignForm;
