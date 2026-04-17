// AuthModal.jsx - Real API Authentication
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Mail, Lock, Key, AlertCircle, Sparkles, Zap, Crown, Eye, EyeOff, LogIn } from 'lucide-react';
import { toast } from 'react-hot-toast';
import apiService from '../services/api';

// ─── Theme configuration for different templates ─────────────────────────────
const themes = {
  dark: {
    overlay: 'bg-black/60',
    bg: 'bg-gray-900',
    card: 'bg-gray-800 border border-white/10',
    header: 'bg-gradient-to-r from-purple-600 to-pink-600',
    gradient: 'from-purple-600 to-pink-600',
    ring: 'focus:ring-2 focus:ring-purple-500',
    textPrimary: 'text-white',
    textSecondary: 'text-gray-400',
    inputBg: 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500',
    toggleBg: 'bg-gray-700',
    divider: 'border-white/10',
    link: 'text-purple-400 hover:text-purple-300',
    iconBg: 'from-purple-600 to-pink-600',
    icon: <Sparkles className="w-5 h-5 text-white" />,
    tabActive: 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow',
    tabInactive: 'text-gray-400 hover:text-white',
    googleBtn: 'bg-white/10 hover:bg-white/20 border border-white/20 text-white',
  },
  bold: {
    overlay: 'bg-black/60',
    bg: 'bg-white',
    card: 'bg-white border border-gray-200',
    header: 'bg-gradient-to-r from-red-600 to-orange-600',
    gradient: 'from-red-600 to-orange-600',
    ring: 'focus:ring-2 focus:ring-red-500',
    textPrimary: 'text-gray-900',
    textSecondary: 'text-gray-500',
    inputBg: 'bg-gray-100 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-red-500',
    toggleBg: 'bg-gray-100',
    divider: 'border-gray-200',
    link: 'text-red-600 hover:text-red-700',
    iconBg: 'from-red-600 to-orange-600',
    icon: <Zap className="w-5 h-5 text-white" />,
    tabActive: 'bg-gradient-to-r from-red-600 to-orange-600 text-white shadow',
    tabInactive: 'text-gray-500 hover:text-gray-800',
    googleBtn: 'bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700',
  },
  light: {
    overlay: 'bg-black/50',
    bg: 'bg-white',
    card: 'bg-white border border-gray-200',
    header: 'bg-gradient-to-r from-blue-600 to-cyan-600',
    gradient: 'from-blue-600 to-cyan-600',
    ring: 'focus:ring-2 focus:ring-blue-500',
    textPrimary: 'text-gray-900',
    textSecondary: 'text-gray-500',
    inputBg: 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500',
    toggleBg: 'bg-gray-100',
    divider: 'border-gray-200',
    link: 'text-blue-600 hover:text-blue-700',
    iconBg: 'from-blue-600 to-cyan-600',
    icon: <Crown className="w-5 h-5 text-white" />,
    tabActive: 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow',
    tabInactive: 'text-gray-500 hover:text-gray-800',
    googleBtn: 'bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700',
  },
  elegant: {
    overlay: 'bg-black/60',
    bg: 'bg-[#0f0f0f]',
    card: 'bg-[#1a1a1a] border border-amber-900/30',
    header: 'bg-gradient-to-r from-amber-600 to-yellow-500',
    gradient: 'from-amber-600 to-yellow-500',
    ring: 'focus:ring-2 focus:ring-amber-500',
    textPrimary: 'text-white',
    textSecondary: 'text-gray-400',
    inputBg: 'bg-[#262626] border-amber-900/40 text-white placeholder-gray-500 focus:border-amber-500',
    toggleBg: 'bg-[#262626]',
    divider: 'border-amber-900/30',
    link: 'text-amber-400 hover:text-amber-300',
    iconBg: 'from-amber-600 to-yellow-500',
    icon: <Crown className="w-5 h-5 text-white" />,
    tabActive: 'bg-gradient-to-r from-amber-600 to-yellow-500 text-white shadow',
    tabInactive: 'text-gray-400 hover:text-white',
    googleBtn: 'bg-white/5 hover:bg-white/10 border border-white/10 text-white',
  },
};

// ─── Helper ───────────────────────────────────────────────────────────────────
const getGoogleAuthUrl = (storeSlug) => {
  const base = process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com';
  if (storeSlug) {
    // Pass current origin so the backend redirects back here, not to production
    const returnUrl = encodeURIComponent(window.location.origin);
    return `${base}/api/store-auth/${storeSlug}/google?returnUrl=${returnUrl}`;
  }
  return `${base}/api/auth/google`;
};

