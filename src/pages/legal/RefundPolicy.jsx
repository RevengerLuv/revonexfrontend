import React from 'react';
import LegalLayout from './LegalLayout';

const RefundPolicy = () => {
    return (
        <LegalLayout title="Refund & Cancellation Policy" lastUpdated="January 2026">
            <section>
                <p>Thank you for choosing Revonex. Please read this policy carefully before making a purchase.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">1. General Policy</h2>
                <p>All purchases made on Revonex are generally non-refundable, except where required by applicable law or explicitly stated in this policy.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">2. Refund Eligibility</h2>
                <p font-medium text-white>A refund may be granted only if all conditions below are met:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li>The refund request is submitted within 12 hours of purchase</li>
                    <li>The issue is caused directly by our system or service</li>
                    <li>The service was not delivered or is clearly defective due to our fault</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">3. Non-Refundable Cases</h2>
                <p>Refunds will not be provided for:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>User error or misuse</li>
                    <li>Change of mind</li>
                    <li>Lack of understanding of the product</li>
                    <li>Incompatibility with third-party services</li>
                    <li>Delays or failures caused by third-party providers</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">4. Refund Processing</h2>
                <p>Approved refunds will be processed through the original payment method. Processing time depends on the payment provider.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">5. Final Decision</h2>
                <p className="italic">All refund decisions are final and made at Revonex’s sole discretion.</p>
            </section>
        </LegalLayout>
    );
};

export default RefundPolicy;
