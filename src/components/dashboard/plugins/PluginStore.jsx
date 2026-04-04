// ==================== PLUGIN STORE PAGE ====================
// Main page displaying all available plugins in a grid.

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Package } from 'lucide-react';
import pluginRegistry from '../../../plugins/pluginRegistry';
import { usePlugins } from '../../../contexts/PluginContext';
import PluginCard from './PluginCard';

const PluginStore = () => {
  const { installedPlugins } = usePlugins();
  const installedCount = installedPlugins.length;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-2">
          <div className="flex items-center gap-4">
            <div className="relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="absolute -inset-2 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 rounded-2xl blur opacity-30"
              />
              <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center shadow-2xl">
                <Package className="w-7 h-7 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">Plugin Store</h1>
              <p className="text-gray-400 mt-1">
                Extend your dashboard with powerful add-on features
              </p>
            </div>
          </div>

          {/* Installed badge */}
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-800/60 border border-gray-700/40">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-semibold text-gray-300">
              <span className="text-purple-400">{installedCount}</span> / {pluginRegistry.length} installed
            </span>
          </div>
        </div>
      </div>

      {/* Plugin Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {pluginRegistry.map((plugin, index) => (
          <PluginCard key={plugin.id} plugin={plugin} index={index} />
        ))}
      </div>

      {/* Bottom info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-10 p-6 rounded-2xl bg-gradient-to-r from-gray-900/40 to-gray-800/20 border border-gray-700/30 text-center"
      >
        <p className="text-gray-400 text-sm">
          💡 Installed plugins automatically add their navigation to your sidebar.
          You can remove a plugin anytime by clicking the <span className="text-emerald-400 font-medium">Installed</span> button.
        </p>
      </motion.div>
    </div>
  );
};

export default PluginStore;
