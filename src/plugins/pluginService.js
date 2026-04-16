/**
 * pluginService.js — Frontend API client for plugin management
 *
 * Calls the backend /api/plugins/* endpoints.
 * Use this instead of manually pushing to store.installedPlugins.
 */

import apiService from '../services/api';

const pluginService = {
  /**
   * Install a plugin into a store.
   * @param {string} storeId
   * @param {string} pluginId
   * @returns {Promise<{ success, message, data }>}
   */
  async install(storeId, pluginId) {
    const res = await apiService.post('/api/plugins/install', { storeId, pluginId });
    return res.data;
  },

  /**
   * Uninstall a plugin from a store.
   * @param {string} storeId
   * @param {string} pluginId
   * @returns {Promise<{ success, message, data }>}
   */
  async uninstall(storeId, pluginId) {
    const res = await apiService.post('/api/plugins/uninstall', { storeId, pluginId });
    return res.data;
  },

  /**
   * List all available plugins. Optionally includes install status for a store.
   * @param {string} [storeId] — If provided, each plugin includes isInstalled flag
   * @returns {Promise<{ plugins: Array, total: number }>}
   */
  async listAvailable(storeId) {
    const params = storeId ? { storeId } : {};
    const res = await apiService.get('/api/plugins/available', { params });
    return res.data.data;
  },

  /**
   * Pre-install conflict check.
   * @param {string} storeId
   * @param {string} pluginId
   * @returns {Promise<{ canInstall, conflicts, requirements, isAlreadyInstalled }>}
   */
  async checkConflict(storeId, pluginId) {
    const res = await apiService.post('/api/plugins/check-conflict', { storeId, pluginId });
    return res.data.data;
  }
};

export default pluginService;
