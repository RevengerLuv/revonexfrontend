// AuthModal.jsx - UPDATED VERSION
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, User, Mail, Lock, Key, AlertCircle, Sparkles, Zap, Crown } from 'lucide-react';
import { toast } from 'react-hot-toast';

// Theme configuration for different templates
const themes = {
  dark: {
    bg: 'from-gray-900 to-black',
    gradient: 'from-purple-600 to-pink-600',
    ring: 'focus:ring-purple-500',
    textColor: 'text-white',
    inputBg: 'bg-white/5',
    borderColor: 'border-white/10',
    icon: <Sparkles className="w-5 h-5 text-purple-400" />,
    iconBg: 'from-purple-600 to-pink-600'
  },
  bold: {
    bg: 'from-white to-gray-50',
    gradient: 'from-red-600 to-orange-600',
    ring: 'focus:ring-red-500',
    textColor: 'text-gray-900',
    inputBg: 'bg-gray-100',
    borderColor: 'border-gray-300',
    icon: <Zap className="w-5 h-5 text-white" />,
    iconBg: 'from-red-600 to-orange-600'
  },
  light: {
    bg: 'from-blue-50 to-white',
    gradient: 'from-blue-600 to-cyan-600',
    ring: 'focus:ring-blue-500',
    textColor: 'text-gray-900',
    inputBg: 'bg-white',
    borderColor: 'border-gray-300',
    icon: <Crown className="w-5 h-5 text-white" />,
    iconBg: 'from-blue-600 to-cyan-600'
  }
};

const AuthModal = ({ isOpen, onClose, onLoginSuccess, theme = 'dark' }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const currentTheme = themes[theme] || themes.dark;

  const validateForm = () => {
    if (!username.trim()) {
      toast.error('Username is required');
      return false;
    }

    if (username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return false;
    }

    if (email && !/\S+@\S+\.\S+/.test(email)) {
      toast.error('Please enter a valid email');
      return false;
    }

    if (!isLogin) {
      if (password && password.length < 6) {
        toast.error('Password must be at least 6 characters');
        return false;
      }

      if (password && confirmPassword && password !== confirmPassword) {
        toast.error('Passwords do not match');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Mock API call - replace with your actual authentication endpoint
      await new Promise(resolve => setTimeout(resolve, 1000));

      const userData = {
        id: Date.now(),
        username,
        email: email || null,
        name: username,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=random&color=fff`,
        role: 'User',
        isGuest: false,
        theme: theme,
        createdAt: new Date().toISOString()
      };

      // Save to localStorage
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('isAuthenticated', 'true');

      toast.success(isLogin ? `Welcome back, ${username}!` : `Account created, ${username}!`);
      onLoginSuccess(userData);
      onClose();
      resetForm();
    } catch (error) {
      toast.error(isLogin ? 'Login failed' : 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999]"
      />

      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className={`max-w-md w-full max-h-[90vh] overflow-y-auto bg-gradient-to-b ${currentTheme.bg} rounded-2xl shadow-2xl border ${currentTheme.borderColor}`}
        >
          <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${currentTheme.iconBg} flex items-center justify-center`}>
                  {currentTheme.icon}
                </div>
                <div>
                  <h2 className={`text-2xl font-bold ${currentTheme.textColor}`}>
                    {isLogin ? 'Welcome Back' : 'Create Account'}
                  </h2>
                  <p className="text-gray-500">
                    {isLogin ? 'Sign in to continue' : 'Join our community'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username - Required */}
              <div>
                <label className={`flex items-center gap-2 mb-2 text-sm font-medium ${currentTheme.textColor}`}>
                  <User className="w-4 h-4" />
                  Username *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  required
                  className={`w-full px-4 py-3 ${currentTheme.inputBg} border ${currentTheme.borderColor} rounded-lg ${currentTheme.textColor} placeholder-gray-500 focus:outline-none focus:ring-2 ${currentTheme.ring} transition-all`}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Required. At least 3 characters
                </p>
              </div>

              {/* Email - Optional */}
              <div>
                <label className={`flex items-center gap-2 mb-2 text-sm font-medium ${currentTheme.textColor}`}>
                  <Mail className="w-4 h-4" />
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email (optional)"
                  className={`w-full px-4 py-3 ${currentTheme.inputBg} border ${currentTheme.borderColor} rounded-lg ${currentTheme.textColor} placeholder-gray-500 focus:outline-none focus:ring-2 ${currentTheme.ring} transition-all`}
                />
                <p className="mt-1 text-xs text-gray-500">
                  Optional. Used for password recovery
                </p>
              </div>

              {/* Password - Optional */}
              <div>
                <label className={`flex items-center gap-2 mb-2 text-sm font-medium ${currentTheme.textColor}`}>
                  <Lock className="w-4 h-4" />
                  Password {isLogin ? '(Optional)' : '(Optional)'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLogin ? "Enter password (optional)" : "Create password (optional)"}
                  className={`w-full px-4 py-3 ${currentTheme.inputBg} border ${currentTheme.borderColor} rounded-lg ${currentTheme.textColor} placeholder-gray-500 focus:outline-none focus:ring-2 ${currentTheme.ring} transition-all`}
                />
                {!isLogin && (
                  <p className="mt-1 text-xs text-gray-500">
                    Optional. Leave blank for password-less login
                  </p>
                )}
              </div>

              {/* Confirm Password - Only for signup */}
              {!isLogin && (
                <div>
                  <label className={`flex items-center gap-2 mb-2 text-sm font-medium ${currentTheme.textColor}`}>
                    <Key className="w-4 h-4" />
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className={`w-full px-4 py-3 ${currentTheme.inputBg} border ${currentTheme.borderColor} rounded-lg ${currentTheme.textColor} placeholder-gray-500 focus:outline-none focus:ring-2 ${currentTheme.ring} transition-all`}
                  />
                </div>
              )}

              {/* Password Info */}
              {!isLogin && !password && (
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-800 font-medium">No Password Set</p>
                      <p className="text-xs text-yellow-600 mt-1">
                        You can login with just your username. For added security, consider setting a password.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !username.trim()}
                className={`w-full py-3.5 bg-gradient-to-r ${currentTheme.gradient} text-white rounded-lg font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2`}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    {isLogin ? 'Signing in...' : 'Creating account...'}
                  </>
                ) : (
                  <>
                    {isLogin ? 'Sign In' : 'Create Account'}
                  </>
                )}
              </button>

              {/* Switch Mode */}
              <div className="text-center pt-4 border-t border-gray-200 dark:border-white/10">
                <p className="text-gray-600 dark:text-gray-400">
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(!isLogin);
                      resetForm();
                    }}
                    className="text-blue-600 dark:text-purple-400 hover:underline font-medium"
                  >
                    {isLogin ? 'Sign Up' : 'Sign In'}
                  </button>
                </p>
              </div>
            </form>

            {/* Guest Info */}
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-white/10">
              <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                You need to sign in to add items to cart, make purchases, and access orders.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default AuthModal;