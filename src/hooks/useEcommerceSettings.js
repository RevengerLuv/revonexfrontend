import { useState, useEffect } from 'react';
import apiService from '../services/api';

/**
 * Hook to fetch and provide e-commerce configuration for a store.
 * @param {string} storeId - The store's unique identifier.
 * @returns {{ settings: object, loading: boolean, error: any }}
 */
export const useEcommerceSettings = (storeId) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!storeId) return;

    let isMounted = true;
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await apiService.get(`/api/stores/${storeId}`);
        if (isMounted) {
          if (response.data && response.data.ecommerceSettings) {
            setSettings(response.data.ecommerceSettings);
          } else {
            setSettings({});
          }
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Error fetching ecommerce settings:', err);
          setError(err);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, [storeId]);

  // Derive simplified flags for easier consumption
  const derivedSettings = {
    allowCancellations: settings?.policies?.cancellations?.isAllowed || false,
    cancellationWindowHours: settings?.policies?.cancellations?.windowHours || 0,
    allowReturns: settings?.policies?.returns?.isAllowed || false,
    returnWindowDays: settings?.policies?.returns?.daysToReturn || 0,
    offerRefunds: settings?.policies?.refunds?.isAllowed || false,
    raw: settings
  };

  return { settings: derivedSettings, loading, error };
};
