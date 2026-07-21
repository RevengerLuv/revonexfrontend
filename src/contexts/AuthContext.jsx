// src/contexts/AuthContext.jsx - SIMPLIFIED WORKING VERSION

import React, { createContext, useState, useContext, useEffect, useRef, useCallback } from 'react';

import api from '../services/api';



const AuthContext = createContext({});



export const AuthProvider = ({ children }) => {
  // Detect store context synchronously on load
  const platformRoutes = ['dashboard', 'login', 'register', 'admin', 'api', 'auth', 'signup', 'plans', 'contact', 'cart', 'terms', 'privacy', 'profile', 'create-store', 'orders', 'owner', 'preview', 'store-preview', 'forgot-password', 'reset-password', 'subscription-checkout', 'order', 'refunds-and-cancelletion', 'account-delete', 'disclaimer'];
  const hostname = window.location.hostname;
  const isLocalhost = hostname.endsWith('localhost') || hostname === 'localhost';
  const isMainDomain = hostname === 'revonex.store' || hostname.startsWith('www.');
  let domainSlug = null;
  if (!isMainDomain && !isLocalhost && hostname.endsWith('.revonex.store')) {
    domainSlug = hostname.replace('.revonex.store', '');
  } else if (isLocalhost && hostname.split('.').length > 1 && hostname.split('.')[0] !== 'www') {
    domainSlug = hostname.split('.')[0];
  }
  const pathnameParts = window.location.pathname.split('/');
  const pathSlug = pathnameParts[1] === 'store' ? pathnameParts[2] : (pathnameParts[1] || null);
  const currentSlug = domainSlug || pathSlug;
  const isStoreContext = currentSlug && !platformRoutes.includes(currentSlug);
  window.__currentStoreContext = isStoreContext ? currentSlug : null;

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [authError, setAuthError] = useState(null);

  // Guard against checkAuth running multiple times (React StrictMode, remounts, etc.)
  const authCheckedRef = useRef(false);

  // Smart setUser that only triggers re-render when data actually changes
  const safeSetUser = useCallback((newUser) => {
    setUser(prev => {
      // If both null/undefined, no change
      if (!prev && !newUser) return prev;
      // If one is null and other isn't, update
      if (!prev || !newUser) return newUser;
      // If same email, don't re-render (most common case during verify)
      if (prev.email === newUser.email && prev.name === newUser.name && prev.role === newUser.role) {
        return prev; // Return same reference → no re-render
      }
      return newUser;
    });
  }, []);



  // Simple storage that always works

  const storage = {

    setItem: (key, value) => {

      try {

        // Store in multiple places

        localStorage.setItem(key, value);



        // Also store in sessionStorage as backup

        sessionStorage.setItem(key, value);



        // And in a global variable as fallback

        if (typeof window !== 'undefined') {

          window[`__auth_${key}`] = value;

        }



        return true;

      } catch (e) {

        console.log('Storage error, using fallback:', e);



        // Use global variable as last resort

        if (typeof window !== 'undefined') {

          window[`__auth_${key}`] = value;

        }



        return false;

      }

    },



    getItem: (key) => {

      try {

        // Try localStorage first

        let value = localStorage.getItem(key);



        // If not found, try sessionStorage

        if (!value) {

          value = sessionStorage.getItem(key);

        }



        // If still not found, try global variable

        if (!value && typeof window !== 'undefined') {

          value = window[`__auth_${key}`];

        }



        return value;

      } catch (e) {

        console.log('Storage read error, using fallback:', e);



        // Fallback to global variable

        if (typeof window !== 'undefined') {

          return window[`__auth_${key}`];

        }



        return null;

      }

    },



    removeItem: (key) => {

      try {

        localStorage.removeItem(key);

        sessionStorage.removeItem(key);



        if (typeof window !== 'undefined') {

          delete window[`__auth_${key}`];

        }

      } catch (e) {

        console.log('Storage remove error:', e);

      }

    }

  };



  useEffect(() => {

    // Guard: only run checkAuth once per page load, even if React tree
    // is destroyed and recreated (which resets useRef).
    // Using window-level flag that survives tree destruction.
    if (window.__authCheckInProgress || window.__authCheckCompleted) {
      // If auth was already completed, restore from storage immediately
      const storedUser = storage.getItem('user');
      if (storedUser && !user) {
        try {
          const userData = typeof storedUser === 'string' ? JSON.parse(storedUser) : storedUser;
          safeSetUser(userData);
        } catch (e) { /* ignore */ }
      }
      setLoading(false);
      return;
    }
    window.__authCheckInProgress = true;

    const timer = setTimeout(() => {

      checkAuth();

    }, 300);



    return () => clearTimeout(timer);

  }, []);



  const login = async (email, password) => {

    try {

      console.log('🔐 Login attempt for:', email);



      const response = await api.post('/api/auth/login', { email, password });



      console.log('Login response received:', response);



      // Extract token and user data

      const responseData = response.data || response;

      const token = responseData.token || responseData.accessToken;

      let userData = responseData.user || responseData;



      if (!token) {

        // Try to get specific error from backend

        const backendError = responseData.error || responseData.message;

        throw new Error(backendError || 'No token received from server');

      }





      if (!userData || !userData.email) {

        userData = {

          id: 'temp-id-' + Date.now(),

          name: email.split('@')[0],

          email: email,

          role: 'user',

          subscription: {

            plan: 'free',

            planName: 'Free',

            price: 0,

            status: 'active'

          }

        };

      }



      // Store in multiple places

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

    // ── Detect store context ──
    const platformRoutes = ['dashboard', 'login', 'register', 'admin', 'api', 'auth', 'signup', 'plans', 'contact', 'cart', 'terms', 'privacy', 'profile', 'create-store', 'orders', 'owner', 'preview', 'store-preview', 'forgot-password', 'reset-password', 'subscription-checkout', 'order', 'refunds-and-cancelletion', 'account-delete', 'disclaimer'];

    const hostname = window.location.hostname;
    const isLocalhost = hostname.endsWith('localhost') || hostname === 'localhost';
    const isMainDomain = hostname === 'revonex.store' || hostname.startsWith('www.');

    let domainSlug = null;
    if (!isMainDomain && !isLocalhost && hostname.endsWith('.revonex.store')) {
      domainSlug = hostname.replace('.revonex.store', '');
    } else if (isLocalhost && hostname.split('.').length > 1 && hostname.split('.')[0] !== 'www') {
      domainSlug = hostname.split('.')[0];
    }

    const pathnameParts = window.location.pathname.split('/');
    const pathSlug = pathnameParts[1] === 'store' ? pathnameParts[2] : (pathnameParts[1] || null);
    const currentSlug = domainSlug || pathSlug;
    const isStoreContext = currentSlug && !platformRoutes.includes(currentSlug);
    window.__currentStoreContext = isStoreContext ? currentSlug : null;

    // ── Resolve the correct token ──
    // On store pages, ONLY accept store-scoped customer tokens.
    // The platform (revonex.store) token must NOT bleed into store pages.
    let token = null;
    let userStr = null;
    let usingStoreToken = false; // Track if we're actually using a store-scoped token

    if (isStoreContext) {
      const storeToken = storage.getItem(`customer_token_${currentSlug}`);
      const storeUser = storage.getItem(`customer_user_${currentSlug}`);
      if (storeToken) {
        token = storeToken;
        userStr = storeUser || null; // Only use the store-scoped user data, never platform user
        usingStoreToken = true;
        console.log(`🏪 Store context detected (${currentSlug}), using store customer token`);
      }
      // On store pages, if there's no store token, the user is NOT authenticated here.
      // Do NOT fall back to the platform token — stores have their own isolated auth.
      if (!token) {
        console.log(`🏪 Store context (${currentSlug}): no store token found, user is unauthenticated for this store`);
      }
    } else {
      // Non-store platform pages: use the platform token
      token = storage.getItem('token') || window.__auth_token;
      userStr = storage.getItem('user') || window.__auth_user;
    }

    console.log('Token found:', token ? 'YES' : 'NO');
    console.log('User found:', userStr ? 'YES' : 'NO');

    // DECODE AND DEBUG TOKEN
    if (token) {
      console.log('🔑 Token first 30 chars:', token.substring(0, 30) + '...');
      const decoded = decodeToken(token);
      // If the token is expired, clear it and skip verification
      if (!decoded) {
        console.log('⏰ Token expired or invalid, clearing...');
        if (usingStoreToken) {
          storage.removeItem(`customer_token_${currentSlug}`);
          storage.removeItem(`customer_user_${currentSlug}`);
        } else {
          storage.removeItem('token');
          storage.removeItem('user');
          delete window.__auth_token;
          delete window.__auth_user;
        }
        token = null;
      }
    }

    if (!token) {
      console.log('No token found, requiring login');
      safeSetUser(null);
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
        console.log('User data available:', userData.email);
        safeSetUser(userData);
        setAuthError(null);
      } catch (e) {
        console.error('Error parsing user data:', e);
        safeSetUser(null);
        setAuthError('Session expired');
      }
    }

    // Try to verify with backend (but don't wait for it)
    const verifyWithBackend = async () => {
      try {
        console.log('🔐 Verifying with backend...');

        if (!token) {
          console.log('❌ No token available for verification');
          setAuthError('Please login to continue');
          safeSetUser(null);
          setLoading(false);
          return;
        }

        // Try initial verification
        try {
          // Only use the store-auth endpoint if we have an actual store customer token.
          // If we fell back to the platform token, always use /api/auth/me.
          const useStoreEndpoint = isStoreContext && usingStoreToken;
          const endpoint = useStoreEndpoint
            ? `/api/store-auth/${currentSlug}/me`
            : '/api/auth/me';

          console.log(`🛰️ Verifying auth session at: ${endpoint}`);
          console.log('📤 Sending token:', token.substring(0, 30) + '...');

          // For store context, also send the customer token via custom header
          const reqConfig = {};
          if (useStoreEndpoint) {
            reqConfig.headers = { 'x-customer-token': token };
          }

          const response = await api.get(endpoint, reqConfig);
          const responseData = response.data || response;
          let userData = responseData.user || responseData.data?.customer || responseData.customer || responseData;

          if (userData?.email) {
            console.log('✅ Backend verification successful:', userData.name || userData.email || 'Anonymous');
            safeSetUser(userData);
            storage.setItem('user', JSON.stringify(userData));
            window.__auth_user = userData;
            setAuthError(null);
            setLoading(false);
            return;
          }

        } catch (initialError) {
          console.error('Initial verification failed:', initialError);

          // Handle 401/403 errors with token refresh (only for platform tokens)
          if (!usingStoreToken && (initialError.status === 401 || initialError.status === 403 || initialError.response?.status === 401 || initialError.response?.status === 403)) {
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

                const retryResponse = await api.get('/api/auth/me');
                const retryData = retryResponse.data || retryResponse;
                const retryUserData = retryData.user || retryData.data?.customer || retryData.customer || retryData;
                if (retryUserData?.email) {
                  console.log('✅ Re-verification successful:', retryUserData.email);
                  safeSetUser(retryUserData);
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

          // If we get here, all attempts failed — clear only the relevant token
          console.log('🗑️ Clearing invalid token and user data');
          if (usingStoreToken) {
            // Clear the stale store-scoped customer tokens.
            storage.removeItem(`customer_token_${currentSlug}`);
            storage.removeItem(`customer_user_${currentSlug}`);
            console.log(`🏪 Cleared stale customer token for store: ${currentSlug}`);
            // Do NOT fall back to the platform token on store pages.
            // Stores have isolated auth — a revonex.store login does not grant
            // access to a store's customer account.
            setAuthError('Session expired. Please login to this store again.');
            safeSetUser(null);
            setLoading(false);
            return;
          } else {
            storage.removeItem('token');
            storage.removeItem('user');
            delete window.__auth_token;
            delete window.__auth_user;
          }

          setAuthError(
            initialError.response?.status === 401 ? 'Session expired. Please login again.' :
              initialError.response?.status === 403 ? 'Access denied. Please login again.' :
                'Unable to verify session. Please login again.'
          );
          safeSetUser(null);
        }
      } catch (error) {
        console.error('❌ Verification process failed:', error);
        setAuthError('Connection error. Please try again.');
      } finally {
        setLoading(false);
        window.__authCheckCompleted = true;
        window.__authCheckInProgress = false;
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
      login,
      logout,
      checkAuth,
      updateUser,
      isAdmin,
      isOwner,
      isStoreOwner,
      isAuthenticated,
      clearAuthError: () => setAuthError(null),
      // Expose store context info so store components can check store-specific auth
      isStoreContext: !!window.__currentStoreContext,
      currentStoreSlug: window.__currentStoreContext || null,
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
