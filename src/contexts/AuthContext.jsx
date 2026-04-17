// src/contexts/AuthContext.jsx - SIMPLIFIED WORKING VERSION

import React, { createContext, useState, useContext, useEffect } from 'react';

import api from '../services/api';



const AuthContext = createContext({});



export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [authError, setAuthError] = useState(null);
  const [authScope, setAuthScope] = useState(null); // { type: 'store', slug: '...' }


  // Dynamic Key Resolver: ensures store customers and platform owners have isolated sessions
  const getScopedKey = (baseKey) => {
    // If we're in a store context, use scoped keys for tokens and user data
    const currentSlug = authScope?.type === 'store' ? authScope.slug : 
                       (window.location.pathname.split('/')[1] || null);
    
    // Ignore platform-reserved path segments
    if (currentSlug && !['dashboard', 'login', 'register', 'admin', 'api', 'static'].includes(currentSlug)) {
      return `customer_${baseKey}_${currentSlug}`;
    }
    return baseKey; // Default to platform keys
  };

  // Simple storage that always works

  const storage = {

    setItem: (key, value) => {
      try {
        const scopedKey = getScopedKey(key);
        localStorage.setItem(scopedKey, value);
        sessionStorage.setItem(scopedKey, value);
        if (typeof window !== 'undefined') {
          window[`__auth_${scopedKey}`] = value;
        }
        return true;
      } catch (e) {
        console.log('Storage error:', e);
        return false;
      }
    },

    getItem: (key) => {
      try {
        const scopedKey = getScopedKey(key);
        let value = localStorage.getItem(scopedKey);
        if (!value) value = sessionStorage.getItem(scopedKey);
        if (!value && typeof window !== 'undefined') {
          value = window[`__auth_${scopedKey}`];
        }
        return value;
      } catch (e) {
        return null;
      }
    },

    removeItem: (key) => {
      try {
        const scopedKey = getScopedKey(key);
        localStorage.removeItem(scopedKey);
        sessionStorage.removeItem(scopedKey);
        if (typeof window !== 'undefined') {
          delete window[`__auth_${scopedKey}`];
        }
      } catch (e) {
        console.log('Storage remove error:', e);
      }
    }
  };

  useEffect(() => {
    // Re-check auth whenever scope changes (e.g., entering/leaving a store)
    checkAuth();
  }, [authScope]);

  useEffect(() => {

    // Simple delay to ensure everything is loaded

    const timer = setTimeout(() => {

      checkAuth();

    }, 300);



    return () => clearTimeout(timer);

  }, []);



  const login = async (email, password) => {

    try {
      const currentSlug = authScope?.type === 'store' ? authScope.slug : 
                         (window.location.pathname.split('/')[1] || null);
      
      const isStoreContext = currentSlug && !['dashboard', 'login', 'register', 'admin', 'api', 'static'].includes(currentSlug);
      const endpoint = isStoreContext ? `/api/store-auth/${currentSlug}/login` : '/api/auth/login';

      console.log(`🔐 Login attempt for: ${email} at ${endpoint}`);

      // Use the resolved endpoint
      let response;
      try {
        response = await api.post(endpoint, { email, password });
      } catch (apiError) {
        if (!isStoreContext) {
          console.log('Trying debug endpoint...');
          response = await api.post('/api/auth/debug-login', { email, password });
        } else {
          throw apiError;
        }
      }



      console.log('Login response received:', response);



      // Extract token and user data
      const responseData = response.data?.data || response.data || response;
      const token = responseData.token || responseData.accessToken;
      let userData = responseData.user || responseData.customer || responseData;

      if (!token) {
        const backendError = responseData.error || responseData.message;
        throw new Error(backendError || 'No token received from server');
      }

      // Store in context (storage helper is now scope-aware)
      storage.setItem('token', token);
      storage.setItem('user', JSON.stringify(userData));

      // Also set in memory
      window.__auth_token = token;
      window.__auth_user = userData;



      // Verify storage worked

      const storedToken = storage.getItem('token');

      console.log('✅ Token stored successfully:', storedToken ? 'YES' : 'NO');



      // Update state

      setUser(userData);

      setAuthError(null);



      // Force update headers

      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;



      console.log('✅ Login successful');

      return { success: true, user: userData };



    } catch (error) {

      console.error('❌ Login error:', error);



      const errorMessage = error.response?.data?.error ||

        error.response?.data?.message ||

        error.message ||

        'Login failed';



      setAuthError(errorMessage);

      return { success: false, error: errorMessage };

    }

  };

  const register = async (name, email, password) => {
    try {
      const currentSlug = authScope?.type === 'store' ? authScope.slug : 
                         (window.location.pathname.split('/')[1] || null);
      
      const isStoreContext = currentSlug && !['dashboard', 'login', 'register', 'admin', 'api', 'static'].includes(currentSlug);
      const endpoint = isStoreContext ? `/api/store-auth/${currentSlug}/signup` : '/api/auth/register';

      console.log(`📝 Register attempt for: ${email} at ${endpoint}`);

      const response = await api.post(endpoint, { name, email, password });
      const responseData = response.data?.data || response.data || response;
      const token = responseData.token || responseData.accessToken;
      const userData = responseData.customer || responseData.user || responseData;

      if (!token) {
        throw new Error(responseData.error || responseData.message || 'Registration failed');
      }

      // Store in context (storage helper is scope-aware)
      storage.setItem('token', token);
      storage.setItem('user', JSON.stringify(userData));

      window.__auth_token = token;
      window.__auth_user = userData;

      setUser(userData);
      setAuthError(null);
      
      // Update headers
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return responseData;
    } catch (error) {
      console.error('❌ Registration error:', error);
      throw error;
    }
  };

  const decodeToken = (token) => {

    if (!token) return null;



    try {

      // JWT tokens have 3 parts separated by dots

      const parts = token.split('.');

      if (parts.length !== 3) {

        console.log('⚠️ Token is not a valid JWT format');

        return null;

      }



      // Decode the payload (middle part)

      const payload = JSON.parse(atob(parts[1]));

      console.log('🔓 Decoded token payload:', payload);



      // Check expiration

      const currentTime = Math.floor(Date.now() / 1000);

      if (payload.exp && payload.exp < currentTime) {

        console.log('⏰ Token expired!');

        console.log('   Expires at:', new Date(payload.exp * 1000).toLocaleString());

        console.log('   Current time:', new Date().toLocaleString());

        return null;

      }



      return payload;

    } catch (error) {

      console.error('❌ Error decoding token:', error);

      return null;

    }

  };

  const checkAuth = () => {

    console.log('🔍 Checking authentication...');



    // Get token from any available source
    let token = storage.getItem('token') || window.__auth_token;
    let userStr = storage.getItem('user') || window.__auth_user;

    // Check for scoped store token if applicable
    const currentSlug = authScope?.type === 'store' ? authScope.slug : 
                       (window.location.pathname.split('/')[1] || null);

    if (currentSlug && !['dashboard', 'login', 'register', 'admin', 'api'].includes(currentSlug)) {
        const storeToken = storage.getItem(`customer_token_${currentSlug}`);
        const storeUser = storage.getItem(`customer_user_${currentSlug}`);
        if (storeToken) {
            console.log(`🎯 Identified Store Context: ${currentSlug}. Using customer session.`);
            token = storeToken;
            userStr = storeUser;
        }
    }

    console.log('Token found:', token ? 'YES' : 'NO');
    console.log('User found:', userStr ? 'YES' : 'NO');



    // DECODE AND DEBUG TOKEN

    if (token) {

      console.log('🔑 Token first 30 chars:', token.substring(0, 30) + '...');

      decodeToken(token);

    }



    if (!token) {

      console.log('No token found, requiring login');

      setUser(null);

      setAuthError('Please login to continue');

      setLoading(false);

      return;

    }

    // Set authorization header

    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;



    // If we have user data, use it immediately

    if (userStr) {

      try {

        const userData = typeof userStr === 'string' ? JSON.parse(userStr) : userStr;

        console.log('User data available:', userData.name || userData.email || 'Anonymous');

        setUser(userData);

        setAuthError(null);

      } catch (e) {

        console.error('Error parsing user data:', e);

        setUser(null);

        setAuthError('Session expired');

      }

    }



    // Try to verify with backend (but don't wait for it)

    // Try to verify with backend (but don't wait for it)

    const verifyWithBackend = async () => {
      try {
        console.log('🔐 Verifying with backend...');

        // First check if we have a valid token
        if (!token) {
          console.log('❌ No token available for verification');
          setAuthError('Please login to continue');
          setUser(null);
          setLoading(false);
          return;
        }

        // Try initial verification
        try {
          const currentSlug = authScope?.type === 'store' ? authScope.slug : 
                             (window.location.pathname.split('/')[1] || null);
          
          const endpoint = (currentSlug && !['dashboard', 'login', 'register', 'admin', 'api'].includes(currentSlug)) 
                           ? `/api/store-auth/${currentSlug}/me`
                           : '/api/auth/me';

          console.log(`🛰️ Verifying auth session at: ${endpoint}`);
          const response = await api.get(endpoint);
          const responseData = response.data || response;
          let userData = responseData.user || responseData;

          if (userData?.email) {
            console.log('✅ Backend verification successful:', userData.email);
            setUser(userData);
            storage.setItem('user', JSON.stringify(userData));
            window.__auth_user = userData;
            setAuthError(null);
            setLoading(false);
            return;
          }
        } catch (initialError) {
          console.error('Initial verification failed:', initialError);

          // Handle 401/403 errors with token refresh
          if (initialError.status === 401 || initialError.status === 403 || initialError.response?.status === 401 || initialError.response?.status === 403) {
            try {
              console.log('🔄 Attempting token refresh...');
              const refreshResponse = await api.post('/api/auth/refresh-token', {
                refreshToken: token
              });

              const refreshData = refreshResponse.data || refreshResponse;
              if (refreshData.token || refreshData.accessToken) {
                console.log('✅ Token refreshed successfully');
                const newToken = refreshData.token || refreshData.accessToken;
                storage.setItem('token', newToken);
                window.__auth_token = newToken;
                api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

                // Retry verification with new token
                const retryResponse = await api.get(endpoint);
                const retryData = retryResponse.data?.data || retryResponse.data || retryResponse;
                const retryUserData = retryData.customer || retryData.user || retryData;

                if (retryUserData?.email) {
                  console.log('✅ Re-verification successful:', retryUserData.email);
                  setUser(retryUserData);
                  storage.setItem('user', JSON.stringify(retryUserData));
                  setAuthError(null);
                  setLoading(false);
                  return;
                }
              }
            } catch (refreshError) {
              console.error('❌ Token refresh failed:', refreshError);
            }
          }

          // If we get here, all attempts failed
          console.log('🗑️ Clearing invalid token');
          storage.removeItem('token');
          delete window.__auth_token;

          setAuthError(
            initialError.response?.status === 401 ? 'Session expired. Please login again.' :
              initialError.response?.status === 403 ? 'Access denied. Please login again.' :
                'Unable to verify session. Please login again.'
          );
          setUser(null);
        }
      } catch (error) {
        console.error('❌ Verification process failed:', error);
        setAuthError('Connection error. Please try again.');
      } finally {
        setLoading(false);
      }
    };



    verifyWithBackend();

  };



  const logout = () => {

    console.log('👋 Logging out...');



    // Clear all storage

    storage.removeItem('token');

    storage.removeItem('user');



    // Clear global variables

    if (typeof window !== 'undefined') {

      delete window.__auth_token;

      delete window.__auth_user;

    }



    // Clear API headers

    delete api.defaults.headers.common['Authorization'];



    setUser(null);

    setAuthError(null);

  };



  const updateUser = (updatedUserData) => {

    const mergedUser = user ? { ...user, ...updatedUserData } : updatedUserData;

    setUser(mergedUser);

    storage.setItem('user', JSON.stringify(mergedUser));



    if (typeof window !== 'undefined') {

      window.__auth_user = mergedUser;

    }

  };



  // Simple computed values

  const isAdmin = user && (user.role === 'admin' || user.role === 'owner');

  const isOwner = user && user.role === 'owner';

  const isStoreOwner = user && (user.role === 'store_owner' || user.role === 'owner');

  const isAuthenticated = !!user;



  return (

    <AuthContext.Provider value={{

      user,

      loading,

      authError,
      authScope,
      setAuthScope: (scope) => {
        setAuthScope(scope);
        setTimeout(() => checkAuth(), 0);
      },
      login,
      register,
      logout,
      checkAuth,

      updateUser,

      isAdmin,

      isOwner,

      isStoreOwner,

      isAuthenticated,

      clearAuthError: () => setAuthError(null)

    }}>

      {children}

    </AuthContext.Provider>

  );

};



export const useAuth = () => {

  const context = useContext(AuthContext);

  if (!context) {

    throw new Error('useAuth must be used within an AuthProvider');

  }

  return context;

};
