import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const GoogleCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { checkAuth } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get token from URL query params
        const token = searchParams.get('token');
        const error = searchParams.get('error');

        // Check for error in callback
        if (error) {
          console.error('Google OAuth error:', error);
          toast.error('Authentication failed. Please try again.');
          navigate('/login');
          return;
        }

        // Check if token exists
        if (!token) {
          console.error('No token found in callback');
          toast.error('Authentication failed. No token received.');
          navigate('/login');
          return;
        }

        console.log('✅ Google OAuth token received');

        // Store token in all storage locations for reliability
        localStorage.setItem('token', token);
        sessionStorage.setItem('token', token);
        window.__auth_token = token;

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
        const isStoreAuth = currentSlug && !['dashboard', 'login', 'register', 'admin', 'api', 'auth', 'signup', 'plans', 'contact', 'cart', 'terms', 'privacy', 'profile', 'create-store', 'orders', 'owner', 'preview', 'store-preview', 'forgot-password', 'reset-password', 'subscription-checkout', 'order', 'refunds-and-cancelletion', 'account-delete', 'disclaimer'].includes(currentSlug);

        const endpoint = isStoreAuth 
                         ? `/api/store-auth/${currentSlug}/me`
                         : '/api/auth/me';

        const baseUrl = process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com';

        // Fetch user data with the token
        const response = await fetch(`${baseUrl}${endpoint}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          const userObj = data.user || data.data?.customer || data.customer;
          
          if (data.success && userObj) {
            // Store user data in all storage locations
            if (isStoreAuth) {
              localStorage.setItem(`customer_token_${currentSlug}`, token);
              localStorage.setItem(`customer_user_${currentSlug}`, JSON.stringify(userObj));
              
              // Also keep base token for AuthContext compatibility
              localStorage.setItem('user', JSON.stringify(userObj));
              window.__auth_user = userObj;
            } else {
              localStorage.setItem('user', JSON.stringify(userObj));
              sessionStorage.setItem('user', JSON.stringify(userObj));
              window.__auth_user = userObj;
            }

            // Sync the external token changes with the global React AuthContext
            if (checkAuth) {
              checkAuth();
            }

            console.log('✅ User authenticated:', userObj.email);
            toast.success(`Welcome, ${userObj.name}! 🎉`);

            // Redirect based on user role or store domain
            setTimeout(() => {
              if (isStoreAuth) {
                navigate('/');
              } else if (userObj.role === 'admin' || userObj.role === 'owner') {
                navigate('/owner');
              } else {
                navigate('/dashboard');
              }
            }, 500);
          } else {
            throw new Error('Failed to fetch user data');
          }
        } else {
          throw new Error('Failed to authenticate');
        }

      } catch (error) {
        console.error('Google OAuth callback error:', error);
        toast.error('Authentication failed. Please try again.');
        navigate('/login');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-4">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Completing Sign In...</h2>
        <p className="text-gray-300">Please wait while we log you in</p>
      </div>
    </div>
  );
};

export default GoogleCallback;
