/**
 * useCheckout.js — React hook wrapping checkoutService
 *
 * Provides all checkout state + handlers for store templates.
 * Templates only call functions from this hook — no payment logic in templates.
 *
 * Usage in any template:
 *   const {
 *     checkoutStep, setCheckoutStep,
 *     paymentMethod, setPaymentMethod,
 *     couponCode, setCouponCode,
 *     appliedCoupon, couponDiscount,
 *     cartTotal, finalTotal,
 *     vipOrderData,
 *     handleCheckout,
 *     applyCoupon, removeCoupon,
 *     handleVipPaymentSuccess,
 *   } = useCheckout({ store, cart, setCart, user, currency, storeSlug, storeType });
 */

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import {
  calculateCartTotal,
  applyCouponToTotal,
  resolveCartCurrency,
  resolveStoreId,
  validateCoupon,
  openRazorpayCheckout,
  prepareVipCardPayment,
  initiateCryptoPayment,
  placeCodOrder
} from '../services/checkoutService';
import { buildOrdersUrl } from '../utils/orderWindowUtils';

/**
 * @param {Object} options
 * @param {Object}   options.store       - Store object from API
 * @param {Array}    options.cart        - Current cart items
 * @param {Function} options.setCart     - Cart state setter
 * @param {Function} options.clearCart   - Optional: if provided, called instead of setCart([])
 * @param {Object}   options.user        - Logged-in user (null for guest)
 * @param {string}   options.currency    - 'INR' or 'USD'
 * @param {string}   [options.storeSlug] - For post-payment redirect
 * @param {string}   [options.storeType] - 'digital' | 'physical' for post-payment redirect
 * @param {string}   [options.themeColor] - Hex color for Razorpay modal (template's brand color)
 * @param {Function} [options.onAuthRequired] - Called when action requires login (show auth modal)
 * @param {Function} [options.onPaymentSuccess] - Template-specific UI callback after success
 */
