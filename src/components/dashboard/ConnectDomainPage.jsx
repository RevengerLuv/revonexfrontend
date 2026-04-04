/**
 * ConnectDomainPage — Connect Existing Domain Feature
 * 
 * Standalone page accessible from Dashboard sidebar under Settings → Connect Domain.
 * Manages the full lifecycle: input → DNS instructions → verification → active status.
 * 
 * This is SEPARATE from CustomDomainPage.jsx which handles domain purchasing.
 */
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import {
  Globe, Shield, CheckCircle, XCircle, AlertCircle,
  RefreshCw, ExternalLink, Zap, Lock, Copy, Check,
  ArrowRight, Info, Server, Link2, Trash2, Clock,
  ChevronDown, ChevronUp, Wifi, ShieldCheck, Loader
} from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

// ─── Copy Button Component ────────────────────────────────────────
const CopyButton = ({ value, label }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label || 'Value'} copied!`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea');
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className="ml-2 p-1.5 rounded-lg bg-gray-700/50 hover:bg-gray-600/50 transition-all duration-200 group"
      title={`Copy ${label || 'value'}`}
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-green-400" />
      ) : (
        <Copy className="w-3.5 h-3.5 text-gray-400 group-hover:text-white" />
      )}
    </button>
  );
};

// ─── DNS Record Card ──────────────────────────────────────────────
const DNSRecordCard = ({ type, host, value, description }) => (
  <div className="bg-gray-800/40 border border-gray-700/40 rounded-xl p-4 space-y-3">
    <div className="grid grid-cols-3 gap-3">
      <div>
        <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">Type</div>
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 bg-purple-500/20 text-purple-300 text-xs font-bold rounded">
            {type}
          </span>
        </div>
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">Host / Name</div>
        <div className="flex items-center">
          <code className="text-sm text-white font-mono bg-gray-900/60 px-2 py-0.5 rounded">{host}</code>
          <CopyButton value={host} label="Host" />
        </div>
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-wider text-gray-500 mb-1">Value / Target</div>
        <div className="flex items-center">
          <code className="text-sm text-emerald-300 font-mono bg-gray-900/60 px-2 py-0.5 rounded truncate max-w-[200px]">{value}</code>
          <CopyButton value={value} label="Value" />
        </div>
      </div>
    </div>
    <p className="text-xs text-gray-400 leading-relaxed">{description}</p>
  </div>
);

// ─── Status Badge ─────────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  const config = {
    pending: {
      color: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-300',
      icon: Clock,
      label: 'Awaiting DNS Configuration',
      pulse: true
    },
    active: {
      color: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 text-emerald-300',
      icon: CheckCircle,
      label: 'Connected & Active',
      pulse: false
    },
    failed: {
      color: 'from-red-500/20 to-red-600/10 border-red-500/30 text-red-300',
      icon: XCircle,
      label: 'Connection Failed',
      pulse: false
    }
  };

  const c = config[status] || config.pending;
  const Icon = c.icon;

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r ${c.color} border text-sm font-medium`}>
      {c.pulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
        </span>
      )}
      <Icon className="w-3.5 h-3.5" />
      {c.label}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────
