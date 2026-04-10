// src/services/api.js - Update with better error handling

import axios from 'axios';

// Get the exact backend URL

const getBaseURL = () => {

  // Check if we have an environment variable

  if (process.env.REACT_APP_API_URL) {

    return process.env.REACT_APP_API_URL;

  }



  // Try different localhost variations

  const hosts = [

    'https://revonex.store/',

    'https://revonex.store',

    'https://127.0.0.1:5000'

  ];



  // You can add logic to test which one works

  // You can add logic to test which one works
  // return hosts[0]; // Default to revonex-backend.onrender.com
  return 'https://revonex.store'; // Default to localhost for development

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
      const pathParts = window.location.pathname.split('/').filter(Boolean);
      // If we are on /storeSlug/...
      if (pathParts.length > 0) {
        const potentialSlug = pathParts[0];
        const storeToken = localStorage.getItem(`customer_token_${potentialSlug}`);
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