export function useCheckout({
  store,
  cart,
  setCart,
  clearCart,
  user,
  currency = 'INR',
  storeSlug,
  storeType = 'physical',
  themeColor = '#3B82F6',
  onAuthRequired,
  onPaymentSuccess
}) {
  // ── Checkout State ────────────────────────────────────────────────────────
  const [checkoutStep, setCheckoutStep]   = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [selectedCrypto, setSelectedCrypto] = useState('BTC');

  // ── Coupon State ─────────────────────────────────────────────────────────
  const [couponCode, setCouponCode]         = useState('');
  const [appliedCoupon, setAppliedCoupon]   = useState(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError]       = useState('');

  // ── Totals ────────────────────────────────────────────────────────────────
  const [cartTotal, setCartTotal]   = useState(0);
  const [finalTotal, setFinalTotal] = useState(0);

  // ── VIP Card ──────────────────────────────────────────────────────────────
  const [vipOrderData, setVipOrderData] = useState(null);

  // ── Loading guard ─────────────────────────────────────────────────────────
  const [isProcessing, setIsProcessing] = useState(false);

  // ─────────────────────────────────────────────────────────────────────────
  // Recalculate totals whenever cart or coupon changes
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    const effectiveCurrency = resolveCartCurrency(cart, currency);
    const total = calculateCartTotal(cart, effectiveCurrency);
    setCartTotal(total);

    const { discount, finalTotal: ft } = applyCouponToTotal(total, appliedCoupon);
    setCouponDiscount(discount);
    setFinalTotal(ft);
  }, [cart, appliedCoupon, currency]);

  // ─────────────────────────────────────────────────────────────────────────
  // Auth guard helper
  // ─────────────────────────────────────────────────────────────────────────
  const requireAuth = useCallback((actionName = 'proceed') => {
    if (!user) {
      toast.error(`Please sign in to ${actionName}`);
      onAuthRequired?.();
      return false;
    }
    return true;
  }, [user, onAuthRequired]);

  // ─────────────────────────────────────────────────────────────────────────
  // Internal: clear cart (supports both setCart([]) and clearCart() patterns)
  // ─────────────────────────────────────────────────────────────────────────
  const _clearCart = useCallback(() => {
    if (typeof clearCart === 'function') {
      clearCart();
    } else {
      setCart([]);
    }
  }, [clearCart, setCart]);

  // ─────────────────────────────────────────────────────────────────────────
  // Coupon: apply
  // ─────────────────────────────────────────────────────────────────────────
  const applyCoupon = useCallback(async () => {
    setCouponError('');
    if (!couponCode.trim() || cart.length === 0) {
      setCouponError('Please enter a coupon code');
      return;
    }

    const storeId = resolveStoreId(store);
    const result = await validateCoupon(storeId, couponCode, cartTotal);

    if (result.success) {
      setAppliedCoupon(result.coupon);
      setCouponDiscount(result.discountAmount);
      setFinalTotal(result.finalAmount);
      setCouponError('');
      const symbol = currency === 'USD' ? '$' : '₹';
      toast.success(`Coupon applied! Saved ${symbol}${result.discountAmount.toFixed(2)}`);
    } else {
      setCouponError(result.error || 'Invalid coupon');
      setAppliedCoupon(null);
      setCouponDiscount(0);
      setFinalTotal(cartTotal);
      toast.error(result.error || 'Invalid coupon');
    }
  }, [couponCode, cart, cartTotal, store, currency]);

  // ─────────────────────────────────────────────────────────────────────────
  // Coupon: remove
  // ─────────────────────────────────────────────────────────────────────────
  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponDiscount(0);
    setFinalTotal(cartTotal);
    setCouponError('');
    toast.success('Coupon removed');
  }, [cartTotal]);

  // ─────────────────────────────────────────────────────────────────────────
  // Shared params for all payment flows
  // ─────────────────────────────────────────────────────────────────────────
  const _buildCheckoutParams = useCallback(() => ({
    cart,
    store,
    user,
    paymentMethod,
    currency: resolveCartCurrency(cart, currency),
    finalTotal: finalTotal > 0 ? finalTotal : cartTotal,
    appliedCoupon,
    couponDiscount,
    selectedCrypto
  }), [cart, store, user, paymentMethod, currency, finalTotal, cartTotal, appliedCoupon, couponDiscount, selectedCrypto]);

  // ─────────────────────────────────────────────────────────────────────────
  // Main checkout dispatcher — routes to correct payment flow
  // ─────────────────────────────────────────────────────────────────────────
  const handleCheckout = useCallback(async () => {
    if (cart.length === 0) { toast.error('Your cart is empty'); return; }
    if (!requireAuth('checkout')) return;
    if (isProcessing) return;

    setIsProcessing(true);
    setCheckoutStep(2); // Show "processing" UI

    const params = _buildCheckoutParams();

    try {
      // ── VIP Card ────────────────────────────────────────────────────────
      if (paymentMethod === 'vip-card') {
        const result = await prepareVipCardPayment(params);
        if (!result.success) {
          toast.error(result.error);
          setCheckoutStep(1);
          return;
        }
        setVipOrderData(result.vipOrderData);
        setCheckoutStep(4); // VIPCardPayment modal step
        return;
      }

      // ── Crypto ──────────────────────────────────────────────────────────
      if (paymentMethod === 'crypto') {
        const result = await initiateCryptoPayment(params);
        if (!result.success) {
          toast.error(result.error);
          setCheckoutStep(1);
        }
        // On success: page redirects to NOWPayments — no further state needed
        return;
      }

      // ── COD ─────────────────────────────────────────────────────────────
      if (paymentMethod === 'cod' || paymentMethod === 'advance-cod') {
        const result = await placeCodOrder(params);
        if (!result.success) {
          toast.error(result.error);
          setCheckoutStep(1);
          return;
        }
        toast.success('Order placed successfully!');
        _clearCart();
        setCheckoutStep(3); // Success step
        onPaymentSuccess?.({ orderId: result.orderId, method: paymentMethod });
        return;
      }

      // ── Razorpay (default) ───────────────────────────────────────────────
      const { createOrder: _createOrder } = await import('../services/checkoutService');
      const orderResult = await _createOrder(params);
      if (!orderResult.success) {
        toast.error(orderResult.error);
        setCheckoutStep(1);
        return;
      }

      await openRazorpayCheckout({
        orderId: orderResult.orderId,
        finalTotal: params.finalTotal,
        storeId: resolveStoreId(store),
        currency: params.currency,
        customerData: { name: user?.name, email: user?.email, phone: user?.phone },
        store,
        themeColor,
        storeSlug: storeSlug || store?.storeSlug,
        storeType: storeType || store?.storeType,
        onSuccess: ({ orderId: paidOrderId, redirectUrl }) => {
          toast.success('Payment successful! Redirecting...', { duration: 3000 });
          setCheckoutStep(3);
          _clearCart();
          onPaymentSuccess?.({ orderId: paidOrderId, method: 'razorpay' });
          setTimeout(() => {
            window.location.href = redirectUrl;
          }, 1000);
        },
        onCancel: () => {
          toast.error('Payment cancelled');
          setCheckoutStep(1);
        },
        onError: (msg) => {
          toast.error(msg || 'Payment failed');
          setCheckoutStep(1);
        }
      });

    } catch (err) {
      console.error('❌ useCheckout error:', err);
      toast.error(err?.message || 'Checkout failed. Please try again.');
      setCheckoutStep(1);
    } finally {
      setIsProcessing(false);
    }
  }, [
    cart, paymentMethod, isProcessing, requireAuth, _buildCheckoutParams,
    _clearCart, store, user, themeColor, storeSlug, storeType, onPaymentSuccess
  ]);

  // ─────────────────────────────────────────────────────────────────────────
  // VIP Card payment success (called by VIPCardPayment component)
  // ─────────────────────────────────────────────────────────────────────────
  const handleVipPaymentSuccess = useCallback(() => {
    toast.success('VIP Card payment successful!');
    _clearCart();
    setCheckoutStep(3);
    setVipOrderData(null);
    onPaymentSuccess?.({ method: 'vip-card' });
    const redirectUrl = buildOrdersUrl(storeSlug || store?.storeSlug, storeType || store?.storeType);
    setTimeout(() => { window.location.href = redirectUrl; }, 1500);
  }, [_clearCart, storeSlug, storeType, store, onPaymentSuccess]);

  // ─────────────────────────────────────────────────────────────────────────
  // VIP Card payment failure
  // ─────────────────────────────────────────────────────────────────────────
  const handleVipPaymentFailure = useCallback((errorMsg) => {
    toast.error(errorMsg || 'VIP Card payment failed');
    setCheckoutStep(1);
    setVipOrderData(null);
  }, []);

  return {
    // State
    checkoutStep, setCheckoutStep,
    paymentMethod, setPaymentMethod,
    selectedCrypto, setSelectedCrypto,
    couponCode, setCouponCode,
    appliedCoupon,
    couponDiscount,
    couponError, setCouponError,
    cartTotal,
    finalTotal,
    vipOrderData,
    isProcessing,

    // Actions
    handleCheckout,
    applyCoupon,
    removeCoupon,
    handleVipPaymentSuccess,
    handleVipPaymentFailure,
  };
}
