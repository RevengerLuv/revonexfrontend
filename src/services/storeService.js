// src/services/storeService.js - Updated with Subdomain Support

import api from './api';

import { getStoreApiEndpoint, getProductsApiEndpoint, getSubdomain, isSubdomainRequest } from '../utils/subdomain';



// Get user's stores (only works on base domain, requires auth)

export const getMyStores = async () => {

  try {

    const response = await api.get('/api/stores/my-stores');

    return response.data?.data?.stores || response.data?.stores || [];

  } catch (error) {

    throw error.response?.data?.error || error.error || 'Failed to fetch stores';

  }

};



// Get store by slug or subdomain

export const getStoreBySlug = async (slug = null) => {

  try {

    // Always resolve the slug

    const storeSlug = slug || getSubdomain();



    if (!storeSlug) throw new Error('Store slug not found');



    // Storefront rendering must be public. A logged-in platform token can belong
    // to a different owner/customer, so using the protected store endpoint here
    // makes base-domain URLs render differently from subdomain URLs.
    const endpoint = `/api/public/stores/${storeSlug}`;







    const response = await api.get(endpoint);

    return response.data?.data || response.data;

  } catch (error) {

    throw error.response?.data?.error || error.error || 'Store not found';

  }

};



// Get products for store

export const getStoreProducts = async (slug = null) => {

  try {

    // Always resolve the slug

    const storeSlug = slug || getSubdomain();



    if (!storeSlug) return [];



    // Keep storefront product reads public for the same reason as store reads:
    // viewer auth state should not change whether a public store can render.
    const endpoint = `/api/public/stores/${storeSlug}/products`;







    const response = await api.get(endpoint);

    return response.data?.data || response.data || [];

  } catch (error) {

    console.error('Failed to fetch products:', error);

    return [];

  }

};



// Create store

export const createStore = async (storeData) => {

  try {

    // API base URL is set in api.js, but createStore needs explicit path if not using base

    // api.post('/stores') with base '...onrender.com' -> '...onrender.com/stores' (404)

    // Needs to be '/api/stores'

    const response = await api.post('/api/stores', storeData);

    return response.data.data?.store;

  } catch (error) {

    throw error.response?.data?.error || 'Failed to create store';

  }

};



// Update store

export const updateStore = async (id, updates) => {

  try {

    const response = await api.put(`/stores/${id}`, updates);

    return response.data.data?.store;

  } catch (error) {

    throw error.response?.data?.error || 'Failed to update store';

  }

};



// Delete store

export const deleteStore = async (id) => {

  try {

    const response = await api.delete(`/stores/${id}`);

    return response.data;

  } catch (error) {

    throw error.response?.data?.error || 'Failed to delete store';

  }

};



// Upload store logo

export const uploadStoreLogo = async (id, file) => {

  try {

    const formData = new FormData();

    formData.append('logo', file);



    const response = await api.post(`/stores/${id}/upload-logo`, formData, {

      headers: {

        'Content-Type': 'multipart/form-data'

      }

    });

    return response.data.data?.logo;

  } catch (error) {

    throw error.response?.data?.error || 'Failed to upload logo';

  }

};



// Get dashboard stats

export const getDashboardStats = async () => {

  try {

    const response = await api.get('/dashboard/stats');

    return response.data.data;

  } catch (error) {

    console.error('Failed to fetch dashboard stats:', error);

    // Return empty stats instead of fake data

    return {

      totalStores: 0,

      totalProducts: 0,

      totalSales: 0,

      totalRevenue: 0,

      recentOrders: [],

      storeGrowth: 0

    };

  }

};



// Get store analytics

export const getStoreAnalytics = async (storeId) => {

  try {

    const response = await api.get(`/stores/${storeId}/analytics`);

    return response.data.data;

  } catch (error) {

    throw error.response?.data?.error || 'Failed to fetch analytics';

  }

};
