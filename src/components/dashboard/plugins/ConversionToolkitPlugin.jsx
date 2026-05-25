import React, { useEffect, useMemo, useState } from 'react';
import { Clipboard, Megaphone, Save, ShieldCheck, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';

const defaultConfig = {
  offer: 'Free delivery above Rs. 999',
  urgency: 'Limited stock available today',
  guarantee: 'Secure checkout and fast support',
  whatsapp: ''
};

const ConversionToolkitPlugin = ({ store }) => {
  const storageKey = `revonex-conversion-toolkit-${store?._id || 'global'}`;
  const [config, setConfig] = useState(defaultConfig);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    setConfig(saved ? { ...defaultConfig, ...JSON.parse(saved) } : defaultConfig);
  }, [storageKey]);

  const snippets = useMemo(() => {
    const storeName = store?.name || 'our store';
    return [
      {
        title: 'Announcement bar',
        text: `${config.offer} at ${storeName}. Shop now before the offer ends.`
      },
      {
        title: 'Urgency line',
        text: `${config.urgency}. Complete your order now to reserve your item.`
      },
      {
        title: 'Trust badge copy',
        text: `${config.guarantee}. Your order is protected by ${storeName}.`
      },
      {
        title: 'WhatsApp recovery message',
        text: `Hi, you left products in your cart at ${storeName}. ${config.offer}. Need help completing your order?`
      }
    ];
  }, [config, store?.name]);

  const saveConfig = () => {
    localStorage.setItem(storageKey, JSON.stringify(config));
    toast.success('Conversion toolkit saved');
  };

  const copyText = async (text) => {
    await navigator.clipboard.writeText(text);
    toast.success('Copied');
  };

  const openWhatsApp = () => {
    const message = encodeURIComponent(snippets[3].text);
    const phone = config.whatsapp.replace(/\D/g, '');
    window.open(`https://wa.me/${phone || ''}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-pink-400">Conversion Toolkit</p>
        <h1 className="mt-2 text-3xl font-black text-white">Turn more visitors into buyers</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-400">
          Generate offer bars, trust copy, urgency lines, and WhatsApp recovery messages for {store?.name || 'your store'}.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-5 lg:col-span-1">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-white">
            <Wand2 className="h-5 w-5 text-pink-300" />
            Campaign Inputs
          </h2>
          {[
            ['offer', 'Offer'],
            ['urgency', 'Urgency line'],
            ['guarantee', 'Trust promise'],
            ['whatsapp', 'WhatsApp number']
          ].map(([key, label]) => (
            <label key={key} className="mb-4 block">
              <span className="mb-2 block text-sm font-bold text-gray-300">{label}</span>
              <input
                value={config[key]}
                onChange={(event) => setConfig((prev) => ({ ...prev, [key]: event.target.value }))}
                className="w-full rounded-xl border border-gray-800 bg-gray-900 px-3 py-3 text-sm text-white outline-none focus:border-pink-500"
              />
            </label>
          ))}
          <button
            onClick={saveConfig}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pink-500 px-4 py-3 font-bold text-white hover:bg-pink-400"
          >
            <Save className="h-4 w-4" />
            Save Toolkit
          </button>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-5 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-white">
            <Megaphone className="h-5 w-5 text-amber-300" />
            Ready-to-use Conversion Copy
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {snippets.map((snippet) => (
              <div key={snippet.title} className="rounded-xl border border-gray-800 bg-gray-900/70 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="font-bold text-white">{snippet.title}</p>
                  <button
                    onClick={() => copyText(snippet.text)}
                    className="rounded-lg border border-gray-700 p-2 text-gray-300 hover:bg-gray-800"
                    title="Copy"
                  >
                    <Clipboard className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm leading-6 text-gray-400">{snippet.text}</p>
              </div>
            ))}
          </div>
          <button
            onClick={openWhatsApp}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-bold text-emerald-300 hover:bg-emerald-500/15"
          >
            <ShieldCheck className="h-4 w-4" />
            Open WhatsApp Recovery
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConversionToolkitPlugin;
