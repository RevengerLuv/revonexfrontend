// src/services/api.js - Update with better error handling

import axios from 'axios';

// Get the exact backend URL

const getBaseURL = () => {

  // Check if we have an environment variable

  if (process.env.REACT_APP_API_URL) {

    return process.env.REACT_APP_API_URL;

  }



  // Default fallbacks
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'https://revonex-backend.onrender.com';
  }

  return 'https://revonex-backend.onrender.com';
};



const api = axios.create({

  // Use getBaseURL() and remove any trailing slash to prevent double slash issues

  baseURL: getBaseURL().replace(/\/+$/, ''),

  timeout: 60000, // 60 seconds to allow for server wake-up

});



api.interceptors.request.use(

  (config) => {

    const token = localStorage.getItem('token');

    // We should also check if we are making a request for a specific store that might need a customer token
    // Since we don't have store slug directly in config, we can extract it from localStorage keys or URL if needed.
    // For now, let's just pass the platform token if it exists on the main auth header:
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Attempt to inject store-scoped token if we can determine the store from the URL path
    try {
      let storeSlug = null;
      const pathParts = window.location.pathname.split('/').filter(Boolean);
      
      if (pathParts.length > 0) {
        const firstSegment = pathParts[0];
        const platformRoutes = [
            'login', 'register', 'signup', 'dashboard', 'admin', 'owner',
            'create-store', 'add-product', 'profile', 'plans', 'cart',
            'contact', 'terms', 'privacy', 'disclaimer', 'refunds-and-cancelletion',
            'account-delete', 'auth', 'order', 'orders', 'downloads',
            'preview', 'store-preview', 'subscription-checkout',
            'rich-text-editor', 'forgot-password', 'reset-password',
            'pages', 'api'
        ];
        if (!platformRoutes.includes(firstSegment)) {
            storeSlug = firstSegment;
        }
      }

      // Check subdomain if path-based slug is not found
      if (!storeSlug) {
        const hostname = window.location.hostname;
        const mainDomain = 'revonex.com'; // Adjust to your actual domain logic
        if (hostname.includes('.') && !hostname.startsWith('www.') && !hostname.includes('localhost')) {
          const parts = hostname.split('.');
          if (parts.length > 0) storeSlug = parts[0];
        } else if (hostname.includes('localhost') && hostname.includes('.')) {
          storeSlug = hostname.split('.')[0];
        }
      }

      if (storeSlug) {
        const storeToken = localStorage.getItem(`customer_token_${storeSlug}`);
        if (storeToken) {
          // Send via custom header to avoid overriding platform token, backend will check this
          config.headers['x-customer-token'] = storeToken;
        }
      }
    } catch (e) { }


    // Ensure url doesn't start with a slash if baseURL ends with one (though we stripped it above)

    if (config.url && config.url.startsWith('/')) {

      // Keep it as is, axios handles it, but let's be safe

    }

    return config;

  },

  (error) => Promise.reject(error)

);



// Unified Response Interceptor

api.interceptors.response.use(

  (response) => {



    return response;

  },

  (error) => {

    const message = error?.response?.data?.message || error?.response?.data?.error || error?.message || 'Unknown error';

    const code = error?.code || 'UNKNOWN_ERROR';

    const response = error?.response;

    const config = error?.config;



    console.error('❌ API Error Details:', {

      url: config?.url || 'unknown',

      fullUrl: config ? `${config.baseURL || ''}${config.url || ''}` : 'unknown',

      status: response?.status,

      message,

      code,

      responseData: response?.data

    });



    // We MUST reject so the calling code handles it in catch block

    return Promise.reject({

      success: false,

      message,

      status: response?.status,

      error: error,

      code

    });

  }

);





export default api;
