import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, Gamepad2, Loader2, Save, Send, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';

const DISCORD_WEBHOOK_PREFIX = 'https://discord.com/api/webhooks/';

const DEFAULT_EVENTS = {
  order_created: true,
  payment_received: true,
  new_customer: false,
  low_stock: false
};

const EVENT_OPTIONS = [
  { key: 'order_created', label: 'New Order Received' },
  { key: 'payment_received', label: 'Payment Received' },
  { key: 'new_customer', label: 'New Customer Registered' },
  { key: 'low_stock', label: 'Low Stock Alert' }
];

export default function DiscordPlugin({ store }) {
  const storeId = store?._id || store?.id;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [form, setForm] = useState({
    webhookUrl: '',
    enabled: true,
    events: DEFAULT_EVENTS
  });

  const webhookError = useMemo(() => {
    if (!form.webhookUrl.trim()) return '';
    return form.webhookUrl.trim().startsWith(DISCORD_WEBHOOK_PREFIX)
      ? ''
      : `URL must start with ${DISCORD_WEBHOOK_PREFIX}`;
  }, [form.webhookUrl]);

  const fetchConfig = useCallback(async () => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await api.get('/api/plugins/discord/config', { params: { storeId } });
      const config = res.data?.config;
      if (config) {
        setForm({
          webhookUrl: config.webhookUrl || '',
          enabled: config.enabled ?? true,
          events: { ...DEFAULT_EVENTS, ...(config.events || {}) }
        });
      } else {
        setForm({ webhookUrl: '', enabled: true, events: DEFAULT_EVENTS });
      }
    } catch (error) {
      toast.error(error.message || 'Failed to load Discord settings');
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const updateEvent = (key) => {
    setForm(prev => ({
      ...prev,
      events: {
        ...prev.events,
        [key]: !prev.events[key]
      }
    }));
  };

  const saveSettings = async (nextForm = form, showToast = true) => {
    if (!storeId) return toast.error('Select a store first');
    if (!nextForm.webhookUrl.trim().startsWith(DISCORD_WEBHOOK_PREFIX)) {
      return toast.error('Enter a valid Discord webhook URL');
    }

    setSaving(true);
    try {
      const res = await api.post('/api/plugins/discord/save', {
        storeId,
        webhookUrl: nextForm.webhookUrl.trim(),
        enabled: nextForm.enabled,
        events: nextForm.events
      });

      const config = res.data?.config;
      if (config) {
        setForm({
          webhookUrl: config.webhookUrl || '',
          enabled: config.enabled ?? true,
          events: { ...DEFAULT_EVENTS, ...(config.events || {}) }
        });
      }
      if (showToast) toast.success('Discord settings saved');
    } catch (error) {
      toast.error(error.message || 'Failed to save Discord settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = () => {
    const nextForm = { ...form, enabled: !form.enabled };
    setForm(nextForm);
    if (nextForm.webhookUrl.trim().startsWith(DISCORD_WEBHOOK_PREFIX)) {
      saveSettings(nextForm, false);
    }
  };

  const sendTest = async () => {
    if (!storeId) return toast.error('Select a store first');
    setTesting(true);
    try {
      const res = await api.post('/api/plugins/discord/test', { storeId });
      if (res.data?.success) {
        toast.success('Test message sent');
      } else {
        toast.error(res.data?.error || 'Failed to send test message');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to send test message');
    } finally {
      setTesting(false);
    }
  };

  const inputClass = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-400/60 focus:ring-1 focus:ring-indigo-400/30 transition-all';

  if (loading) {
    return (
      <div className="min-h-[420px] flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-5 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center">
            <Gamepad2 className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Discord Notifications</h1>
            <p className="text-sm text-gray-400">{store?.storeName || 'Selected store'}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleEnabled}
          disabled={saving}
          className={`h-11 px-4 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all ${
            form.enabled
              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              : 'bg-white/5 border-white/10 text-gray-400'
          }`}
        >
          {form.enabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
          {form.enabled ? 'Enabled' : 'Disabled'}
        </button>
      </div>

      <section className="rounded-2xl bg-gray-900/70 border border-white/10 p-5 space-y-5">
        <div>
          <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
            Discord Webhook URL
          </label>
          <input
            value={form.webhookUrl}
            onChange={(event) => setForm(prev => ({ ...prev, webhookUrl: event.target.value }))}
            placeholder="https://discord.com/api/webhooks/..."
            className={`${inputClass} ${webhookError ? 'border-red-400/60 focus:border-red-400/70' : ''}`}
          />
          {webhookError ? (
            <p className="mt-2 text-xs text-red-300 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              {webhookError}
            </p>
          ) : (
            <p className="mt-2 text-xs text-gray-500">
              Create a webhook in your Discord server under Channel Settings → Integrations → Webhooks
            </p>
          )}
        </div>

        <div className="border-t border-white/10 pt-5">
          <h2 className="text-sm font-bold text-white mb-3">Events</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {EVENT_OPTIONS.map(option => (
              <label
                key={option.key}
                className="h-12 px-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3 cursor-pointer hover:border-white/20 transition-all"
              >
                <input
                  type="checkbox"
                  checked={!!form.events[option.key]}
                  onChange={() => updateEvent(option.key)}
                  className="w-4 h-4 accent-indigo-500"
                />
                <span className="text-sm text-gray-200">{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => saveSettings()}
            disabled={saving || !!webhookError}
            className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:text-gray-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>

          <button
            type="button"
            onClick={sendTest}
            disabled={testing || !form.webhookUrl}
            className="h-11 px-5 rounded-xl bg-white/5 hover:bg-white/10 disabled:text-gray-500 border border-white/10 text-gray-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Send Test Message
          </button>
        </div>

        {form.webhookUrl && !webhookError && (
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle className="w-4 h-4" />
            Webhook URL format looks valid
          </div>
        )}
      </section>
    </div>
  );
}
