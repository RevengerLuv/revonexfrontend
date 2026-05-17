import React, { useState } from 'react';

import { Link, useNavigate, useLocation } from 'react-router-dom';

import { useForm } from 'react-hook-form';

import { toast } from 'react-hot-toast';

import api from '../../services/api';

import { useAuth } from '../../contexts/AuthContext';

import { motion } from 'framer-motion';

import { Eye, EyeOff, User, Mail, Lock, CheckCircle, AlertCircle } from 'lucide-react';



const Register = () => {

  const { register: formRegister, handleSubmit, formState: { errors }, watch, trigger } = useForm({

    mode: 'onChange',

  });

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordStrength, setPasswordStrength] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();
  const { checkAuth } = useAuth();



  const password = watch('password', '');



  const calculatePasswordStrength = (pwd) => {

    let strength = 0;

    if (pwd.length >= 6) strength += 1;

    if (pwd.length >= 8) strength += 1;

    if (/[A-Z]/.test(pwd)) strength += 1;

    if (/[0-9]/.test(pwd)) strength += 1;

    if (/[^A-Za-z0-9]/.test(pwd)) strength += 1;

    return Math.min(strength, 5);

  };



  const onPasswordChange = (e) => {

    const pwd = e.target.value;

    setPasswordStrength(calculatePasswordStrength(pwd));

  };



  const getPasswordStrengthColor = (strength) => {

    if (strength <= 1) return 'bg-red-500';

    if (strength <= 3) return 'bg-yellow-500';

    return 'bg-green-500';

  };



  const getPasswordStrengthText = (strength) => {

    if (strength <= 1) return 'Very Weak';

    if (strength === 2) return 'Weak';

    if (strength === 3) return 'Fair';

    if (strength === 4) return 'Strong';

    return 'Very Strong';

  };



  const onSubmit = async (data) => {
    setLoading(true);

    try {
      console.log('Attempting registration for:', data.email);

      const response = await api.post('/api/auth/register', {
        name: data.name,
        email: data.email,
        password: data.password
      });

      const result = response.data;
      console.log('Registration response:', result);

      // Store token and user data
      const token = result?.data?.accessToken || result?.data?.token || result?.accessToken || result?.token;
      const user = result?.data?.user || result?.user;

      if (!token || !user) {
        throw new Error('Invalid response from server');
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      window.__auth_token = token;
      window.__auth_user = user;

      // Update auth context state to reflect the new login
      checkAuth();

      toast.success('Registration successful! Welcome to Revonex! 🎉', {
        style: { background: '#10b981', color: '#ffffff' },
        icon: '🎉',
      });

      // Check for plan params
      const searchParams = new URLSearchParams(location.search);
      const plan = searchParams.get('plan');
      const billing = searchParams.get('billing');
      const price = searchParams.get('price');

      // Small delay for better UX
      setTimeout(() => {
        if (plan) {
          navigate(`/subscription-checkout?plan=${plan}&billing=${billing || 'monthly'}&price=${price}`);
        } else {
          navigate('/dashboard');
        }
      }, 500);

    } catch (error) {
      console.error('Registration error:', error);

      // More specific error messages
      if (error.message?.includes('Failed to fetch')) {
        toast.error('Cannot connect to server. Please check if the server is running.', {
          style: { background: '#ef4444', color: '#ffffff' },
        });
      } else if (error.message?.includes('already exists')) {
        toast.error('An account with this email already exists. Please login instead.', {
          style: { background: '#f59e0b', color: '#ffffff' },
        });
      } else {
        toast.error(error.message || 'Registration failed. Please try again.', {
          style: { background: '#ef4444', color: '#ffffff' },
        });
      }
    } finally {
      setLoading(false);
    }
  };



  const handleGoogleLogin = async () => {
    setLoading(true);
    const backendUrl = process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com';

    try {
      for (let i = 0; i < 5; i++) {
        try {
          const res = await fetch(`${backendUrl.replace(/\/+$/, '')}/api/auth/debug`);
          if (res.ok) {
            const text = await res.text();
            try {
              JSON.parse(text);
              break;
            } catch (e) { }
          }
        } catch (e) { }
        await new Promise(r => setTimeout(r, 2000));
      }
    } catch (error) {
      console.log('Backend wake up error:', error);
    }

    window.location.href = `${backendUrl.replace(/\/+$/, '')}/api/auth/google`;
  };



  const inputClasses = "w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200";



  return (

    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">

      {/* Animated Background Particles */}

      <div className="absolute inset-0 overflow-hidden">

        {[...Array(20)].map((_, i) => (

          <motion.div

            key={i}

            className="absolute w-1 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"

            initial={{

              x: Math.random() * window.innerWidth,

              y: Math.random() * window.innerHeight,

            }}

            animate={{

              y: [0, -20, 0],

              x: [0, Math.random() * 10 - 5, 0],

            }}

            transition={{

              duration: 2 + Math.random() * 2,

              repeat: Infinity,

              delay: Math.random() * 2,

            }}

          />

        ))}

      </div>



      <div className="relative z-10 w-full max-w-md">

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ duration: 0.5 }}

          className="text-center mb-8"

        >

          <Link to="/" className="inline-flex items-center gap-3 mb-6">

            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">

              <span className="text-2xl">𖤐</span>

            </div>

            <span className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">

              Revonex

            </span>

          </Link>

          <h2 className="text-3xl font-bold mb-2 text-white">Join Revonex</h2>

          <p className="text-gray-400">Create your account and start building your online store</p>

        </motion.div>



        <motion.div

          initial={{ opacity: 0, scale: 0.95 }}

          animate={{ opacity: 1, scale: 1 }}

          transition={{ duration: 0.5, delay: 0.1 }}

          className="bg-gray-900/30 backdrop-blur-lg border border-gray-800 rounded-2xl p-8"

        >

          {/* Social Login Buttons */}

          <div className="space-y-4 mb-8">

            <button

              onClick={handleGoogleLogin}

              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white text-gray-800 rounded-xl hover:bg-gray-100 transition-colors duration-200 font-medium"

            >

              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />

              Continue with Google

            </button>



            <div className="relative">

              <div className="absolute inset-0 flex items-center">

                <div className="w-full border-t border-gray-700"></div>

              </div>

              <div className="relative flex justify-center text-sm">

                <span className="px-2 bg-gray-900/30 text-gray-400">Or continue with email</span>

              </div>

            </div>

          </div>



          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>

            {/* Name Field */}

            <div>

              <label className="block text-sm font-medium text-gray-300 mb-2">

                Full Name

              </label>

              <div className="relative">

                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                  <User size={20} />

                </div>

                <input

                  {...formRegister('name', {

                    required: 'Name is required',

                    minLength: {

                      value: 2,

                      message: 'Name must be at least 2 characters'

                    }

                  })}

                  type="text"

                  className={`${inputClasses} pl-10`}

                  placeholder="Enter your full name"

                  onBlur={() => trigger('name')}

                />

              </div>

              {errors.name && (

                <motion.p

                  initial={{ opacity: 0, y: -10 }}

                  animate={{ opacity: 1, y: 0 }}

                  className="flex items-center gap-2 text-red-400 text-sm mt-2"

                >

                  <AlertCircle size={16} />

                  {errors.name.message}

                </motion.p>

              )}

            </div>



            {/* Email Field */}

            <div>

              <label className="block text-sm font-medium text-gray-300 mb-2">

                Email Address

              </label>

              <div className="relative">

                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                  <Mail size={20} />

                </div>

                <input

                  {...formRegister('email', {

                    required: 'Email is required',

                    pattern: {

                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,

                      message: 'Invalid email address'

                    }

                  })}

                  type="email"

                  className={`${inputClasses} pl-10`}

                  placeholder="Enter your email"

                  onBlur={() => trigger('email')}

                />

              </div>

              {errors.email && (

                <motion.p

                  initial={{ opacity: 0, y: -10 }}

                  animate={{ opacity: 1, y: 0 }}

                  className="flex items-center gap-2 text-red-400 text-sm mt-2"

                >

                  <AlertCircle size={16} />

                  {errors.email.message}

                </motion.p>

              )}

            </div>



            {/* Password Field */}

            <div>

              <label className="block text-sm font-medium text-gray-300 mb-2">

                Password

              </label>

              <div className="relative">

                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                  <Lock size={20} />

                </div>

                <input

                  {...formRegister('password', {

                    required: 'Password is required',

                    minLength: {

                      value: 6,

                      message: 'Password must be at least 6 characters'

                    },

                    onChange: onPasswordChange

                  })}

                  type={showPassword ? "text" : "password"}

                  className={`${inputClasses} pl-10 pr-10`}

                  placeholder="Create a strong password"

                />

                <button

                  type="button"

                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"

                  onClick={() => setShowPassword(!showPassword)}

                >

                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}

                </button>

              </div>



              {/* Password Strength Indicator */}

              {password && (

                <motion.div

                  initial={{ opacity: 0, height: 0 }}

                  animate={{ opacity: 1, height: 'auto' }}

                  className="mt-3"

                >

                  <div className="flex items-center justify-between mb-1">

                    <span className="text-sm text-gray-400">Password strength:</span>

                    <span className={`text-sm font-medium ${passwordStrength <= 2 ? 'text-red-400' :

                      passwordStrength <= 3 ? 'text-yellow-400' :

                        'text-green-400'

                      }`}>

                      {getPasswordStrengthText(passwordStrength)}

                    </span>

                  </div>

                  <div className="h-2 bg-gray-700 rounded-full overflow-hidden">

                    <motion.div

                      className={`h-full ${getPasswordStrengthColor(passwordStrength)}`}

                      initial={{ width: 0 }}

                      animate={{ width: `${passwordStrength * 20}%` }}

                      transition={{ duration: 0.3 }}

                    />

                  </div>

                </motion.div>

              )}



              {errors.password && (

                <motion.p

                  initial={{ opacity: 0, y: -10 }}

                  animate={{ opacity: 1, y: 0 }}

                  className="flex items-center gap-2 text-red-400 text-sm mt-2"

                >

                  <AlertCircle size={16} />

                  {errors.password.message}

                </motion.p>

              )}

            </div>



            {/* Confirm Password Field */}

            <div>

              <label className="block text-sm font-medium text-gray-300 mb-2">

                Confirm Password

              </label>

              <div className="relative">

                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                  <Lock size={20} />

                </div>

                <input

                  {...formRegister('confirmPassword', {

                    required: 'Please confirm your password',

                    validate: value => value === password || 'Passwords do not match'

                  })}

                  type={showConfirmPassword ? "text" : "password"}

                  className={`${inputClasses} pl-10 pr-10`}

                  placeholder="Confirm your password"

                />

                <button

                  type="button"

                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"

                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}

                >

                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}

                </button>

              </div>

              {errors.confirmPassword && (

                <motion.p

                  initial={{ opacity: 0, y: -10 }}

                  animate={{ opacity: 1, y: 0 }}

                  className="flex items-center gap-2 text-red-400 text-sm mt-2"

                >

                  <AlertCircle size={16} />

                  {errors.confirmPassword.message}

                </motion.p>

              )}

            </div>



            {/* Terms Checkbox */}

            <div className="flex items-start space-x-3">

              <div className="flex items-center h-5">

                <input

                  id="terms"

                  {...formRegister('terms', {

                    required: 'You must accept the terms and conditions'

                  })}

                  type="checkbox"

                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-600 rounded bg-gray-800"

                />

              </div>

              <label htmlFor="terms" className="text-sm text-gray-300">

                I agree to the{' '}

                <a href="/terms" className="text-purple-400 hover:text-purple-300 hover:underline">

                  Terms of Service

                </a>{' '}

                and{' '}

                <a href="/privacy" className="text-purple-400 hover:text-purple-300 hover:underline">

                  Privacy Policy

                </a>

              </label>

            </div>

            {errors.terms && (

              <motion.p

                initial={{ opacity: 0, y: -10 }}

                animate={{ opacity: 1, y: 0 }}

                className="flex items-center gap-2 text-red-400 text-sm"

              >

                <AlertCircle size={16} />

                {errors.terms.message}

              </motion.p>

            )}



            {/* Submit Button */}

            <motion.button

              whileHover={{ scale: 1.02 }}

              whileTap={{ scale: 0.98 }}

              type="submit"

              disabled={loading}

              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-xl hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"

            >

              {loading ? (

                <span className="flex items-center justify-center gap-2">

                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>

                  Creating Account...

                </span>

              ) : (

                'Create Account'

              )}

            </motion.button>

          </form>



          {/* Login Link */}

          <div className="mt-8 text-center">

            <p className="text-gray-400">

              Already have an account?{' '}

              <Link

                to="/login"

                className="text-purple-400 hover:text-purple-300 font-medium hover:underline transition-colors"

              >

                Sign in here

              </Link>

            </p>

          </div>

        </motion.div>



        {/* Benefits Section */}

        <motion.div

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          transition={{ delay: 0.3 }}

          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"

        >

          {[

            { icon: '𖤐', text: 'No coding required' },

            { icon: '🛍️', text: 'Start selling instantly' },

            { icon: '🔒', text: 'Secure payment processing' }

          ].map((benefit, index) => (

            <div

              key={index}

              className="flex items-center gap-3 p-3 bg-gray-800/30 rounded-xl border border-gray-700"

            >

              <span className="text-xl">{benefit.icon}</span>

              <span className="text-sm text-gray-300">{benefit.text}</span>

            </div>

          ))}

        </motion.div>
      </div>
    </div>
  );
};
export default Register;
