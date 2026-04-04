// ==================== PLUGIN CONTEXT ====================
// Manages installed plugin state with localStorage persistence.

import React, { createContext, useContext, useState, useCallback } from 'react';

const PluginContext = createContext(null);

export const PluginProvider = ({ children }) => {
  const [installedPlugins, setInstalledPlugins] = useState(() => {
    try {
      const saved = localStorage.getItem('installedPlugins');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const persist = (plugins) => {
    localStorage.setItem('installedPlugins', JSON.stringify(plugins));
  };

  const installPlugin = useCallback((pluginId) => {
    setInstalledPlugins(prev => {
      if (prev.includes(pluginId)) return prev;
      const next = [...prev, pluginId];
      persist(next);
      return next;
    });
  }, []);

  const uninstallPlugin = useCallback((pluginId) => {
    setInstalledPlugins(prev => {
      const next = prev.filter(id => id !== pluginId);
      persist(next);
      return next;
    });
  }, []);

  const isInstalled = useCallback((pluginId) => {
    return installedPlugins.includes(pluginId);
  }, [installedPlugins]);

  return (
    <PluginContext.Provider value={{ installedPlugins, installPlugin, uninstallPlugin, isInstalled }}>
      {children}
    </PluginContext.Provider>
  );
};

export const usePlugins = () => {
  const ctx = useContext(PluginContext);
  if (!ctx) throw new Error('usePlugins must be used within PluginProvider');
  return ctx;
};

export default PluginContext;
