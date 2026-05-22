import React, { useState } from 'react';

import { Link, useNavigate, useLocation } from 'react-router-dom';

import { useForm } from 'react-hook-form';

import { toast } from 'react-hot-toast';

import { useAuth } from '../../contexts/AuthContext';

import { motion } from 'framer-motion';

import AuthLayout from '../layout/AuthLayout';

import { Lock, Mail, Sparkles, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const handleGoogleLogin = async () => {
    setLoading(true);
    const backendUrl = process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com';

    try {
      // Ping backend to wake it up and bypass Render interstitial page
      for (let i = 0; i < 5; i++) {
        try {
          const res = await fetch(`${backendUrl.replace(/\/+$/, '')}/health`);
          if (res.ok) {
            const text = await res.text();
            try {
              JSON.parse(text);
              break; // Server is awake and returning JSON
            } catch (e) {
              // Not JSON means it's still Render's HTML interstitial
            }
          }
        } catch (e) { }
        await new Promise(r => setTimeout(r, 2000)); // wait 2s before retry
      }
    } catch (error) {
      console.log('Backend wake up error:', error);
    }

    window.location.href = `${backendUrl.replace(/\/+$/, '')}/api/auth/google`;
  };

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const result = await login(data.email, data.password);

      if (result.success) {
        toast.success(`Welcome back, ${result.user.name}! 🎉`);

        // Check for return URL or plan params
        const searchParams = new URLSearchParams(location.search);
        const plan = searchParams.get('plan');
        const billing = searchParams.get('billing');
        const price = searchParams.get('price');
        const redirect = searchParams.get('redirect');
        const safeRedirect = redirect && redirect.startsWith('/') && !redirect.startsWith('//')
          ? redirect
          : null;

        // Redirect based on context
        setTimeout(() => {
          if (plan) {
            navigate(`/subscription-checkout?plan=${plan}&billing=${billing || 'monthly'}&price=${price}`);
          } else if (safeRedirect) {
            navigate(safeRedirect);
          } else if (result.user.role === 'admin' || result.user.role === 'owner') {
            navigate('/owner');
          } else {
            navigate('/');
          }
        }, 100);
      } else {
        console.error('❌ [LOGIN FAILED] Error:', result.error);
        toast.error(result.error || 'Login failed. Please try again.');
      }
    } catch (error) {
      console.error('🚨 [LOGIN ERROR] Unexpected error:', error);
      toast.error('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (

    <AuthLayout

      title="Welcome Back"

      subtitle="Sign in to your Revonex account"

    >

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

        {/* Email */}

        <div>

          <label className="block text-sm font-medium text-gray-300 mb-2">

            Email Address

          </label>

          <div className="relative">

            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">

              <Mail className="h-5 w-5 text-gray-500" />

            </div>

            <input

              {...register('email', {

                required: 'Email is required',

                pattern: {

                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,

                  message: 'Invalid email address'

                }

              })}

              type="email"

              className="block w-full pl-10 pr-3 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"

              placeholder="you@example.com"

            />

          </div>

          {errors.email && (

            <motion.p

              initial={{ opacity: 0, y: -10 }}

              animate={{ opacity: 1, y: 0 }}

              className="mt-2 text-sm text-red-400"

            >

              {errors.email.message}

            </motion.p>

          )}

        </div>



        {/* Password */}

        <div>

          <div className="flex items-center justify-between mb-2">

            <label className="block text-sm font-medium text-gray-300">

              Password

            </label>

            <Link

              to="/forgot-password"

              className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"

            >

              Forgot password?

            </Link>

          </div>

          <div className="relative">

            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">

              <Lock className="h-5 w-5 text-gray-500" />

            </div>

            <input

              {...register('password', { required: 'Password is required' })}

              type={showPassword ? 'text' : 'password'}

              className="block w-full pl-10 pr-12 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"

              placeholder="••••••••"

            />

            <button

              type="button"

              onClick={() => setShowPassword(!showPassword)}

              className="absolute inset-y-0 right-0 pr-3 flex items-center"

            >

              {showPassword ? (

                <EyeOff className="h-5 w-5 text-gray-500 hover:text-gray-400" />

              ) : (

                <Eye className="h-5 w-5 text-gray-500 hover:text-gray-400" />

              )}

            </button>

          </div>

          {errors.password && (

            <motion.p

              initial={{ opacity: 0, y: -10 }}

              animate={{ opacity: 1, y: 0 }}

              className="mt-2 text-sm text-red-400"

            >

              {errors.password.message}

            </motion.p>

          )}

        </div>



        {/* Remember Me */}

        <div className="flex items-center">

          <input

            id="remember-me"

            name="remember-me"

            type="checkbox"

            className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-700 rounded bg-gray-800"

          />

          <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-300">

            Remember me

          </label>

        </div>



        {/* Submit Button */}

        <motion.button

          whileHover={{ scale: 1.02 }}

          whileTap={{ scale: 0.98 }}

          type="submit"

          disabled={loading}

          className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 transition-all duration-300"

        >

          {loading ? (

            <>

              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />

              Signing in...

            </>

          ) : (

            <>

              <Sparkles className="w-5 h-5" />

              Sign in to Revonex

            </>

          )}

        </motion.button>



        {/* Divider */}

        <div className="relative">

          <div className="absolute inset-0 flex items-center">

            <div className="w-full border-t border-gray-800" />

          </div>

          <div className="relative flex justify-center text-sm">

            <span className="px-2 bg-gray-900/30 text-gray-400">Or continue with</span>

          </div>

        </div>



        {/* Social Login */}

        <div className="grid grid-cols-1 gap-3">

          <button

            type="button"

            onClick={handleGoogleLogin}

            className="w-full inline-flex justify-center items-center gap-2 py-3 px-4 rounded-xl bg-gray-800/50 border border-gray-700 text-gray-300 hover:bg-gray-800 transition-colors duration-300"

          >

            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">

              <path d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 0 1-5.279-5.28 5.27 5.27 0 0 1 5.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 0 0-8.934 8.934 8.907 8.907 0 0 0 8.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z" />

            </svg>

            Google

          </button>

        </div>

      </form>



      {/* Sign Up Link */}

      <div className="mt-8 text-center">

        <p className="text-gray-400">

          New to Revonex?{' '}

          <Link to="/register" className="font-medium text-cyan-400 hover:text-cyan-300 transition-colors">

            Create an account

          </Link>

        </p>

      </div>

    </AuthLayout>

  );

};



export default Login;
