import React from 'react';
import LegalLayout from './LegalLayout';

const Terms = () => {
    return (
        <LegalLayout title="Terms of Service" lastUpdated="January 2026">
            <section>
                <p>By accessing, registering for, or using Revonex (“Service”, “Platform”, “we”, “us”, “our”), you agree to be bound by these Terms of Service (“Terms”). If you do not agree to these Terms, you must not use the Service.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">1. Eligibility & Age Requirement</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>You must be at least 13 years old to use Revonex.</li>
                    <li>If you are under 18 years of age, you may use the Service only with the consent and supervision of a parent or legal guardian.</li>
                    <li>Providing false or misleading age information may result in immediate suspension or termination of your account.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">2. Services</h2>
                <p>Revonex provides digital services including, but not limited to:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Web-based tools, automation systems, and digital solutions</li>
                    <li>Free and paid digital features and subscriptions</li>
                </ul>
                <p className="mt-4">We reserve the right to modify, update, suspend, or discontinue any part of the Service at any time, with or without notice.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">3. User Responsibilities</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>You are solely responsible for all activity conducted through your account.</li>
                    <li>You agree to use Revonex only for lawful purposes and in compliance with these Terms.</li>
                    <li>Sharing, reselling, abusing, exploiting, or misusing the Service is strictly prohibited.</li>
                    <li>You are responsible for maintaining the confidentiality of your login credentials.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">4. Payments & Refund Policy</h2>
                <p>All purchases made on Revonex are generally non-refundable, except where required by applicable law or explicitly stated in this policy.</p>
                <p className="mt-2 font-medium text-white">Refunds may be issued only if all of the following conditions are met:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>The refund request is submitted within 12 hours of purchase, and</li>
                    <li>The issue is directly caused by our system or service, and</li>
                    <li>The service was not delivered or is clearly defective due to our fault.</li>
                </ul>
                <p className="mt-4 font-medium text-white">No refunds will be provided for:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>User error or misuse</li>
                    <li>Change of mind</li>
                    <li>Lack of understanding of the product or service</li>
                    <li>Issues caused by third-party services or providers</li>
                </ul>
                <p className="mt-4 italic">All refund decisions are final.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">5. Prohibited Activities</h2>
                <p>You agree not to:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Use the Service for illegal, fraudulent, or unauthorized purposes</li>
                    <li>Attempt to hack, exploit, reverse engineer, or interfere with the Service</li>
                    <li>Bypass security measures or access restricted systems</li>
                    <li>Distribute malware, spam, or harmful content</li>
                </ul>
                <p className="mt-4">Violation of this section will result in immediate account termination without refund and may lead to legal action.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">6. Intellectual Property</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>All content, software, systems, branding, designs, and code associated with Revonex are the exclusive intellectual property of Revonex.</li>
                    <li>Unauthorized copying, modification, resale, redistribution, or commercial use is strictly prohibited.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">7. Third-Party Services</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Revonex may rely on or integrate third-party services, including hosting providers, payment processors, and APIs.</li>
                    <li>We are not responsible for outages, disruptions, failures, or losses caused by third-party services beyond our control.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">8. Account Suspension & Termination</h2>
                <p>We reserve the right to suspend or terminate any account at our sole discretion, with or without notice, if:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>These Terms are violated</li>
                    <li>Fraud, abuse, or misuse is detected</li>
                    <li>Required by law or regulatory authorities</li>
                </ul>
                <p className="mt-4">Termination may result in loss of access to services and data.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">9. Account Deletion</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Users may request account deletion by contacting our support team.</li>
                    <li>Upon verification, the account and associated data will be permanently deleted unless retention is required by law.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">10. Limitation of Liability</h2>
                <ul className="list-disc pl-6 space-y-2">
                    <li>To the maximum extent permitted by applicable law, Revonex shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from the use of or inability to use the Service.</li>
                    <li>All services are provided “as is” and “as available”, without warranties of any kind.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">11. Changes to These Terms</h2>
                <p>We reserve the right to update or modify these Terms at any time. Continued use of the Service after changes are posted constitutes acceptance of the revised Terms.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">12. Governing Law</h2>
                <p>These Terms shall be governed by and interpreted in accordance with the laws of India, without regard to conflict of law principles.</p>
            </section>
        </LegalLayout>
    );
};

export default Terms;
