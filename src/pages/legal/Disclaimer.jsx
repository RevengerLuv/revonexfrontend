import React from 'react';
import LegalLayout from './LegalLayout';

const Disclaimer = () => {
    return (
        <LegalLayout title="Disclaimer & About Revonex" lastUpdated="January 2026">
            <section>
                <p>Revonex provides its services on an “as is” and “as available” basis.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">1. No Guarantees</h2>
                <p font-medium text-white>We make no guarantees regarding:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li>Availability or uptime</li>
                    <li>Accuracy or reliability</li>
                    <li>Earnings, profits, or outcomes</li>
                </ul>
                <p className="mt-4 italic">Use of the service is at your own risk.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">2. Third-Party Dependency</h2>
                <p>Revonex may rely on third-party platforms, APIs, or providers. We are not responsible for failures, delays, or losses caused by third-party services.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">3. Limitation of Liability</h2>
                <p>To the maximum extent permitted by law, Revonex shall not be liable for any direct or indirect damages resulting from the use or inability to use the service.</p>
            </section>

            <hr className="border-gray-800 my-12" />

            <section>
                <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                    <span className="text-purple-500">ℹ️</span> About Revonex
                </h2>
                <p>Revonex is a digital platform offering modern web-based tools, automation solutions, and digital services designed to help users build, manage, and scale their online operations efficiently.</p>

                <div className="grid grid-cols-2 gap-6 mt-8">
                    <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                        <h4 className="text-purple-400 font-bold mb-2">Automation</h4>
                        <p className="text-sm">Streamlined workflows for your digital business.</p>
                    </div>
                    <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                        <h4 className="text-pink-400 font-bold mb-2">Security</h4>
                        <p className="text-sm">Protecting your data and transactions.</p>
                    </div>
                    <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                        <h4 className="text-blue-400 font-bold mb-2">Scalability</h4>
                        <p className="text-sm">Grow your empire without limits.</p>
                    </div>
                    <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                        <h4 className="text-green-400 font-bold mb-2">User-friendly</h4>
                        <p className="text-sm">Simple solutions for complex problems.</p>
                    </div>
                </div>

                <p className="mt-8 font-medium text-white italic text-center">
                    Our goal is to deliver reliable, innovative services while maintaining transparency and trust.
                </p>
            </section>
        </LegalLayout>
    );
};

export default Disclaimer;
