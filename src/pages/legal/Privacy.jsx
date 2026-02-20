import React from 'react';
import LegalLayout from './LegalLayout';

const Privacy = () => {
    return (
        <LegalLayout title="Privacy Policy" lastUpdated="January 2026">
            <section>
                <p>Revonex (“we”, “our”, “us”) respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and protect your data when you use our services.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">1. Information We Collect</h2>
                <p>We may collect the following information:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Personal details (email address, username)</li>
                    <li>Account and login information</li>
                    <li>Payment and transaction details (processed via third-party gateways)</li>
                    <li>IP address, device information, browser type</li>
                    <li>Usage logs and activity data</li>
                    <li>Cookies and analytics data</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">2. How We Use Your Information</h2>
                <p>We use collected data to:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Provide and operate Revonex services</li>
                    <li>Process payments and transactions</li>
                    <li>Improve platform performance and security</li>
                    <li>Prevent fraud and abuse</li>
                    <li>Communicate service-related updates</li>
                    <li>Comply with legal obligations</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">3. Cookies & Analytics</h2>
                <p>We use cookies and analytics tools to enhance user experience, monitor performance, and analyze traffic. You may disable cookies via your browser settings, though some features may not function properly.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">4. Third-Party Services</h2>
                <p>Revonex uses trusted third-party providers for:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Hosting</li>
                    <li>Payment processing</li>
                    <li>Analytics</li>
                    <li>Notifications</li>
                </ul>
                <p className="mt-4 font-medium italic">We are not responsible for how third-party services handle your data. Their use is governed by their respective privacy policies.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">5. Data Retention</h2>
                <p>We retain personal data only as long as necessary to provide services or comply with legal requirements. Data may be deleted upon account deletion unless retention is required by law.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">6. Data Security</h2>
                <p>We implement industry-standard security measures to protect your information. However, no system is 100% secure, and we cannot guarantee absolute security.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">7. Your Rights</h2>
                <p>You have the right to:</p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>Access your personal data</li>
                    <li>Request correction or deletion</li>
                    <li>Withdraw consent where applicable</li>
                </ul>
                <p className="mt-4">Requests can be made via our support contact.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">8. Changes to This Policy</h2>
                <p>We may update this Privacy Policy from time to time. Continued use of the service indicates acceptance of the updated policy.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">9. Contact</h2>
                <p>For privacy-related concerns, contact us at:</p>
                <p className="mt-2 text-purple-400 font-medium">support@revonex.com</p>
            </section>
        </LegalLayout>
    );
};

export default Privacy;
