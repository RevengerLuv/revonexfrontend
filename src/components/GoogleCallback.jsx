import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const GoogleCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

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

        // Fetch user data with the token
        const response = await fetch(`${process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com'}/api/auth/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.user) {
            // Store user data in all storage locations
            localStorage.setItem('user', JSON.stringify(data.user));
            sessionStorage.setItem('user', JSON.stringify(data.user));
            window.__auth_user = data.user;

            console.log('✅ User authenticated:', data.user.email);
            toast.success(`Welcome, ${data.user.name}! 🎉`);

            // Redirect based on user role
            setTimeout(() => {
              if (data.user.role === 'admin' || data.user.role === 'owner') {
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
