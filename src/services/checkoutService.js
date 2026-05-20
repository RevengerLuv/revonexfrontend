/**
 * checkoutService.js — Single Source of Truth for All Checkout Flows
 *
 * This module centralizes all payment and order logic that was previously
 * copy-pasted across 6 store templates. Templates now call these functions
 * via the useCheckout hook — they contain zero payment logic themselves.
 *
 * Supported payment methods:
 *   - razorpay   → Razorpay payment gateway (default)
 *   - vip-card   → Revonex VIP Card balance payment
 *   - crypto     → NOWPayments crypto invoice redirect
 *   - cod        → Cash on Delivery (physical stores)
 *   - advance-cod → Partial online payment + remaining COD
 */

import apiService from './api';
import { buildOrdersUrl } from '../utils/orderWindowUtils';

// ─────────────────────────────────────────────────────
// SECTION 1: Cart Utilities (pure functions — no API)
// ─────────────────────────────────────────────────────

/**
 * Resolve the effective price of a cart item based on currency.
 * @param {Object} item - Cart item
 * @param {'INR'|'USD'} currency - Active currency
 * @returns {number}
 */
export function resolveItemPrice(item, currency = 'INR') {
  if (currency === 'USD') {
    return item.priceUSD || (item.price ? item.price / 82 : 0);
  }
  return item.price || (item.priceUSD ? item.priceUSD * 82 : 0);
}

/**
 * Calculate raw cart total (before coupon).
 * @param {Array} cart
 * @param {'INR'|'USD'} currency
 * @returns {number}
 */
export function calculateCartTotal(cart, currency = 'INR') {
  return cart.reduce((sum, item) => {
    return sum + resolveItemPrice(item, currency) * (item.quantity || 1);
  }, 0);
}

/**
 * Apply a coupon object to a total and return discount + final amount.
 * Works purely on already-validated coupon data.
 * @param {number} cartTotal
 * @param {Object|null} coupon - Validated coupon from API
 * @returns {{ discount: number, finalTotal: number }}
 */
export function applyCouponToTotal(cartTotal, coupon) {
  if (!coupon) return { discount: 0, finalTotal: cartTotal };

  const raw = coupon.discountType === 'percentage'
    ? (cartTotal * coupon.discountValue) / 100
    : (coupon.discountValue || 0);

  const capped = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  const discount = Math.min(capped, cartTotal);
  return { discount, finalTotal: cartTotal - discount };
}

/**
 * Detect the effective currency from the cart (if any item prefers USD use USD).
 * @param {Array} cart
 * @param {string} [override] - Explicit currency to prefer
 * @returns {'INR'|'USD'}
 */
export function resolveCartCurrency(cart, override) {
  if (override && override !== 'INR') return override;
  return cart.some(i => i.currencyPreference === 'USD') ? 'USD' : 'INR';
}


// ─────────────────────────────────────────────────────
// SECTION 2: Razorpay SDK Loader
// ─────────────────────────────────────────────────────

/**
 * Lazily load the Razorpay checkout.js script.
 * Safe to call multiple times — resolves immediately if already loaded.
 * @returns {Promise<boolean>}
 */
export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.error('❌ Failed to load Razorpay SDK');
      resolve(false);
    };
    document.body.appendChild(script);
  });
}


// ─────────────────────────────────────────────────────
// SECTION 3: Order Creation
// ─────────────────────────────────────────────────────

/**
 * Resolve store ID from store object or localStorage fallback.
 * @param {Object} store
 * @returns {string|null}
 */
export function resolveStoreId(store) {
  return store?._id || store?.id || store?.storeId ||
    (() => {
      try {
        const saved = JSON.parse(localStorage.getItem('currentStore'));
        return saved?._id || saved?.id || null;
      } catch { return null; }
    })();
}

/**
 * Build normalized customer data from user object.
 * Falls back to guest if user is null.
 * @param {Object|null} user
 * @returns {Object}
 */
export function buildCustomerData(user) {
  if (user) {
    return {
      name: user.name || user.username || 'Customer',
      email: user.email || 'customer@example.com',
      phone: user.phone || '',
      address: user.address || ''
    };
  }
  return { name: 'Guest Customer', email: 'guest@example.com', phone: '', address: '' };
}

/**
 * Build normalized order items array from cart.
 * @param {Array} cart
 * @param {'INR'|'USD'} currency
 * @returns {Array}
 */
export function buildOrderItems(cart, currency = 'INR') {
  return cart.map(item => {
    const price = resolveItemPrice(item, currency);
    return {
      productId: item._id || item.id,
      name: item.name || 'Product',
      price,
      quantity: item.quantity || 1,
      subtotal: price * (item.quantity || 1),
      image: item.images?.[0] || '',
      isDigital: item.isDigital !== false
    };
  });
}

