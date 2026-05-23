// ==================== PLUGIN CARD ====================
// Individual plugin card with Preview and Add/Installed buttons.

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Plus, CheckCircle } from 'lucide-react';
import { usePlugins } from '../../../contexts/PluginContext';
import PreviewModal from './PreviewModal';
import toast from 'react-hot-toast';

const PluginCard = ({ plugin, index }) => {
  const { isInstalled, installPlugin, uninstallPlugin } = usePlugins();
  const [previewOpen, setPreviewOpen] = useState(false);

  const installed = isInstalled(plugin.id);
  const IconComponent = plugin.icon;

  const handleToggleInstall = () => {
    if (plugin.defaultInstalled) {
      toast('Shopping is pre-installed for every store.');
      return;
    }
    if (plugin.id === 'ads-manager' && !installed) {
      toast('Coming soon, this plugin is under development. For now', {
        icon: '⏳',
        style: {
          borderRadius: '10px',
          background: '#1f2937',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.1)',
        },
      });
      return;
    }
    if (installed) {
      uninstallPlugin(plugin.id);
    } else {
      installPlugin(plugin.id);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.08, type: 'spring', damping: 20 }}
        whileHover={{ y: -4 }}
        className="relative group"
      >
        {/* Glow effect on hover */}
        <div className={`absolute -inset-[1px] bg-gradient-to-br ${plugin.color} rounded-2xl opacity-0 group-hover:opacity-40 blur-sm transition-opacity duration-500`} />

        {/* Installed indicator glow */}
        {installed && (
          <div className={`absolute -inset-[1px] bg-gradient-to-br ${plugin.color} rounded-2xl opacity-25 blur-[1px]`} />
        )}

        <div className={`relative bg-gray-900/80 backdrop-blur-xl border rounded-2xl p-6 transition-all duration-300 h-full flex flex-col ${
          installed
            ? 'border-purple-500/30 shadow-lg shadow-purple-500/5'
            : 'border-gray-700/40 hover:border-gray-600/60'
        }`}>

          {/* Installed badge */}
          {installed && (
            <div className="absolute top-4 right-4">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs font-bold text-emerald-400">Active</span>
              </div>
            </div>
          )}

          {/* Icon */}
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${plugin.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            <IconComponent className="w-7 h-7 text-white" />
          </div>

          {/* Info */}
          <h3 className="text-lg font-bold text-white mb-2">{plugin.name}</h3>
          <p className="text-gray-400 text-sm leading-relaxed mb-6 flex-1">
            {plugin.description}
          </p>

          {/* Actions */}
          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setPreviewOpen(true)}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gray-800/80 hover:bg-gray-700/80 border border-gray-700/50 hover:border-gray-600/50 text-gray-300 hover:text-white font-medium text-sm transition-all"
            >
              <Eye className="w-4 h-4" />
              Preview
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            onClick={handleToggleInstall}
            disabled={plugin.defaultInstalled}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm transition-all ${
              installed
                  ? `bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 ${plugin.defaultInstalled ? 'cursor-default' : 'hover:bg-red-500/15 hover:border-red-500/30 hover:text-red-400'}`
                  : `bg-gradient-to-r ${plugin.color} text-white shadow-lg hover:shadow-xl hover:opacity-90`
              }`}
            >
              {installed ? (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Installed
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  {plugin.id === 'ads-manager' ? 'Coming Soon' : 'Add Plugin'}
                </>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>

      <PreviewModal
        plugin={plugin}
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
      />
    </>
  );
};

export default PluginCard;
