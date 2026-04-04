// ==================== PREVIEW MODAL ====================
// Displays plugin details in a modal overlay without installing.

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Sparkles } from 'lucide-react';

const PreviewModal = ({ plugin, isOpen, onClose }) => {
  if (!plugin) return null;

  const IconComponent = plugin.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 40 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none"
          >
            <div
              className="relative w-full max-w-lg pointer-events-auto rounded-3xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Gradient border glow */}
              <div className="absolute -inset-[1px] bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-3xl opacity-60 blur-[1px]" />

              <div className="relative bg-gray-900 rounded-3xl overflow-hidden">
                {/* Header */}
                <div className={`relative p-8 bg-gradient-to-br ${plugin.color} overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl" />
                  <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-xl" />

                  <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-black/20 hover:bg-black/40 transition-colors z-10"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>

                  <div className="relative z-10 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-2xl">
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-white">{plugin.name}</h2>
                      <p className="text-white/80 text-sm mt-1">Dashboard Plugin</p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 space-y-6">
                  {/* Description */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      About this Plugin
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      {plugin.previewDescription}
                    </p>
                  </div>

                  {/* Features */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">
                      Included Features
                    </h3>
                    <div className="space-y-2.5">
                      {plugin.features.map((feature, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-start gap-3 p-3 rounded-xl bg-gray-800/40 border border-gray-700/30"
                        >
                          <CheckCircle className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-200 text-sm font-medium">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Sidebar pages included */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">
                      Pages Added to Sidebar
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {plugin.sidebar.map((entry) => {
                        const SideIcon = entry.icon;
                        return (
                          <div
                            key={entry.id}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20"
                          >
                            <SideIcon className="w-4 h-4 text-purple-400" />
                            <span className="text-sm font-medium text-purple-300">{entry.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Close button */}
                  <button
                    onClick={onClose}
                    className="w-full py-3.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700/50 text-gray-300 font-semibold transition-all"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PreviewModal;