const ConnectDomainPage = ({ store }) => {
  const { user } = useAuth();
  const [domainInput, setDomainInput] = useState('');
  const [domainData, setDomainData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [activeInstructionTab, setActiveInstructionTab] = useState('cname');
  const [instructionsExpanded, setInstructionsExpanded] = useState(true);
  const [inputError, setInputError] = useState('');

  const storeId = store?._id || store?.id;
  const token = localStorage.getItem('token');

  const headers = { Authorization: `Bearer ${token}` };

  // ─── Fetch current domain status ──────────────────────────────
  const fetchStatus = useCallback(async () => {
    if (!storeId || !token) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_URL}/api/domains/status?storeId=${storeId}`,
        { headers }
      );
      if (res.data.success) {
        setDomainData(res.data.data);
        // Auto-expand instructions if pending, collapse if active
        if (res.data.data.status === 'active') {
          setInstructionsExpanded(false);
        }
      }
    } catch (err) {
      console.error('Failed to fetch domain status:', err);
    } finally {
      setLoading(false);
    }
  }, [storeId, token]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // ─── Client-side domain validation ────────────────────────────
  const validateDomainInput = (value) => {
    if (!value.trim()) {
      setInputError('');
      return false;
    }

    // Strip protocol and path for validation
    let clean = value.trim().toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/:[\d]+$/, '');

    if (clean.startsWith('www.')) clean = clean.substring(4);

    if (!clean.includes('.')) {
      setInputError('Please enter a full domain name (e.g., mystore.com)');
      return false;
    }

    if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(clean)) {
      setInputError('IP addresses are not accepted. Please enter a domain name.');
      return false;
    }

    if (clean === 'localhost' || clean.endsWith('.localhost')) {
      setInputError('Localhost is not a valid domain.');
      return false;
    }

    if (clean === 'revonex.store' || clean.endsWith('.revonex.store')) {
      setInputError('You cannot connect a revonex.store subdomain. This is your default store address.');
      return false;
    }

    if (clean.length > 253) {
      setInputError('Domain name is too long.');
      return false;
    }

    setInputError('');
    return true;
  };

  // ─── Connect domain handler ───────────────────────────────────
  const handleConnect = async () => {
    if (!validateDomainInput(domainInput)) return;
    if (!storeId) {
      toast.error('No store selected. Please select a store first.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post(
        `${API_URL}/api/domains/connect`,
        { domain: domainInput.trim(), storeId },
        { headers }
      );

      if (res.data.success) {
        toast.success('Domain submitted! Now configure your DNS records.');
        setDomainInput('');
        setDomainData({
          domain: res.data.data.domain,
          status: 'pending',
          submittedAt: res.data.data.submittedAt,
          dnsInstructions: res.data.data.dnsInstructions
        });
        setInstructionsExpanded(true);
      } else {
        toast.error(res.data.error || 'Failed to connect domain.');
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to connect domain. Please try again.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Verify domain handler ────────────────────────────────────
  const handleVerify = async () => {
    if (!storeId) return;
    setVerifying(true);
    try {
      const res = await axios.post(
        `${API_URL}/api/domains/verify`,
        { storeId },
        { headers }
      );

      if (res.data.success) {
        toast.success(res.data.message);
        await fetchStatus();
      } else {
        toast.error(res.data.message || 'Verification failed.');
        // Still refresh to show latest status
        await fetchStatus();
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Verification failed. Please try again.';
      toast.error(msg);
    } finally {
      setVerifying(false);
    }
  };

  // ─── Disconnect domain handler ────────────────────────────────
  const handleDisconnect = async () => {
    if (!storeId) return;

    const confirmed = window.confirm(
      `Are you sure you want to disconnect "${domainData?.domain}"? Your store will only be accessible via ${store?.storeSlug}.revonex.store.`
    );
    if (!confirmed) return;

    setDisconnecting(true);
    try {
      const res = await axios.delete(
        `${API_URL}/api/domains/disconnect`,
        { headers, data: { storeId } }
      );

      if (res.data.success) {
        toast.success(res.data.message);
        setDomainData(null);
        setInstructionsExpanded(true);
      } else {
        toast.error(res.data.error || 'Failed to disconnect domain.');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to disconnect domain.');
    } finally {
      setDisconnecting(false);
    }
  };

  // ─── Loading state ────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader className="w-8 h-8 text-purple-400 animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Loading domain settings...</p>
        </div>
      </div>
    );
  }

  const hasDomain = domainData?.domain && domainData?.status;
  const isActive = domainData?.status === 'active';
  const isPending = domainData?.status === 'pending';
  const isFailed = domainData?.status === 'failed';

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20">
              <Globe className="w-6 h-6 text-purple-400" />
            </div>
            Connect Your Domain
          </h1>
          <p className="text-gray-400 mt-1 text-sm">
            Use your own domain (e.g., mystore.com) to serve your Revonex store.
          </p>
        </div>

        {hasDomain && (
          <button
            onClick={fetchStatus}
            className="p-2 rounded-lg bg-gray-800/50 border border-gray-700/50 hover:bg-gray-700/50 transition-colors"
            title="Refresh status"
          >
            <RefreshCw className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </div>

      {/* ── Current Store URL Info ──────────────────────────────── */}
      <div className="bg-gradient-to-r from-gray-800/30 to-gray-900/30 border border-gray-700/30 rounded-xl p-4 flex items-center gap-3">
        <Link2 className="w-4 h-4 text-gray-500 flex-shrink-0" />
        <div className="text-sm">
          <span className="text-gray-400">Current store URL: </span>
          <a
            href={`https://${store?.storeSlug}.revonex.store`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 font-mono transition-colors"
          >
            {store?.storeSlug}.revonex.store
            <ExternalLink className="w-3 h-3 inline ml-1 opacity-60" />
          </a>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* STATE: No domain connected — show input form              */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {!hasDomain && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-gray-900/50 via-gray-900/30 to-gray-800/20 border border-gray-700/40 rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 mt-0.5">
              <Info className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm">How it works</h3>
              <p className="text-gray-400 text-xs mt-1 leading-relaxed">
                Enter the domain you already own. We'll give you DNS records to add at your registrar 
                (GoDaddy, Namecheap, Cloudflare, etc.). Once DNS propagates, click Verify and your domain goes live.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Your Domain
            </label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={domainInput}
                  onChange={(e) => {
                    setDomainInput(e.target.value);
                    if (e.target.value) validateDomainInput(e.target.value);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleConnect()}
                  placeholder="mystore.com"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900/60 border border-gray-700/50 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/20 transition-all font-mono"
                  id="domain-input"
                />
              </div>
              <button
                onClick={handleConnect}
                disabled={submitting || !domainInput.trim() || !!inputError}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                id="connect-domain-btn"
              >
                {submitting ? (
                  <Loader className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                Connect
              </button>
            </div>
            <AnimatePresence>
              {inputError && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-red-400 text-xs mt-2 flex items-center gap-1"
                >
                  <AlertCircle className="w-3 h-3" />
                  {inputError}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* STATE: Domain connected — show status + instructions       */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {hasDomain && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Status Card */}
          <div className="bg-gradient-to-br from-gray-900/50 via-gray-900/30 to-gray-800/20 border border-gray-700/40 rounded-2xl p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <StatusBadge status={domainData.status} />
                <div>
                  <h2 className="text-xl font-bold text-white font-mono">
                    {domainData.domain}
                  </h2>
                  {domainData.submittedAt && isPending && (
                    <p className="text-xs text-gray-500 mt-1">
                      Submitted {new Date(domainData.submittedAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  )}
                  {domainData.verifiedAt && isActive && (
                    <p className="text-xs text-gray-500 mt-1">
                      Verified {new Date(domainData.verifiedAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric'
                      })}
                    </p>
                  )}
                </div>

                {/* Active: show live link */}
                {isActive && (
                  <a
                    href={`https://${domainData.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Visit {domainData.domain}
                  </a>
                )}
              </div>

              <div className="flex gap-2">
                {/* Verify button for pending/failed */}
                {(isPending || isFailed) && (
                  <button
                    onClick={handleVerify}
                    disabled={verifying}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-40 flex items-center gap-2"
                    id="verify-domain-btn"
                  >
                    {verifying ? (
                      <Loader className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    {verifying ? 'Verifying...' : 'Verify Now'}
                  </button>
                )}

                {/* Disconnect button — always visible */}
                <button
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-semibold rounded-xl hover:bg-red-500/20 transition-all disabled:opacity-40 flex items-center gap-2"
                  id="disconnect-domain-btn"
                >
                  {disconnecting ? (
                    <Loader className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  {disconnecting ? 'Removing...' : 'Remove'}
                </button>
              </div>
            </div>

            {/* Active: SSL status */}
            {isActive && (
              <div className="mt-4 pt-4 border-t border-gray-700/30 flex items-center gap-6">
                <div className="flex items-center gap-2 text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-gray-300">SSL Certificate</span>
                  <span className="text-emerald-400 font-medium">
                    {domainData.ssl?.active ? 'Active' : 'Pending Setup'}
                  </span>
                </div>
                {domainData.ssl?.expiresAt && (
                  <div className="text-xs text-gray-500">
                    Expires {new Date(domainData.ssl.expiresAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            )}

            {/* Pending: propagation notice */}
            {isPending && (
              <div className="mt-4 pt-4 border-t border-gray-700/30">
                <div className="flex items-start gap-2 text-xs text-amber-300/80 bg-amber-500/5 border border-amber-500/10 rounded-lg p-3">
                  <Clock className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                  <span>
                    DNS changes can take <strong>up to 48 hours</strong> to propagate globally. 
                    You can click "Verify Now" as many times as you'd like while waiting (max 5 per hour).
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ── DNS Instructions (collapsible) ─────────────────── */}
          {(isPending || isFailed) && domainData.dnsInstructions && (
            <div className="bg-gradient-to-br from-gray-900/50 via-gray-900/30 to-gray-800/20 border border-gray-700/40 rounded-2xl overflow-hidden">
              {/* Collapse header */}
              <button
                onClick={() => setInstructionsExpanded(!instructionsExpanded)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-800/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Server className="w-5 h-5 text-purple-400" />
                  <div>
                    <h3 className="text-white font-semibold text-sm">DNS Configuration Instructions</h3>
                    <p className="text-gray-500 text-xs">Add these records at your domain registrar</p>
                  </div>
                </div>
                {instructionsExpanded ? (
                  <ChevronUp className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {instructionsExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 space-y-4">
                      {/* Tab selector */}
                      <div className="flex gap-1 bg-gray-800/40 p-1 rounded-lg w-fit">
                        <button
                          onClick={() => setActiveInstructionTab('cname')}
                          className={`px-4 py-2 rounded-md text-xs font-semibold transition-all ${
                            activeInstructionTab === 'cname'
                              ? 'bg-purple-600/30 text-purple-300 border border-purple-500/30'
                              : 'text-gray-400 hover:text-gray-300'
                          }`}
                        >
                          CNAME Record (Recommended)
                        </button>
                        <button
                          onClick={() => setActiveInstructionTab('a')}
                          className={`px-4 py-2 rounded-md text-xs font-semibold transition-all ${
                            activeInstructionTab === 'a'
                              ? 'bg-purple-600/30 text-purple-300 border border-purple-500/30'
                              : 'text-gray-400 hover:text-gray-300'
                          }`}
                        >
                          A Record (Root Domain)
                        </button>
                      </div>

                      {/* CNAME instructions */}
                      {activeInstructionTab === 'cname' && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="space-y-3"
                        >
                          <DNSRecordCard
                            type="CNAME"
                            host="www"
                            value={domainData.dnsInstructions.cnameRecord.value}
                            description={`This makes www.${domainData.domain} point to your Revonex store. CNAME is recommended because it automatically follows server IP changes.`}
                          />
                          <div className="flex items-start gap-2 text-xs text-blue-300/70 bg-blue-500/5 border border-blue-500/10 rounded-lg p-3">
                            <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                            <span>
                              CNAME records only work for subdomains (e.g., www.{domainData.domain}). 
                              To make the root domain ({domainData.domain}) work too, add an A record as well, 
                              or set up a redirect at your registrar from the root to www.
                            </span>
                          </div>
                        </motion.div>
                      )}

                      {/* A record instructions */}
                      {activeInstructionTab === 'a' && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="space-y-3"
                        >
                          <DNSRecordCard
                            type="A"
                            host="@"
                            value={domainData.dnsInstructions.aRecord.value}
                            description={`This makes ${domainData.domain} (without www) point directly to Revonex's server IP. Note: if our server IP changes in the future, you may need to update this record.`}
                          />
                          <div className="flex items-start gap-2 text-xs text-amber-300/70 bg-amber-500/5 border border-amber-500/10 rounded-lg p-3">
                            <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                            <span>
                              For the best setup, configure <strong>both</strong> the A record (for {domainData.domain}) 
                              and the CNAME record (for www.{domainData.domain}). This ensures your site works 
                              with or without "www".
                            </span>
                          </div>
                        </motion.div>
                      )}

                      {/* Step-by-step guide */}
                      <div className="bg-gray-800/30 border border-gray-700/30 rounded-xl p-4 mt-4">
                        <h4 className="text-white text-sm font-semibold mb-3 flex items-center gap-2">
                          <Zap className="w-3.5 h-3.5 text-amber-400" />
                          Quick Setup Guide
                        </h4>
                        <ol className="space-y-2 text-xs text-gray-400">
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center justify-center">1</span>
                            Log in to your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.)
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center justify-center">2</span>
                            Find the DNS management or DNS records section for <strong className="text-white">{domainData.domain}</strong>
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center justify-center">3</span>
                            Add the record(s) shown above — use the copy buttons to avoid typos
                          </li>
                          <li className="flex items-start gap-2">
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold flex items-center justify-center">4</span>
                            Come back here and click <strong className="text-blue-300">"Verify Now"</strong> — it may take a few minutes to 48 hours for DNS to propagate
                          </li>
                        </ol>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Active domain — collapsed instructions (expandable) */}
          {isActive && domainData.dnsInstructions && (
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-800/10 border border-gray-700/30 rounded-xl">
              <button
                onClick={() => setInstructionsExpanded(!instructionsExpanded)}
                className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-gray-800/10 transition-colors rounded-xl"
              >
                <span className="text-xs text-gray-500 flex items-center gap-2">
                  <Server className="w-3.5 h-3.5" />
                  View DNS Records
                </span>
                {instructionsExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5 text-gray-500" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                )}
              </button>
              <AnimatePresence>
                {instructionsExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-5 pb-4 space-y-3 overflow-hidden"
                  >
                    <DNSRecordCard
                      type="CNAME"
                      host="www"
                      value={domainData.dnsInstructions.cnameRecord.value}
                      description="Points www subdomain to Revonex"
                    />
                    <DNSRecordCard
                      type="A"
                      host="@"
                      value={domainData.dnsInstructions.aRecord.value}
                      description="Points root domain to Revonex server"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      )}

      {/* ── Security Info Footer ────────────────────────────────── */}
      <div className="flex items-center gap-4 text-[11px] text-gray-600 pt-2">
        <div className="flex items-center gap-1.5">
          <Shield className="w-3 h-3" />
          DNS verification ensures only domain owners can connect
        </div>
        <div className="flex items-center gap-1.5">
          <Lock className="w-3 h-3" />
          SSL certificates are provisioned automatically
        </div>
        <div className="flex items-center gap-1.5">
          <Wifi className="w-3 h-3" />
          Your subdomain URL always remains as a fallback
        </div>
      </div>
    </div>
  );
};

export default ConnectDomainPage;
