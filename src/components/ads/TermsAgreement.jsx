import React from 'react';
import { FileText, Check, Loader } from 'lucide-react';

const TermsAgreement = ({ formData, setFormData, submit, prevStep, loading }) => {
    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Final Step</h2>

            <div className="bg-white border rounded-xl p-6 mb-8 shadow-sm">
                <h3 className="font-bold flex items-center gap-2 mb-4">
                    <FileText className="w-5 h-5 text-gray-600" /> Policy Agreement
                </h3>

                <div className="prose text-sm text-gray-600 mb-6 bg-gray-50 p-4 rounded-lg h-40 overflow-y-auto">
                    <p>By submitting this ad request, you agree to the following:</p>
                    <ul className="list-disc pl-5 space-y-2 mt-2">
                        <li>Your product and ad creative must comply with Meta's Advertising Policies.</li>
                        <li>Revonex is not responsible for ads rejected by Meta due to policy violations.</li>
                        <li>We do not guarantee sales, leads, or specific results. Performance depends on many factors.</li>
                        <li>Refunds are not available once the ad budget has been spent.</li>
                        <li>You authorize us to use the creative assets provided for this campaign.</li>
                    </ul>
                </div>

                <div className="flex items-start gap-3">
                    <div className="pt-0.5">
                        <input
                            type="checkbox"
                            id="policy"
                            className="w-5 h-5 text-blue-600 rounded"
                            checked={formData.policyAgreement}
                            onChange={(e) => setFormData({ ...formData, policyAgreement: e.target.checked })}
                        />
                    </div>
                    <label htmlFor="policy" className="text-sm font-medium text-gray-800 cursor-pointer select-none">
                        I confirm my product follows Meta Advertising Policies and I understand that Revonex does not guarantee specific sales results.
                    </label>
                </div>
            </div>

            <div className="flex justify-between">
                <button
                    onClick={prevStep}
                    disabled={loading}
                    className="px-6 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                >
                    Back
                </button>
                <button
                    onClick={submit}
                    disabled={!formData.policyAgreement || loading}
                    className="px-8 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader className="w-4 h-4 animate-spin" /> Submitting...
                        </>
                    ) : (
                        <>
                            <Check className="w-4 h-4" /> Submit & Pay
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default TermsAgreement;
