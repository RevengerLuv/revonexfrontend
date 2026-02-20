import React from 'react';
import LegalLayout from './LegalLayout';

const AccountDeletion = () => {
    return (
        <LegalLayout title="Account Deletion Policy" lastUpdated="January 2026">
            <section>
                <p>Revonex respects your right to control your data.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">1. How to Request Account Deletion</h2>
                <p>Users may request account deletion by contacting our support team with their registered email address.</p>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">2. Data Deletion</h2>
                <p font-medium text-white>Upon verification:</p>
                <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li>Your account will be permanently deleted</li>
                    <li>Associated personal data will be removed from active systems</li>
                    <li>Some data may be retained if required by law or for fraud prevention.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-2xl font-semibold text-white mb-4">3. Processing Time</h2>
                <p>Account deletion requests are typically processed within a reasonable timeframe.</p>
            </section>
        </LegalLayout>
    );
};

export default AccountDeletion;
