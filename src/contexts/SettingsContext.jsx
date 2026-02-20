import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState({
        maintenance: { enabled: false, mode: 'none' },
        features: {},
        financial: { platformFeePercentage: 5 }
    });
    const [loading, setLoading] = useState(true);

    const fetchSettings = async () => {
        try {
            const response = await api.get('/api/system/config');
            if (response.data.success) {
                setSettings(response.data.config);
            }
        } catch (error) {
            console.error('Failed to fetch system config:', error);
            // Keep defaults or last known good state
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSettings();
        // Poll every 30 seconds to keep public users relatively in sync
        // Real-time updates for owners are handled via WebSocket in OwnerDashboard
        const interval = setInterval(fetchSettings, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <SettingsContext.Provider value={{ settings, loading, refreshSettings: fetchSettings }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
