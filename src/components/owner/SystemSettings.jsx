// [file name]: SystemControlPanel.jsx
import React, { useState, useEffect } from 'react';
import {
  Settings, Shield, Lock, Unlock, AlertTriangle, ToggleLeft, ToggleRight,
  Save, RefreshCw, Power, DollarSign, Users, Store, CreditCard,
  CheckCircle, XCircle, AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const SystemSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changes, setChanges] = useState({});
  const [confirmAction, setConfirmAction] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  useEffect(() => {
    fetchSettings();

    // Listen for real-time updates from parent dashboard
    const handleRealtimeUpdate = (e) => {
      if (e.detail) {
        setSettings(e.detail);
        toast.success('Settings updated remotely');
      }
    };

    window.addEventListener('owner_settings_updated', handleRealtimeUpdate);
    return () => window.removeEventListener('owner_settings_updated', handleRealtimeUpdate);
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/owner/system/settings');
      const data = response.data;

      if (data.success) {
        setSettings(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
      toast.error('Failed to load system settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    if (Object.keys(changes).length === 0) {
      toast.error('No changes to save');
      return;
    }

    setSaving(true);
    try {
      const response = await api.put('/api/owner/system/settings', changes);

      const data = response.data;

      if (data.success) {
        toast.success('Settings saved successfully');
        setSettings(prev => ({ ...prev, ...changes }));
        setChanges({});
      } else {
        toast.error(data.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Save settings error:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleFeature = async (featurePath, value) => {
    try {
      const response = await api.put(`/api/owner/system/features/${featurePath}`, {
        enabled: value
      });

      const data = response.data;

      if (data.success) {
        toast.success(`Feature ${value ? 'enabled' : 'disabled'}`);
        // Update local state
        const path = featurePath.split('.');
        let current = settings;
        for (let i = 0; i < path.length - 1; i++) {
          current = current[path[i]];
        }
        current[path[path.length - 1]] = value;
        setSettings({ ...settings });
      } else {
        toast.error(data.error || 'Failed to toggle feature');
      }
    } catch (error) {
      console.error('Toggle feature error:', error);
      toast.error('Failed to toggle feature');
    }
  };

  const toggleMaintenanceMode = async (enable) => {
    setConfirmAction({
      type: 'maintenance',
      enable,
      title: enable ? 'Enable Maintenance Mode' : 'Disable Maintenance Mode',
      message: enable
        ? 'This will put the platform in maintenance mode. Users will see a maintenance message and cannot perform actions.'
        : 'This will take the platform out of maintenance mode.',
      confirmText: enable ? 'Enable Maintenance' : 'Disable Maintenance',
      onConfirm: async () => {
        try {
          const response = await api.put('/api/owner/system/maintenance', {
            enabled: enable,
            message: 'Platform maintenance in progress'
          });

          const data = response.data;

          if (data.success) {
            toast.success(`Maintenance mode ${enable ? 'enabled' : 'disabled'}`);
            setSettings(prev => ({
              ...prev,
              system: {
                ...prev.system,
                maintenanceMode: {
                  ...prev.system.maintenanceMode,
                  enabled: enable
                }
              }
            }));
          } else {
            toast.error(data.error || 'Failed to toggle maintenance mode');
          }
        } catch (error) {
          console.error('Maintenance mode error:', error);
          toast.error('Failed to toggle maintenance mode');
        }
        setConfirmAction(null);
      }
    });
  };

  const emergencyShutdown = async () => {
    setConfirmAction({
      type: 'emergency',
      title: 'Emergency Platform Shutdown',
      message: 'This will immediately shut down the platform. All API calls will be blocked and users will see an emergency message. This action requires 2FA verification.',
      confirmText: 'Shut Down Platform',
      confirmColor: 'bg-red-600 hover:bg-red-700',
      requires2FA: true,
      onConfirm: async (totpCode) => {
        try {
          const response = await api.put('/api/owner/system/emergency', {
            enabled: true,
            reason: 'Emergency shutdown initiated by owner',
            totpCode
          });

          const data = response.data;

          if (data.success) {
            toast.success('Emergency shutdown initiated');
            setSettings(prev => ({
              ...prev,
              system: {
                ...prev.system,
                emergencyShutdown: {
                  enabled: true,
                  reason: 'Emergency shutdown initiated by owner',
                  initiatedAt: new Date().toISOString()
                }
              }
            }));
          } else if (data.requires2FA) {
            toast.error('2FA verification required');
          } else {
            toast.error(data.error || 'Failed to initiate shutdown');
          }
        } catch (error) {
          console.error('Emergency shutdown error:', error);
          toast.error('Failed to initiate shutdown');
        }
        setConfirmAction(null);
      }
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-center mt-4 text-gray-600">Loading system settings...</p>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="text-center">
          <Settings className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Failed to load system settings</p>
          <button
            onClick={fetchSettings}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">System Control Panel</h2>
              <p className="text-sm text-gray-500">
                Platform-wide settings and controls
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={fetchSettings}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {Object.keys(changes).length > 0 && (
              <button
                onClick={saveSettings}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            )}
          </div>
        </div>

        {/* System Status */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg border ${settings.system?.maintenanceMode?.enabled
            ? 'bg-yellow-50 border-yellow-200'
            : 'bg-green-50 border-green-200'
            }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Maintenance Mode</p>
                <p className="text-2xl font-bold">
                  {settings.system?.maintenanceMode?.enabled ? 'ON' : 'OFF'}
                </p>
              </div>
              <button
                onClick={() => toggleMaintenanceMode(!settings.system?.maintenanceMode?.enabled)}
                className={`p-2 rounded-lg ${settings.system?.maintenanceMode?.enabled
                  ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                  : 'bg-green-100 text-green-700 hover:bg-green-200'
                  }`}
              >
                {settings.system?.maintenanceMode?.enabled ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className={`p-4 rounded-lg border ${settings.system?.emergencyShutdown?.enabled
            ? 'bg-red-50 border-red-200'
            : 'bg-green-50 border-green-200'
            }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Emergency Status</p>
                <p className="text-2xl font-bold">
                  {settings.system?.emergencyShutdown?.enabled ? 'SHUTDOWN' : 'NORMAL'}
                </p>
              </div>
              {!settings.system?.emergencyShutdown?.enabled && (
                <button
                  onClick={emergencyShutdown}
                  className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  <Power className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Payout Handling Charge</p>
                <p className="text-2xl font-bold">{settings.financial?.platformFeePercentage}%</p>
              </div>
              <DollarSign className="w-6 h-6 text-blue-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="p-6">
        <div className="space-y-8">
          {/* Features Section */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <ToggleRight className="w-5 h-5 mr-2" />
              Platform Features
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FeatureToggle
                label="User Registration"
                enabled={settings.features?.registration?.enabled}
                onToggle={(value) => toggleFeature('features.registration.enabled', value)}
                description="Allow new users to register"
              />

              <FeatureToggle
                label="Store Creation"
                enabled={settings.features?.storeCreation?.enabled}
                onToggle={(value) => toggleFeature('features.storeCreation.enabled', value)}
                description="Allow users to create new stores"
              />

              <FeatureToggle
                label="Payments"
                enabled={settings.features?.payments?.enabled}
                onToggle={(value) => toggleFeature('features.payments.enabled', value)}
                description="Enable payment processing"
              />

              <FeatureToggle
                label="Withdrawals"
                enabled={settings.features?.withdrawals?.enabled}
                onToggle={(value) => toggleFeature('features.withdrawals.enabled', value)}
                description="Allow store owners to withdraw earnings"
              />
            </div>
          </div>

          {/* Financial Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Financial Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SettingInput
                label="Payout Handling Charge %"
                type="number"
                value={changes['financial.platformFeePercentage'] !== undefined ? changes['financial.platformFeePercentage'] : settings.financial?.platformFeePercentage}
                onChange={(value) => {
                  setChanges({ ...changes, 'financial.platformFeePercentage': value });
                }}
                min={0}
                max={50}
                step={0.5}
              />

              <SettingInput
                label="Commission %"
                type="number"
                value={changes['financial.commissionPercentage'] !== undefined ? changes['financial.commissionPercentage'] : settings.financial?.commissionPercentage}
                onChange={(value) => {
                  setChanges({ ...changes, 'financial.commissionPercentage': value });
                }}
                min={0}
                max={50}
                step={0.5}
              />

              <SettingInput
                label="Minimum Order Value"
                type="number"
                value={changes['financial.minimumOrderValue'] !== undefined ? changes['financial.minimumOrderValue'] : settings.financial?.minimumOrderValue}
                onChange={(value) => {
                  setChanges({ ...changes, 'financial.minimumOrderValue': value });
                }}
                min={0}
                step={0.01}
                prefix="$"
              />
            </div>
          </div>

          {/* Security Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Security Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FeatureToggle
                label="Require 2FA for Owners"
                enabled={settings.security?.require2FAForOwners}
                onToggle={(value) => toggleFeature('security.require2FAForOwners', value)}
                description="Force 2FA for all owner accounts"
              />

              <FeatureToggle
                label="Suspicious Activity Alerts"
                enabled={settings.security?.suspiciousActivityAlerts}
                onToggle={(value) => toggleFeature('security.suspiciousActivityAlerts', value)}
                description="Send alerts for suspicious activities"
              />

              <SettingInput
                label="Session Timeout (minutes)"
                type="number"
                value={changes['security.sessionTimeoutMinutes'] !== undefined ? changes['security.sessionTimeoutMinutes'] : settings.security?.sessionTimeoutMinutes}
                onChange={(value) => {
                  setChanges({ ...changes, 'security.sessionTimeoutMinutes': value });
                }}
                min={5}
                max={1440}
              />

              <SettingInput
                label="Max Login Attempts"
                type="number"
                value={changes['security.maxLoginAttempts'] !== undefined ? changes['security.maxLoginAttempts'] : settings.security?.maxLoginAttempts}
                onChange={(value) => {
                  setChanges({ ...changes, 'security.maxLoginAttempts': value });
                }}
                min={1}
                max={20}
              />
            </div>
          </div>

          {/* Monitoring Settings */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              Monitoring & Alerts
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <SettingInput
                label="High Revenue Change Alert %"
                type="number"
                value={changes['monitoring.alertThresholds.highRevenueChange'] !== undefined ? changes['monitoring.alertThresholds.highRevenueChange'] : settings.monitoring?.alertThresholds?.highRevenueChange}
                onChange={(value) => {
                  setChanges({ ...changes, 'monitoring.alertThresholds.highRevenueChange': value });
                }}
                min={0}
                max={100}
                step={1}
              />

              <SettingInput
                label="Failed Payment Alert %"
                type="number"
                value={changes['monitoring.alertThresholds.failedPaymentRate'] !== undefined ? changes['monitoring.alertThresholds.failedPaymentRate'] : settings.monitoring?.alertThresholds?.failedPaymentRate}
                onChange={(value) => {
                  setChanges({ ...changes, 'monitoring.alertThresholds.failedPaymentRate': value });
                }}
                min={0}
                max={100}
                step={1}
              />

              <SettingInput
                label="Suspicious Login Alert %"
                type="number"
                value={changes['monitoring.alertThresholds.suspiciousLoginRate'] !== undefined ? changes['monitoring.alertThresholds.suspiciousLoginRate'] : settings.monitoring?.alertThresholds?.suspiciousLoginRate}
                onChange={(value) => {
                  setChanges({ ...changes, 'monitoring.alertThresholds.suspiciousLoginRate': value });
                }}
                min={0}
                max={100}
                step={1}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className={`w-6 h-6 mr-3 ${confirmAction.type === 'emergency' ? 'text-red-500' : 'text-yellow-500'
                  }`} />
                <h3 className="text-lg font-bold">{confirmAction.title}</h3>
              </div>

              <p className="text-gray-600 mb-6">{confirmAction.message}</p>

              {confirmAction.requires2FA && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter 2FA Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="000000"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    onChange={(e) => setTotpCode(e.target.value)}
                  />
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setConfirmAction(null)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => confirmAction.onConfirm(totpCode)}
                  className={`px-4 py-2 text-white rounded-lg ${confirmAction.confirmColor || 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >
                  {confirmAction.confirmText}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Sub-components
const FeatureToggle = ({ label, enabled, onToggle, description }) => {
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <button
        onClick={() => onToggle(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full ${enabled ? 'bg-green-500' : 'bg-gray-300'
          }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${enabled ? 'translate-x-6' : 'translate-x-1'
            }`}
        />
      </button>
    </div>
  );
};

const SettingInput = ({ label, type, value, onChange, ...props }) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="relative">
        {props.prefix && (
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            {props.prefix}
          </span>
        )}
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${props.prefix ? 'pl-8' : ''
            }`}
          {...props}
        />
      </div>
    </div>
  );
};

export default SystemSettings;