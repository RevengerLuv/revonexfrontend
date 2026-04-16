import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  DollarSign, CreditCard, Wallet, AlertCircle, CheckCircle,
  Shield, Lock, RefreshCw, Eye, ChevronRight
} from 'lucide-react';
import apiService from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount || 0);
};

const WithdrawMoney = ({ store, stats, onWithdrawSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [withdrawalInfo, setWithdrawalInfo] = useState(null);
  const [userPlan, setUserPlan] = useState('free');
  const [maxWithdrawable, setMaxWithdrawable] = useState(0);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [formData, setFormData] = useState({
    amount: '',
    upiId: '',
    fullName: '',
    address: '',
    phone: '',
    bankAccount: '',
    ifscCode: '',
    accountType: 'savings',
    notes: '',
    cryptoCoin: 'BTC',
    cryptoAddress: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [debugInfo, setDebugInfo] = useState(null);
  const [currency, setCurrency] = useState('INR');
  const [balanceData, setBalanceData] = useState(null);

  // Fetch withdrawal info
  useEffect(() => {
    fetchWithdrawalInfo();
  }, [store, user, stats, currency]);

  const fetchWithdrawalInfo = async () => {
    try {
      const currentPlan = user?.subscription?.plan || 'free';
      setUserPlan(currentPlan);

      // Fetch regular info from global endpoint
      const endpoint = store?._id ? `/api/withdrawals/info?storeId=${store._id}` : '/api/withdrawals/info';
      const response = await apiService.get(endpoint);

      if (response.data.success) {
        const data = response.data.data;
        console.log('Withdrawal Info Data Received:', data);
        setWithdrawalInfo(data);

        if (data.plan) {
          setUserPlan(data.plan);
        }

        // Use availableBalance directly from backend
        // This is now based on Store Revenue - Withdrawals
        const balance = data.availableBalance || 0;
        setMaxWithdrawable(balance);
        setAvailableBalance(balance);

        if (data.balances) {
          setBalanceData(data.balances);
        }

        // Pre-fill form if info exists
        if (data.withdrawalInfo) {
          setFormData(prev => ({
            ...prev,
            fullName: data.withdrawalInfo.fullName || '',
            address: data.withdrawalInfo.address || '',
            phone: data.withdrawalInfo.phone || '',
            upiId: data.withdrawalInfo.upiId || '',
            bankAccount: data.withdrawalInfo.bankAccount || '',
            ifscCode: data.withdrawalInfo.ifscCode || ''
          }));
        }
      }
    } catch (error) {
      console.error('Fetch withdrawal info error:', error);
      if (error.response) {
        console.error('Error Response:', error.response.data);
      }
      // Fallback: If API fails, we can't safely guess available balance anymore 
      // since it's no longer a simple revenue * 0.8 calculation.
      setMaxWithdrawable(0);
      setAvailableBalance(0);
    }
  };

  // Update balances when currency changes (if backend supports multi-currency in info)
  useEffect(() => {
    if (balanceData && balanceData[currency]) {
      const currentStats = balanceData[currency];
      setMaxWithdrawable(currentStats.availableBalance || 0);
      setAvailableBalance(currentStats.availableBalance || 0);
    }
  }, [currency, balanceData]);

  const calculateWithdrawal = (amount) => {
    const requestedAmount = parseFloat(amount) || 0;

    // Standard 20% service fee (unless Pro/Enterprise)
    let feeRate = 20;
    if (userPlan === 'pro' || userPlan === 'enterprise') {
      feeRate = 0;
    }

    // For now, simpler client-side check. Backend does the real check.
    const fee = (requestedAmount * feeRate) / 100;
    const net = requestedAmount - fee;

    return {
      requested: requestedAmount,
      fee: fee,
      net: net,
      feeRate: feeRate,
      isValid: requestedAmount <= maxWithdrawable && requestedAmount > 0 && maxWithdrawable > 0
    };
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const amount = parseFloat(formData.amount);

    if (!amount || amount <= 0) {
      toast.error('Please enter a valid withdrawal amount');
      return;
    }

    if (amount > maxWithdrawable) {
      toast.error(`Maximum withdrawal amount is ${formatCurrency(maxWithdrawable, currency)}`);
      return;
    }

    if (!formData.fullName || !formData.phone || !formData.address) {
      toast.error('Please fill in all required details');
      return;
    }

    if (paymentMethod === 'upi' && !formData.upiId) {
      toast.error('Please enter your UPI ID');
      return;
    }

    if (paymentMethod === 'bank' && (!formData.bankAccount || !formData.ifscCode)) {
      toast.error('Please enter all bank details');
      return;
    }

    if (paymentMethod === 'crypto' && !formData.cryptoAddress) {
      toast.error('Please enter your crypto wallet address');
      return;
    }

    setLoading(true);
    try {
      const withdrawalData = {
        amount: amount.toString(),
        paymentMethod,
        fullName: formData.fullName,
        phone: formData.phone,
        address: formData.address,
        upiId: formData.upiId,
        bankAccount: formData.bankAccount,
        ifscCode: formData.ifscCode,
        cryptoCoin: formData.cryptoCoin,
        cryptoAddress: formData.cryptoAddress,
        notes: formData.notes,
        currency,
        storeId: store?._id
      };

      const response = await apiService.post(
        '/api/withdrawals/create',
        withdrawalData
      );

      if (response.data.success) {
        toast.success('Withdrawal request submitted successfully!');
        setFormData(prev => ({ ...prev, amount: '', notes: '' }));
        fetchWithdrawalInfo();
        onWithdrawSuccess?.();
      }
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Failed to submit withdrawal request';
      toast.error(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const withdrawal = calculateWithdrawal(formData.amount);
  const actualMaxWithdrawable = maxWithdrawable;

  return (
    <div className="p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Withdraw Money</h1>
          <p className="text-gray-400">Request withdrawal from your store earnings</p>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Withdrawal Form */}
          <div className="lg:col-span-2">
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 mb-6">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                Withdrawal Request Form
              </h2>

              {/* Currency Selector */}
              <div className="flex gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setCurrency('INR');
                    setPaymentMethod('upi');
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all ${currency === 'INR'
                    ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                    : 'bg-gray-800/30 border-gray-700/30 text-gray-400 hover:bg-gray-800/50'
                    }`}
                >
                  <span className="font-bold">INR (₹)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrency('USD');
                    setPaymentMethod('crypto');
                  }}
                  className={`flex-1 py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all ${currency === 'USD'
                    ? 'bg-green-600/20 border-green-500 text-green-400'
                    : 'bg-gray-800/30 border-gray-700/30 text-gray-400 hover:bg-gray-800/50'
                    }`}
                >
                  <span className="font-bold">Crypto</span>
                </button>

              </div>

              <div className="mb-8 p-4 rounded-xl bg-gradient-to-r from-gray-800/30 to-transparent border border-gray-700/30">
                <h3 className="font-semibold mb-3">Balance Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-400">Total Store Revenue</div>
                    <div className="text-2xl font-bold text-blue-400">
                      {formatCurrency(actualMaxWithdrawable, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400">Your Subscription</div>
                    <div className="text-2xl font-bold text-purple-400">
                      {userPlan.toUpperCase()}
                    </div>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Amount Input */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    Withdrawal Amount
                    <span className="text-xs text-gray-500 ml-2">
                      (Max: {formatCurrency(actualMaxWithdrawable, currency)})
                    </span>
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      name="amount"
                      value={formData.amount}
                      onChange={handleInputChange}
                      min="0.01"
                      max={actualMaxWithdrawable}
                      step="0.01"
                      placeholder="Enter amount to withdraw"
                      className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                      required
                      disabled={actualMaxWithdrawable <= 0}
                    />
                  </div>
                  {formData.amount && (
                    <div className="mt-3 p-3 rounded-lg bg-gradient-to-r from-blue-900/20 to-cyan-900/10 border border-blue-800/30">
                      <div className="flex justify-between items-center text-sm mb-1">
                        <span>Service Fee ({withdrawal.feeRate}%):</span>
                        <span className="text-red-400">-{formatCurrency(withdrawal.fee, currency)}</span>
                      </div>
                      <div className="flex justify-between items-center text-lg pt-2 border-t border-blue-800/30">
                        <span>Net Amount:</span>
                        <span className="font-bold text-green-400">{formatCurrency(withdrawal.net, currency)}</span>
                      </div>
                    </div>
                  )}
                  {actualMaxWithdrawable <= 0 && (
                    <p className="text-red-400 text-sm mt-2">
                      Cannot withdraw.
                    </p>
                  )}
                </div>

                {/* Payment Method - Hidden/Auto-selected based on currency */}


                {/* Payment Details */}
                <div className="mb-6">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Payment Details
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Full Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Phone Number *</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+91 9876543210"
                        className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-2">Address *</label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Your complete address"
                      rows="2"
                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                      required
                    />
                  </div>

                  {paymentMethod === 'upi' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <label className="block text-sm font-medium mb-2">UPI ID *</label>
                      <input
                        type="text"
                        name="upiId"
                        value={formData.upiId}
                        onChange={handleInputChange}
                        placeholder="yourname@upi"
                        className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                        required
                      />
                    </motion.div>
                  )}

                  {paymentMethod === 'bank' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Bank Account Number *</label>
                        <input
                          type="text"
                          name="bankAccount"
                          value={formData.bankAccount}
                          onChange={handleInputChange}
                          placeholder="1234567890"
                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">IFSC Code *</label>
                        <input
                          type="text"
                          name="ifscCode"
                          value={formData.ifscCode}
                          onChange={handleInputChange}
                          placeholder="SBIN0001234"
                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                          required
                        />
                      </div>
                    </motion.div>
                  )}

                  {paymentMethod === 'crypto' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Select Coin *</label>
                        <select
                          name="cryptoCoin"
                          value={formData.cryptoCoin}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 appearance-none"
                          required
                        >
                          <option value="BTC">Bitcoin (BTC)</option>
                          <option value="LTC">Litecoin (LTC)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-2">Wallet Address *</label>
                        <input
                          type="text"
                          name="cryptoAddress"
                          value={formData.cryptoAddress}
                          onChange={handleInputChange}
                          placeholder="bc1q... or ltc1q..."
                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                          required
                        />
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Additional Notes */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Additional Notes (Optional)</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Any special instructions or notes for this withdrawal..."
                    rows="3"
                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50"
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  type="submit"
                  disabled={loading || actualMaxWithdrawable <= 0}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      Processing Request...
                    </div>
                  ) : actualMaxWithdrawable <= 0 ? (
                    <div className="flex items-center justify-center gap-2">
                      <AlertCircle className="w-5 h-5" />
                      No Available Balance
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Submit Withdrawal Request
                    </div>
                  )}
                </motion.button>
              </form>
            </div>

            {/* Important Notes */}
            <div className="bg-gradient-to-br from-yellow-900/20 to-amber-900/10 border border-yellow-800/30 rounded-2xl p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2 text-yellow-400">
                <AlertCircle className="w-5 h-5" />
                Important Information
              </h3>
              <ul className="space-y-2 text-sm text-yellow-300/80">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5"></div>
                  <span>Withdrawals are deducted from your account balance.</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5"></div>
                  <span>Platform fees (where applicable) are pre-deducted at the time of order processing.</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-1.5"></div>
                  <span>Withdrawal requests are typically processed within 1-3 business days.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column - Summary & Instructions */}
          <div>
            {/* Withdrawal Summary */}
            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 mb-6">
              <h3 className="font-bold mb-4">Withdrawal Summary</h3>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Account Balance:</span>
                  <span className="font-bold">
                    {formatCurrency(actualMaxWithdrawable, currency)}
                  </span>
                </div>

                <div className="h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent my-2"></div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Available for Withdrawal:</span>
                  <span className="font-bold text-green-400">
                    {formatCurrency(actualMaxWithdrawable, currency)}
                  </span>
                </div>

                {formData.amount && (
                  <>
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent my-2"></div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span>Requested Amount:</span>
                        <span className="font-bold">{formatCurrency(withdrawal.requested, currency)}</span>
                      </div>
                      <div className="h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"></div>
                      <div className="flex justify-between items-center text-lg">
                        <span>You'll Receive:</span>
                        <span className="font-bold text-green-400">{formatCurrency(withdrawal.net, currency)}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-800/50">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Lock className="w-4 h-4" />
                  <span>Your payment details are encrypted and secure</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">
              <h3 className="font-bold mb-4">Support</h3>
              <p className="text-sm text-gray-400">If you have issues with your balance or withdrawals, please contact support.</p>
            </div>
          </div>
        </div>
      </div >
    </div >
  );
};

export default WithdrawMoney;