/**
 * Create an order via the backend API.
 *
 * @param {Object} params
 * @param {Array}  params.cart
 * @param {Object} params.store
 * @param {Object|null} params.user
 * @param {string} params.paymentMethod  - 'razorpay' | 'vip-card' | 'crypto' | 'cod' | 'advance-cod'
 * @param {string} params.currency
 * @param {number} params.finalTotal     - Post-coupon total
 * @param {Object|null} params.appliedCoupon
 * @param {number} params.couponDiscount
 * @param {string} [params.selectedCrypto] - 'BTC' | 'LTC' etc.
 * @returns {Promise<{ success: boolean, orderId: string, order: Object, error?: string }>}
 */
export async function createOrder({
  cart,
  store,
  user,
  paymentMethod,
  currency,
  finalTotal,
  appliedCoupon,
  couponDiscount,
  selectedCrypto
}) {
  const storeId = resolveStoreId(store);
  if (!storeId) {
    return { success: false, error: 'Store information not found. Please refresh the page.' };
  }

  const customerData = buildCustomerData(user);
  const orderItems = buildOrderItems(cart, currency);
  const effectiveCurrency = resolveCartCurrency(cart, currency);

  // Map UI payment method names to what the backend expects
  const backendPaymentMethod = paymentMethod === 'vip-card' ? 'vip-card'
    : paymentMethod === 'crypto' ? 'crypto'
    : paymentMethod === 'cod' ? 'none'
    : paymentMethod === 'advance-cod' ? 'none'
    : 'razorpay';

  const orderData = {
    storeId,
    items: orderItems,
    customer: customerData,
    total: finalTotal,
    currency: effectiveCurrency,
    paymentMethod: backendPaymentMethod,
    notes: `Order from ${store?.storeName || 'Store'}`
  };

  // Attach coupon if present
  if (appliedCoupon) {
    orderData.coupon = {
      code: appliedCoupon.code,
      discountAmount: couponDiscount,
      couponId: appliedCoupon._id || appliedCoupon.id
    };
  }

  // COD-specific fields
  if (paymentMethod === 'cod') {
    orderData.paymentMode = 'COD';
  } else if (paymentMethod === 'advance-cod') {
    orderData.paymentMode = 'ADVANCE_COD';
  }

  // Crypto coin hint
  if (paymentMethod === 'crypto' && selectedCrypto) {
    orderData.coin = selectedCrypto;
  }

  try {
    const response = await apiService.post('/api/orders/create', orderData);
    const result = response.data;
    if (!result.success) {
      return { success: false, error: result.error || result.message || 'Order creation failed' };
    }
    return { success: true, orderId: result.data.orderId, order: result.data };
  } catch (err) {
    const msg = err?.message || err?.error || 'Failed to create order';
    return { success: false, error: msg };
  }
}


// ─────────────────────────────────────────────────────
// SECTION 4: Coupon Validation
// ─────────────────────────────────────────────────────

/**
 * Validate a coupon code against the backend.
 * @param {string} storeId
 * @param {string} code
 * @param {number} cartTotal
 * @returns {Promise<{ success: boolean, coupon?: Object, discountAmount?: number, finalAmount?: number, error?: string }>}
 */
export async function validateCoupon(storeId, code, cartTotal) {
  if (!code?.trim() || !cartTotal) {
    return { success: false, error: 'Please enter a coupon code' };
  }
  try {
    const response = await apiService.post('/api/coupons/validate', {
      storeId,
      code: code.trim().toUpperCase(),
      cartTotal
    });
    const result = response.data;
    if (result.success) {
      return {
        success: true,
        coupon: result.data.coupon,
        discountAmount: result.data.discountAmount,
        finalAmount: result.data.finalAmount
      };
    }
    return { success: false, error: result.error || 'Invalid coupon' };
  } catch (err) {
    return { success: false, error: 'Failed to validate coupon' };
  }
}


// ─────────────────────────────────────────────────────
// SECTION 5: Razorpay Flow
// ─────────────────────────────────────────────────────

/**
 * Open the Razorpay checkout modal.
 *
 * @param {Object} params
 * @param {string} params.orderId       - Revonex internal orderId
 * @param {number} params.finalTotal
 * @param {string} params.storeId
 * @param {string} params.currency
 * @param {Object} params.customerData  - { name, email, phone }
 * @param {Object} params.store         - For storeName + theme color
 * @param {string} [params.themeColor]  - Hex color for Razorpay modal
 * @param {Function} params.onSuccess   - Called after successful payment + cart cleared
 * @param {Function} params.onCancel    - Called when user dismisses modal
 * @param {Function} params.onError     - Called on any error
 * @param {Object} params.storeSlug     - For redirect URL after payment
 * @param {string} params.storeType     - 'digital' | 'physical'
 * @returns {Promise<void>}
 */
