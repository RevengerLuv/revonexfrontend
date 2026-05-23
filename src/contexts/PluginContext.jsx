// ==================== PLUGIN CONTEXT ====================
// Manages installed plugin state with database persistence via api.

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const PluginContext = createContext(null);
const DEFAULT_INSTALLED_PLUGINS = ['dropshipping-offline'];

const withDefaultPlugins = (plugins = []) => {
  const existing = Array.isArray(plugins) ? plugins : [];
  return Array.from(new Set([...DEFAULT_INSTALLED_PLUGINS, ...existing]));
};

export const PluginProvider = ({ children, selectedStore }) => {
  const [installedPlugins, setInstalledPlugins] = useState([]);

  // Sync state with selected store's data whenever it changes
  useEffect(() => {
    if (selectedStore?.installedPlugins) {
      setInstalledPlugins(withDefaultPlugins(selectedStore.installedPlugins));
    } else {
      setInstalledPlugins(withDefaultPlugins());
    }
  }, [selectedStore?._id, selectedStore?.installedPlugins]);

  // Persist plugin changes to the database
  const persist = async (plugins) => {
    if (!selectedStore?._id) return;
    
    try {
      await api.put(`/api/stores/${selectedStore._id}`, {
        installedPlugins: withDefaultPlugins(plugins)
      });
    } catch (error) {
      console.error('Failed to sync plugins:', error);
      toast.error('Failed to save plugin settings to server');
    }
  };

  const installPlugin = useCallback((pluginId) => {
    setInstalledPlugins(prev => {
      if (prev.includes(pluginId)) return prev;
      const next = withDefaultPlugins([...prev, pluginId]);
      persist(next);
      return next;
    });
  }, [selectedStore?._id]);

  const uninstallPlugin = useCallback((pluginId) => {
    if (DEFAULT_INSTALLED_PLUGINS.includes(pluginId)) {
      toast('Shopping is a core plugin and stays enabled for every store.');
      return;
    }
    setInstalledPlugins(prev => {
      const next = withDefaultPlugins(prev.filter(id => id !== pluginId));
      persist(next);
      return next;
    });
  }, [selectedStore?._id]);

  const isInstalled = useCallback((pluginId) => {
    return withDefaultPlugins(installedPlugins).includes(pluginId);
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