// ─── PasswordInput ─────────────────────────────────────────────────────────
const PasswordInput = ({ value, onChange, placeholder, className, id }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`${className} pr-10`}
        autoComplete="current-password"
      />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
        tabIndex={-1}
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
};

// ─── AuthModal ────────────────────────────────────────────────────────────────
const AuthModal = ({ isOpen, onClose, onLoginSuccess, theme = 'dark', storeName = '', storeSlug = '' }) => {
  const isStoreAuth = !!storeSlug;
  const [tab, setTab] = useState('login'); // 'login' | 'register' | 'forgot'
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const t = themes[theme] || themes.dark;

  // ── Reset state when modal closes / tab switches ───────────────────────────
  const resetAll = () => {
    setApiError('');
    setLoginEmail(''); setLoginPassword('');
    setRegName(''); setRegEmail(''); setRegPassword(''); setRegConfirm('');
    setForgotEmail(''); setForgotSent(false);
  };

  const handleClose = () => { resetAll(); onClose(); };
  const switchTab = (next) => { setApiError(''); setTab(next); };

  // ─── LOGIN ────────────────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!loginEmail.trim()) { setApiError('Email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(loginEmail)) { setApiError('Enter a valid email address'); return; }
    if (!loginPassword) { setApiError('Password is required'); return; }

    setIsLoading(true);
    try {
      const endpoint = isStoreAuth
        ? `/api/store-auth/${storeSlug}/login`
        : '/api/auth/login';
      const response = await apiService.post(endpoint, {
        email: loginEmail.trim().toLowerCase(),
        password: loginPassword,
      });

      const data = response.data;
      const token = data.token || data.data?.token;
      const user = data.user || data.data?.customer;

      // Persist token + user with store-scoped keys if store auth
      if (isStoreAuth) {
        localStorage.setItem(`customer_token_${storeSlug}`, token);
        localStorage.setItem(`customer_user_${storeSlug}`, JSON.stringify(user));
      } else {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      }
      localStorage.setItem('isAuthenticated', 'true');

      toast.success(`Welcome back, ${user.name || user.email}! 👋`);
      onLoginSuccess(user, token);
      handleClose();
    } catch (err) {
      const msg = err?.message || err?.response?.data?.error || 'Login failed. Please try again.';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── REGISTER ─────────────────────────────────────────────────────────────
  const handleRegister = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!regName.trim()) { setApiError('Full name is required'); return; }
    if (regName.trim().length < 2) { setApiError('Name must be at least 2 characters'); return; }
    if (!regEmail.trim()) { setApiError('Email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(regEmail)) { setApiError('Enter a valid email address'); return; }
    if (!regPassword) { setApiError('Password is required'); return; }
    if (regPassword.length < 6) { setApiError('Password must be at least 6 characters'); return; }
    if (regPassword !== regConfirm) { setApiError('Passwords do not match'); return; }

    setIsLoading(true);
    try {
      const endpoint = isStoreAuth
        ? `/api/store-auth/${storeSlug}/signup`
        : '/api/auth/register';
      const response = await apiService.post(endpoint, {
        name: regName.trim(),
        email: regEmail.trim().toLowerCase(),
        password: regPassword,
      });

      const data = response.data;
      const token = data.token || data.data?.token;
      const user = data.user || data.data?.customer;

      // Persist token + user with store-scoped keys if store auth
      if (isStoreAuth) {
        localStorage.setItem(`customer_token_${storeSlug}`, token);
        localStorage.setItem(`customer_user_${storeSlug}`, JSON.stringify(user));
      } else {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
      }
      localStorage.setItem('isAuthenticated', 'true');

      toast.success(`Account created! Welcome, ${user.name}! 🎉`);
      onLoginSuccess(user, token);
      handleClose();
    } catch (err) {
      const msg = err?.message || err?.response?.data?.error || 'Registration failed. Please try again.';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── FORGOT PASSWORD ──────────────────────────────────────────────────────
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!forgotEmail.trim()) { setApiError('Email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(forgotEmail)) { setApiError('Enter a valid email address'); return; }

    setIsLoading(true);
    try {
      await apiService.post('/api/auth/forgot-password', {
        email: forgotEmail.trim().toLowerCase(),
      });
      setForgotSent(true);
      toast.success('Password reset link sent! Check your inbox.');
    } catch (err) {
      const msg = err?.message || 'Failed to send reset link. Please try again.';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── GOOGLE LOGIN ─────────────────────────────────────────────────────────
  const handleGoogleClick = async (e, url) => {
    e.preventDefault();
    setIsLoading(true);

    // Ping to wake up the server and prevent Render interstitial page
    const base = process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com';
    try {
      for (let i = 0; i < 5; i++) {
        try {
          const res = await fetch(`${base.replace(/\/+$/, '')}/api/auth/debug`);
          if (res.ok) {
            const text = await res.text();
            try {
              JSON.parse(text);
              break;
            } catch (err) { }
          }
        } catch (err) { }
        await new Promise(r => setTimeout(r, 2000));
      }
    } catch (err) { }

    window.location.href = url;
  };

  // ─── Shared input class ───────────────────────────────────────────────────
  const inputClass = `w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all ${t.inputBg} ${t.ring}`;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <>
        {/* Backdrop */}
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className={`fixed inset-0 z-[9998] ${t.overlay} backdrop-blur-sm`}
        />

        {/* Modal */}
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            key="modal"
            initial={{ scale: 0.92, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={e => e.stopPropagation()}
            className={`relative w-full max-w-md rounded-2xl shadow-2xl overflow-hidden ${t.card}`}
          >
            {/* ── Coloured header strip ─────────────────────────────────── */}
            <div className={`bg-gradient-to-r ${t.gradient} px-6 py-5 flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  {t.icon}
                </div>
                <div>
                  <p className="text-white/70 text-xs">
                    {storeName ? storeName : 'Store'}
                  </p>
                  <h2 className="text-white text-lg font-bold leading-tight">
                    {tab === 'login' && 'Sign In'}
                    {tab === 'register' && 'Create Account'}
                    {tab === 'forgot' && 'Reset Password'}
                  </h2>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="w-8 h-8 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto">

              {/* ── Tab switcher (only login / register) ──────────────── */}
              {tab !== 'forgot' && (
                <div className={`flex rounded-xl p-1 mb-6 ${t.toggleBg}`}>
                  {['login', 'register'].map(tabName => (
                    <button
                      key={tabName}
                      type="button"
                      onClick={() => switchTab(tabName)}
                      className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${tab === tabName ? t.tabActive : t.tabInactive}`}
                    >
                      {tabName === 'login' ? 'Sign In' : 'Sign Up'}
                    </button>
                  ))}
                </div>
              )}

              {/* ── API error banner ─────────────────────────────────── */}
              <AnimatePresence>
                {apiError && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="mb-4 flex items-start gap-2 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl"
                  >
                    <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-red-400 text-sm">{apiError}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ════════════════════════════════════════════════════════ */}
              {/* LOGIN FORM */}
              {/* ════════════════════════════════════════════════════════ */}
              {tab === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className={`flex items-center gap-1.5 mb-1.5 text-xs font-semibold uppercase tracking-wide ${t.textSecondary}`}>
                      <Mail className="w-3.5 h-3.5" /> Email
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={loginEmail}
                      onChange={e => setLoginEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={`flex items-center gap-1.5 mb-1.5 text-xs font-semibold uppercase tracking-wide ${t.textSecondary}`}>
                      <Lock className="w-3.5 h-3.5" /> Password
                    </label>
                    <PasswordInput
                      id="login-password"
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={inputClass}
                    />
                    <div className="text-right mt-1.5">
                      <button
                        type="button"
                        onClick={() => switchTab('forgot')}
                        className={`text-xs font-medium ${t.link} transition-colors`}
                      >
                        Forgot password?
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3.5 rounded-xl bg-gradient-to-r ${t.gradient} text-white font-bold text-sm disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-2`}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Signing in…
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        Sign In
                      </>
                    )}
                  </button>

                  {/* Google OAuth */}
                  <div className={`relative flex items-center gap-3 my-1`}>
                    <div className={`flex-1 border-t ${t.divider}`} />
                    <span className={`text-xs ${t.textSecondary}`}>or</span>
                    <div className={`flex-1 border-t ${t.divider}`} />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleGoogleClick(e, getGoogleAuthUrl(storeSlug))}
                    disabled={isLoading}
                    className={`flex items-center justify-center gap-3 w-full py-3 rounded-xl border text-sm font-medium transition-all ${t.googleBtn} disabled:opacity-50`}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Continue with Google
                  </button>

                  <p className={`text-center text-xs ${t.textSecondary}`}>
                    Don't have an account?{' '}
                    <button type="button" onClick={() => switchTab('register')} className={`font-semibold ${t.link}`}>
                      Sign Up
                    </button>
                  </p>
                </form>
              )}

              {/* ════════════════════════════════════════════════════════ */}
              {/* REGISTER FORM */}
              {/* ════════════════════════════════════════════════════════ */}
              {tab === 'register' && (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div>
                    <label className={`flex items-center gap-1.5 mb-1.5 text-xs font-semibold uppercase tracking-wide ${t.textSecondary}`}>
                      <User className="w-3.5 h-3.5" /> Full Name
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                      placeholder="John Doe"
                      required
                      autoComplete="name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={`flex items-center gap-1.5 mb-1.5 text-xs font-semibold uppercase tracking-wide ${t.textSecondary}`}>
                      <Mail className="w-3.5 h-3.5" /> Email
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="your@email.com"
                      required
                      autoComplete="email"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={`flex items-center gap-1.5 mb-1.5 text-xs font-semibold uppercase tracking-wide ${t.textSecondary}`}>
                      <Lock className="w-3.5 h-3.5" /> Password
                    </label>
                    <PasswordInput
                      id="reg-password"
                      value={regPassword}
                      onChange={e => setRegPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={`flex items-center gap-1.5 mb-1.5 text-xs font-semibold uppercase tracking-wide ${t.textSecondary}`}>
                      <Key className="w-3.5 h-3.5" /> Confirm Password
                    </label>
                    <PasswordInput
                      id="reg-confirm"
                      value={regConfirm}
                      onChange={e => setRegConfirm(e.target.value)}
                      placeholder="Repeat password"
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full py-3.5 rounded-xl bg-gradient-to-r ${t.gradient} text-white font-bold text-sm disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-2`}
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Creating account…
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Create Account
                      </>
                    )}
                  </button>

                  {/* Google OAuth */}
                  <div className={`relative flex items-center gap-3 my-1`}>
                    <div className={`flex-1 border-t ${t.divider}`} />
                    <span className={`text-xs ${t.textSecondary}`}>or</span>
                    <div className={`flex-1 border-t ${t.divider}`} />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleGoogleClick(e, getGoogleAuthUrl(storeSlug))}
                    disabled={isLoading}
                    className={`flex items-center justify-center gap-3 w-full py-3 rounded-xl border text-sm font-medium transition-all ${t.googleBtn} disabled:opacity-50`}
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    Continue with Google
                  </button>

                  <p className={`text-center text-xs ${t.textSecondary}`}>
                    Already have an account?{' '}
                    <button type="button" onClick={() => switchTab('login')} className={`font-semibold ${t.link}`}>
                      Sign In
                    </button>
                  </p>
                </form>
              )}

              {/* ════════════════════════════════════════════════════════ */}
              {/* FORGOT PASSWORD */}
              {/* ════════════════════════════════════════════════════════ */}
              {tab === 'forgot' && (
                <div>
                  {forgotSent ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-4"
                    >
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center mx-auto mb-4`}>
                        <Mail className="w-8 h-8 text-white" />
                      </div>
                      <h3 className={`text-lg font-bold mb-2 ${t.textPrimary}`}>Check your inbox</h3>
                      <p className={`text-sm ${t.textSecondary} mb-6`}>
                        We sent a password reset link to <strong>{forgotEmail}</strong>.
                        It expires in 1 hour.
                      </p>
                      <button
                        type="button"
                        onClick={() => { setForgotSent(false); switchTab('login'); }}
                        className={`text-sm font-semibold ${t.link}`}
                      >
                        ← Back to Sign In
                      </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                      <p className={`text-sm ${t.textSecondary} mb-2`}>
                        Enter your account email and we'll send you a link to reset your password.
                      </p>
                      <div>
                        <label className={`flex items-center gap-1.5 mb-1.5 text-xs font-semibold uppercase tracking-wide ${t.textSecondary}`}>
                          <Mail className="w-3.5 h-3.5" /> Email
                        </label>
                        <input
                          id="forgot-email"
                          type="email"
                          value={forgotEmail}
                          onChange={e => setForgotEmail(e.target.value)}
                          placeholder="your@email.com"
                          required
                          autoComplete="email"
                          className={inputClass}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className={`w-full py-3.5 rounded-xl bg-gradient-to-r ${t.gradient} text-white font-bold text-sm disabled:opacity-60 disabled:cursor-not-allowed hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2`}
                      >
                        {isLoading ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Sending…
                          </>
                        ) : (
                          'Send Reset Link'
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => switchTab('login')}
                        className={`block w-full text-center text-sm font-medium ${t.link} mt-2`}
                      >
                        ← Back to Sign In
                      </button>
                    </form>
                  )}
                </div>
              )}

            </div>

            {/* Footer note */}
            <div className={`px-6 py-3 border-t ${t.divider}`}>
              <p className={`text-xs text-center ${t.textSecondary}`}>
                Sign in to shop, track orders, and access your downloads.
              </p>
            </div>
          </motion.div>
        </div>
      </>
    </AnimatePresence>
  );
};

export default AuthModal;
