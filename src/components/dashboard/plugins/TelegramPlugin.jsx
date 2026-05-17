import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle, Loader2, Save, Send, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../../services/api';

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

export default function TelegramPlugin({ store }) {
  const storeId = store?._id || store?.id;
  const botTokenRef = useRef(null);
  const [tokenPresent, setTokenPresent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [form, setForm] = useState({
    chatId: '',
    enabled: true,
    events: DEFAULT_EVENTS,
    maskedBotToken: '',
    hasBotToken: false
  });

  const fetchConfig = useCallback(async () => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await api.get('/api/plugins/telegram/config', { params: { storeId } });
      const config = res.data?.config;
      if (config) {
        setForm({
          chatId: config.chatId || '',
          enabled: config.enabled ?? true,
          events: { ...DEFAULT_EVENTS, ...(config.events || {}) },
          maskedBotToken: config.botToken || '',
          hasBotToken: !!config.hasBotToken
        });
      } else {
        setForm({ chatId: '', enabled: true, events: DEFAULT_EVENTS, maskedBotToken: '', hasBotToken: false });
      }
      if (botTokenRef.current) botTokenRef.current.value = '';
      setTokenPresent(false);
    } catch (error) {
      toast.error(error.message || 'Failed to load Telegram settings');
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const getBotToken = () => botTokenRef.current?.value?.trim() || '';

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
    const botToken = getBotToken();

    if (!botToken && !nextForm.hasBotToken) {
      return toast.error('Bot token is required');
    }

    if (!nextForm.chatId.trim()) {
      return toast.error('Chat ID is required');
    }

    setSaving(true);
    try {
      const res = await api.post('/api/plugins/telegram/save', {
        storeId,
        botToken,
        chatId: nextForm.chatId.trim(),
        enabled: nextForm.enabled,
        events: nextForm.events
      });

      const config = res.data?.config;
      if (config) {
        setForm({
          chatId: config.chatId || '',
          enabled: config.enabled ?? true,
          events: { ...DEFAULT_EVENTS, ...(config.events || {}) },
          maskedBotToken: config.botToken || '',
          hasBotToken: !!config.hasBotToken
        });
      }
      if (botTokenRef.current) botTokenRef.current.value = '';
      setTokenPresent(false);
      if (showToast) toast.success('Telegram settings saved');
    } catch (error) {
      toast.error(error.message || 'Failed to save Telegram settings');
    } finally {
      setSaving(false);
    }
  };

  const toggleEnabled = () => {
    const nextForm = { ...form, enabled: !form.enabled };
    setForm(nextForm);
    if ((getBotToken() || nextForm.hasBotToken) && nextForm.chatId.trim()) {
      saveSettings(nextForm, false);
    }
  };

  const fetchChatId = async () => {
    if (!storeId) return toast.error('Select a store first');
    const botToken = getBotToken();
    if (!botToken) return toast.error('Enter your bot token first');

    setDetecting(true);
    try {
      const res = await api.post('/api/plugins/telegram/fetch-chat-id', { storeId, botToken });
      if (res.data?.success) {
        setForm(prev => ({ ...prev, chatId: res.data.chatId || '' }));
        toast.success('Chat ID detected');
      } else {
        toast.error(res.data?.error || 'Failed to detect chat ID');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to detect chat ID');
    } finally {
      setDetecting(false);
    }
  };

  const sendTest = async () => {
    if (!storeId) return toast.error('Select a store first');
    setTesting(true);
    try {
      const res = await api.post('/api/plugins/telegram/test', { storeId });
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

  const inputClass = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-400/60 focus:ring-1 focus:ring-sky-400/30 transition-all';

  if (loading) {
    return (
      <div className="min-h-[420px] flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-sky-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-5 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center">
            <Send className="w-6 h-6 text-sky-300" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Telegram Notifications</h1>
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
            Bot Token
          </label>
          <input
            ref={botTokenRef}
            type="password"
            onInput={(event) => setTokenPresent(Boolean(event.currentTarget.value.trim()))}
            placeholder={form.maskedBotToken || '110201543:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw'}
            className={inputClass}
            autoComplete="off"
          />
          <p className="mt-2 text-xs text-gray-500">
            Get this from @BotFather on Telegram → /newbot
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
            Chat ID
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={form.chatId}
              onChange={(event) => setForm(prev => ({ ...prev, chatId: event.target.value }))}
              placeholder="123456789"
              className={inputClass}
            />
            <button
              type="button"
              onClick={fetchChatId}
              disabled={detecting || !tokenPresent}
              className="h-11 px-5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:bg-gray-700 disabled:text-gray-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              {detecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Auto-Detect
            </button>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Send /start to your bot first, then click Auto-Detect
          </p>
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
                  className="w-4 h-4 accent-sky-500"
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
            disabled={saving || !form.chatId.trim() || (!tokenPresent && !form.hasBotToken)}
            className="h-11 px-5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:bg-gray-700 disabled:text-gray-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>

          <button
            type="button"
            onClick={sendTest}
            disabled={testing || !form.chatId}
            className="h-11 px-5 rounded-xl bg-white/5 hover:bg-white/10 disabled:text-gray-500 border border-white/10 text-gray-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Send Test Message
          </button>
        </div>

        {form.hasBotToken && form.chatId && (
          <div className="flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle className="w-4 h-4" />
            Telegram bot settings are saved
          </div>
        )}

        {!form.hasBotToken && (
          <div className="flex items-center gap-2 text-xs text-amber-300">
            <AlertCircle className="w-4 h-4" />
            Create a bot and send /start before saving
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-gray-900/70 border border-white/10 p-5">
        <h2 className="text-sm font-bold text-white mb-3">Setup Guide</h2>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-300">
          <li>Message @BotFather on Telegram and create a new bot — you'll receive a Bot Token</li>
          <li>Open your new bot and send it /start</li>
          <li>Paste your Bot Token above and click Auto-Detect to find your Chat ID</li>
        </ol>
      </section>
    </div>
  );
}
