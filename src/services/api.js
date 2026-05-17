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

  timeout: 60000, // 60 seconds default

});



api.interceptors.request.use(

  (config) => {

    // ── Detect store context to resolve the correct token ──
    let storeSlug = null;
    try {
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
          'pages', 'api', 'supplier'
        ];
        if (!platformRoutes.includes(firstSegment)) {
          storeSlug = firstSegment;
        }
      }

      // Check subdomain if path-based slug is not found
      if (!storeSlug) {
        const hostname = window.location.hostname;
        if (hostname.includes('.') && !hostname.startsWith('www.') && !hostname.includes('localhost')) {
          const parts = hostname.split('.');
          if (parts.length > 0) storeSlug = parts[0];
        } else if (hostname.includes('localhost') && hostname.includes('.')) {
          storeSlug = hostname.split('.')[0];
        }
      }
    } catch (e) { }

    // ── Resolve the best token: prefer store-scoped customer token on store pages ──
    let bestToken = null;

    if (storeSlug) {
      const storeToken = localStorage.getItem(`customer_token_${storeSlug}`);
      if (storeToken) {
        bestToken = storeToken;
        // Set as both Authorization and x-customer-token for full compatibility
        config.headers.Authorization = `Bearer ${storeToken}`;
        config.headers['x-customer-token'] = storeToken;
      }
    }

    // Fallback to the generic platform token
    if (!bestToken) {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }


    // Ensure url doesn't start with a slash if baseURL ends with one (though we stripped it above)

    if (config.url && config.url.startsWith('/')) {

      // Keep it as is, axios handles it, but let's be safe

    }

    // Auto-extend timeout for file upload requests (multipart/form-data)
    if (config.data instanceof FormData) {
      config.timeout = config.timeout && config.timeout > 60000
        ? config.timeout
        : 180000; // 3 minutes for file uploads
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
