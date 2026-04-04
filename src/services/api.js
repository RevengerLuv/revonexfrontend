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

    'https://revonex-backend.onrender.com/',

    'https://revonex-backend.onrender.com',

    'https://127.0.0.1:5000'

  ];



  // You can add logic to test which one works

  // You can add logic to test which one works
  // return hosts[0]; // Default to revonex-backend.onrender.com
  return 'https://revonex-backend.onrender.com'; // Default to localhost for development

};



const api = axios.create({

  // Use getBaseURL() and remove any trailing slash to prevent double slash issues

  baseURL: getBaseURL().replace(/\/+$/, ''),

  timeout: 60000, // 60 seconds to allow for server wake-up

});



api.interceptors.request.use(

  (config) => {

    const token = localStorage.getItem('token');

    if (token) {

      config.headers.Authorization = `Bearer ${token}`;

    }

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