export async function openRazorpayCheckout({
  orderId,
  finalTotal,
  storeId,
  currency,
  customerData,
  store,
  themeColor = '#3B82F6',
  onSuccess,
  onCancel,
  onError,
  storeSlug,
  storeType
}) {
  try {
    // Create Razorpay order on backend
    const paymentResponse = await apiService.post('/api/payments/razorpay/create', {
      orderId,
      amount: Math.round(finalTotal),
      storeId,
      currency: currency || 'INR'
    });
    const paymentResult = paymentResponse.data;

    if (!paymentResult.success) {
      onError?.('Payment initialization failed: ' + (paymentResult.error || 'Unknown error'));
      return;
    }

    // Load Razorpay SDK
    const loaded = await loadRazorpayScript();
    if (!loaded) {
      onError?.('Payment service unavailable. Please try again.');
      return;
    }

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID || paymentResult.key,
      amount: paymentResult.order.amount,
      currency: paymentResult.order.currency,
      name: store?.storeName || 'Revonex Store',
      description: `Order ${orderId}`,
      order_id: paymentResult.order.id,
      handler: async function (paymentResponse) {
        // Verify payment before showing success to the customer.
        try {
          const verifyResponse = await apiService.post('/api/payments/razorpay/verify', {
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_order_id: paymentResponse.razorpay_order_id,
            razorpay_signature: paymentResponse.razorpay_signature
          });
          if (!verifyResponse.data?.success) {
            throw new Error(verifyResponse.data?.error || 'Payment verification failed');
          }
        } catch (verifyErr) {
          console.error('Payment verification failed:', verifyErr);
          onError?.(verifyErr?.response?.data?.error || verifyErr?.message || 'Payment verification failed');
          return;
        }
        // Notify consumer
        onSuccess?.({
          paymentId: paymentResponse.razorpay_payment_id,
          orderId,
          redirectUrl: buildOrdersUrl(storeSlug, storeType)
        });
      },
      prefill: {
        name: customerData?.name || '',
        email: customerData?.email || '',
        contact: customerData?.phone || ''
      },
      theme: { color: themeColor },
      modal: {
        ondismiss: () => onCancel?.(),
        escape: true,
        backdropclose: true
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (err) {
    onError?.(err?.message || 'Checkout failed. Please try again.');
  }
}


// ─────────────────────────────────────────────────────
// SECTION 6: VIP Card Payment
// ─────────────────────────────────────────────────────

/**
 * Prepare VIP Card payment data (does NOT call payment API — that is handled
 * by the VIPCardPayment component. This just creates the order + returns data
 * for the VIPCardPayment component to consume).
 *
 * @param {Object} params - Same shape as createOrder
 * @returns {Promise<{ success: boolean, vipOrderData?: Object, error?: string }>}
 */
export async function prepareVipCardPayment(params) {
  const orderResult = await createOrder({ ...params, paymentMethod: 'vip-card' });
  if (!orderResult.success) return orderResult;

  const storeId = resolveStoreId(params.store);
  return {
    success: true,
    vipOrderData: {
      orderId: orderResult.orderId,
      amount: Math.round(params.finalTotal),
      storeId,
      currency: resolveCartCurrency(params.cart, params.currency)
    }
  };
}


// ─────────────────────────────────────────────────────
// SECTION 7: Crypto Payment
// ─────────────────────────────────────────────────────

/**
 * Create a NOWPayments invoice and redirect to it.
 *
 * @param {Object} params - Same shape as createOrder + selectedCrypto
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function initiateCryptoPayment(params) {
  // Force USD for crypto — NOWPayments prefers USD amounts
  const cryptoParams = { ...params, paymentMethod: 'crypto', currency: 'USD' };
  const orderResult = await createOrder(cryptoParams);
  if (!orderResult.success) return orderResult;

  try {
    const npResponse = await apiService.post('/api/crypto/nowpayments/create', {
      orderId: orderResult.orderId,
      pay_currency: (params.selectedCrypto || 'BTC').toLowerCase()
    });

    if (npResponse.data.success && npResponse.data.data?.invoice_url) {
      window.location.href = npResponse.data.data.invoice_url;
      return { success: true };
    }
    return { success: false, error: 'Failed to initialize crypto payment' };
  } catch (err) {
    return { success: false, error: err?.message || 'Crypto payment failed' };
  }
}


// ─────────────────────────────────────────────────────
// SECTION 8: COD Flow
// ─────────────────────────────────────────────────────

/**
 * Place a COD or Advance-COD order (no payment gateway involved).
 * Returns the created order for confirmation screen display.
 *
 * @param {Object} params - Same shape as createOrder
 * @returns {Promise<{ success: boolean, order?: Object, error?: string }>}
 */
export async function placeCodOrder(params) {
  const result = await createOrder(params);
  if (!result.success) return result;
  return { success: true, order: result.order, orderId: result.orderId };
}
