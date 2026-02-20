import React from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';

const PricingSummary = ({ formData, pricing, nextStep, prevStep }) => {
    return (
        <div className="space-y-6">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Pricing Summary</h2>
                <p className="text-gray-600">Review your campaign costs</p>
            </div>

            <div className="max-w-2xl mx-auto">
                {/* Pricing Card */}
                <div className="bg-white rounded-2xl border-2 border-gray-200 p-8 shadow-lg">
                    <div className="flex items-center gap-2 mb-6">
                        <DollarSign className="w-6 h-6 text-blue-600" />
                        <h3 className="text-xl font-semibold text-gray-900">Cost Breakdown</h3>
                    </div>

                    {/* Breakdown */}
                    <div className="space-y-4 mb-6">
                        {formData.adAccountMode === 'revonex' ? (
                            <>
                                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                    <span className="text-gray-700">Ad Spend</span>
                                    <span className="text-lg font-semibold text-gray-900">₹{pricing.adSpend.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                    <span className="text-gray-700">Management Fee (15%)</span>
                                    <span className="text-lg font-semibold text-gray-900">₹{pricing.managementFee.toLocaleString()}</span>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                    <span className="text-gray-700">Ad Spend</span>
                                    <span className="text-lg font-semibold text-gray-700">You pay Meta directly</span>
                                </div>
                                <div className="flex justify-between items-center py-3 border-b border-gray-100">
                                    <span className="text-gray-700">Service Fee</span>
                                    <span className="text-lg font-semibold text-gray-900">₹{pricing.serviceFee.toLocaleString()}</span>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Total */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-100">
                        <div className="flex justify-between items-center">
                            <div>
                                <div className="text-sm text-gray-600 mb-1">Total Payable to Revonex</div>
                                <div className="text-4xl font-bold text-blue-600">₹{pricing.total.toLocaleString()}</div>
                            </div>
                            <div className="bg-white rounded-full p-4">
                                <TrendingUp className="w-8 h-8 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    {/* Info Box */}
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                        <p className="text-sm text-gray-700">
                            {formData.adAccountMode === 'revonex'
                                ? '✓ This includes full campaign management and optimization by our team.'
                                : '✓ You will pay Meta directly for ad costs. This fee covers campaign setup and monitoring.'
                            }
                        </p>
                    </div>
                </div>

                {/* Campaign Summary */}
                <div className="mt-6 bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-3">Campaign Summary</h4>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Platform:</span>
                            <span className="font-medium text-gray-900 capitalize">{formData.platform}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Daily Budget:</span>
                            <span className="font-medium text-gray-900">₹{formData.budget.dailyBudget.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Duration:</span>
                            <span className="font-medium text-gray-900">{formData.budget.durationDays} days</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Account Mode:</span>
                            <span className="font-medium text-gray-900">
                                {formData.adAccountMode === 'revonex' ? 'Revonex Managed' : 'My Own Account'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between mt-8">
                    <button
                        onClick={prevStep}
                        className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition font-semibold"
                    >
                        ← Back
                    </button>
                    <button
                        onClick={nextStep}
                        className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition shadow-md"
                    >
                        Continue to Review
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PricingSummary;
