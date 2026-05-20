import React, { useState, useEffect, useCallback } from 'react';
import { Package, Clock, Truck, CheckCircle, XCircle, AlertCircle, Copy, Filter, CreditCard, Ban, Info, Wallet, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../../services/api';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending_payment: { label: 'Pending Payment', color: 'bg-yellow-500/15 text-yellow-400', icon: Clock },
  pending_store_payment: { label: 'Awaiting Your Payment', color: 'bg-orange-500/15 text-orange-400', icon: CreditCard },
  paid: { label: 'Paid', color: 'bg-blue-500/15 text-blue-400', icon: CheckCircle },
  processing: { label: 'Processing', color: 'bg-indigo-500/15 text-indigo-400', icon: Package },
  packed: { label: 'Packed', color: 'bg-purple-500/15 text-purple-400', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-orange-500/15 text-orange-400', icon: Truck },
  out_for_delivery: { label: 'Out for Delivery', color: 'bg-cyan-500/15 text-cyan-400', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-500/15 text-green-400', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-500/15 text-red-400', icon: XCircle },
  auto_cancelled: { label: 'Auto-Cancelled', color: 'bg-red-500/15 text-red-400', icon: XCircle },
  declined_by_supplier: { label: 'Declined by Supplier', color: 'bg-red-500/15 text-red-400', icon: Ban },
  failed: { label: 'Failed', color: 'bg-red-500/15 text-red-400', icon: AlertCircle }
};

const DropshippingOrders = ({ store }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [payingOrderId, setPayingOrderId] = useState(null);
  const [paymentChoiceOrder, setPaymentChoiceOrder] = useState(null);
  const [nowTick, setNowTick] = useState(Date.now());
  const navigate = useNavigate();
  const storeId = store?._id || store?.id;

  const fetchOrders = useCallback(async () => {
    if (!storeId) return;
    setLoading(true);
    try {
      const params = { storeId, page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      const res = await apiService.get('/api/plugins/dropshipping/orders', { params });
      setOrders(res.data.data.orders || []);
      setPagination(res.data.data.pagination || {});
    } catch { toast.error('Failed to load orders'); }
    setLoading(false);
  }, [storeId, page, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 60000);
    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      document.body.appendChild(s);
    }
    return () => clearInterval(timer);
  }, []);

  const handlePayRazorpay = async (order) => {
    setPayingOrderId(order._id);
    try {
      const res = await apiService.post(`/api/plugins/dropshipping/orders/${order._id}/pay`, { storeId, method: 'razorpay' });
      const { razorpayOrder, razorpayKeyId } = res.data.data;
      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Revonex — Supplier Payment',
        description: `Pay supplier for order #${order._id.slice(-8)}`,
        order_id: razorpayOrder.id,
        handler: async (response) => {
          try {
            await apiService.post(`/api/plugins/dropshipping/orders/${order._id}/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              storeId
            });
            toast.success('Payment verified! Order sent to supplier.');
            setPaymentChoiceOrder(null);
            fetchOrders();
          } catch { toast.error('Payment verification failed'); }
        },
        theme: { color: '#14b8a6' }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to initiate payment');
    }
    setPayingOrderId(null);
  };

  const handlePayWallet = async (order) => {
    if (!store?.installedPlugins?.includes('account-funds')) {
      toast.error('Install Account Funds to pay with wallet');
      navigate('/dashboard/plugin-store');
      return;
    }

    setPayingOrderId(order._id);
    try {
      await apiService.post(`/api/plugins/dropshipping/orders/${order._id}/pay`, { storeId, method: 'wallet' });
      toast.success('Wallet payment done. Order sent to supplier.');
      setPaymentChoiceOrder(null);
      fetchOrders();
    } catch (err) {
      const code = err.response?.data?.code;
      if (code === 'WALLET_PLUGIN_REQUIRED') {
        toast.error('Install Account Funds to use wallet');
        navigate('/dashboard/plugin-store');
      } else {
        toast.error(err.response?.data?.error || 'Wallet payment failed');
      }
    }
    setPayingOrderId(null);
  };

  // Calculate time remaining for payment deadline
  const getDeadlineInfo = (order) => {
    if (!order.paymentDeadline) return null;
    const remaining = new Date(order.paymentDeadline).getTime() - nowTick;
    if (remaining <= 0) return { expired: true, urgent: true, text: 'Expired - supplier takeover pending' };
    const hours = Math.floor(remaining / 3600000);
    const mins = Math.floor((remaining % 3600000) / 60000);
    return { expired: false, urgent: remaining < 6 * 3600000, text: `${hours}h ${mins}m remaining` };
  };

  const copyText = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied!');
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <Filter className="w-4 h-4 text-gray-400" />
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none">
          <option value="">All Status</option>
          {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-gray-500"><Package className="w-12 h-12 mx-auto mb-3 opacity-40" /><p>No orders found</p></div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending_payment;
            const StatusIcon = sc.icon;
            const deadline = getDeadlineInfo(order);
            // CORRECT logic: !storeOwnerPaid = show payment CTA
            const needsPayment = !order.storeOwnerPaid && order.status === 'pending_store_payment';
            const isDeclined = order.status === 'declined_by_supplier';
            const isSupplierControlled = order.storeOwnerPaid && !['cancelled', 'auto_cancelled', 'declined_by_supplier', 'failed'].includes(order.status);

            return (
              <div key={order._id} className={`rounded-xl p-4 space-y-3 transition-colors border ${needsPayment ? (deadline?.urgent ? 'bg-red-950/25 border-red-500/40 hover:bg-red-950/35' : 'bg-amber-950/20 border-amber-500/35 hover:bg-amber-950/30') : 'bg-gray-800/40 border-gray-700/50 hover:bg-gray-800/50'}`}>
                {/* Header row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-gray-500">#{order._id.slice(-8)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${order.orderType === 'dropshipping' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-teal-500/20 text-teal-400'}`}>
                      {order.orderType === 'dropshipping' ? 'Dropship' : 'Wholesale'}
                    </span>
                    <span className="flex items-center gap-1">
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span className={`text-xs px-2 py-1 rounded-full ${sc.color}`}>{sc.label}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    {needsPayment && deadline && (
                      <span className={`text-xs px-2 py-1 rounded-full font-bold ${deadline.expired || deadline.urgent ? 'bg-red-500/20 text-red-300' : 'bg-amber-500/20 text-amber-300'}`}>
                        {deadline.text}
                      </span>
                    )}
                    {needsPayment && !deadline?.expired && (
                      <button
                        onClick={() => setPaymentChoiceOrder(order)}
                        disabled={payingOrderId === order._id}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white disabled:opacity-50 ${deadline?.urgent ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-500 hover:bg-orange-600'}`}
                      >
                        {payingOrderId === order._id ? 'Processing...' : 'Pay Now'}
                      </button>
                    )}
                    <span className="text-emerald-400 font-medium">₹{order.totalAmount}</span>
                    <span className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}</span>
                  </div>
                </div>

                {/* Products */}
                <div className="text-sm text-gray-300">{order.items?.map(i => `${i.productName} ×${i.quantity}`).join(', ')}</div>

                {/* Tracking (read-only) */}
                {order.tracking?.trackingNumber && (
                  <div className="flex items-center gap-2 text-xs bg-teal-500/5 border border-teal-500/20 rounded-lg px-3 py-2">
                    <Truck className="w-3.5 h-3.5 text-teal-400" />
                    <span className="text-gray-300">{order.tracking.courierName} — {order.tracking.trackingNumber}</span>
                    <button onClick={() => copyText(order.tracking.trackingNumber)} className="text-gray-500 hover:text-teal-400"><Copy className="w-3 h-3" /></button>
                  </div>
                )}

                {/* PAYMENT CTA — only if storeOwnerPaid === false and pending_store_payment */}
                {needsPayment && (
                  <div className="bg-orange-500/5 border border-orange-500/30 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-orange-400 text-sm font-medium">
                        <CreditCard className="w-4 h-4" />
                        Pay ₹{order.totalAmount} to confirm this order
                      </div>
                      {deadline && (
                        <span className={`text-xs px-2 py-0.5 rounded ${deadline.expired ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-300'}`}>
                          {deadline.text}
                        </span>
                      )}
                    </div>
                    {!deadline?.expired && (
                      <button
                        onClick={() => setPaymentChoiceOrder(order)}
                        disabled={payingOrderId === order._id}
                        className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-yellow-600 text-white rounded-lg font-bold text-sm disabled:opacity-50 hover:shadow-lg transition-all"
                      >
                        {payingOrderId === order._id ? 'Processing...' : `Pay Now — ₹${order.totalAmount}`}
                      </button>
                    )}
                    {deadline?.expired && (
                      <p className="text-xs text-red-400">Expired - no seller payment action is available. Supplier takeover will continue automatically.</p>
                    )}
                  </div>
                )}

                {/* SUPPLIER CONTROLS message — only if storeOwnerPaid === true */}
                {isSupplierControlled && (
                  <div className="flex items-center gap-2 text-xs text-gray-500 italic bg-gray-800/30 rounded-lg px-3 py-2 border border-gray-700/30">
                    <Info className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
                    Supplier controls fulfillment — no actions available. Status updates are automatic.
                  </div>
                )}

                {/* DECLINED BY SUPPLIER notice */}
                {isDeclined && (
                  <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-3 space-y-1">
                    <div className="flex items-center gap-2 text-red-400 text-sm font-medium">
                      <Ban className="w-4 h-4" /> Supplier declined this order
                    </div>
                    {order.declineReason && <p className="text-xs text-gray-400">Reason: {order.declineReason}</p>}
                    <p className="text-xs text-gray-500">Your supplier cost has been refunded. Customer has been refunded automatically.</p>
                  </div>
                )}

                {/* NO ACTION BUTTONS — store owner has zero action buttons on dropshipping orders */}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 disabled:opacity-30">Prev</button>
          <span className="text-sm text-gray-400">{page} / {pagination.pages}</span>
          <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page >= pagination.pages} className="px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 disabled:opacity-30">Next</button>
        </div>
      )}

      {paymentChoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-md rounded-xl border border-gray-700 bg-gray-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Pay supplier cost</h3>
                <p className="text-sm text-gray-400">Choose how to fund this dropshipping order.</p>
              </div>
              <button onClick={() => setPaymentChoiceOrder(null)} className="p-2 rounded-lg hover:bg-gray-800 text-gray-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handlePayRazorpay(paymentChoiceOrder)}
                disabled={payingOrderId === paymentChoiceOrder._id}
                className="w-full flex items-center gap-3 rounded-lg border border-teal-500/30 bg-teal-500/10 p-4 text-left hover:bg-teal-500/15 disabled:opacity-50"
              >
                <CreditCard className="w-5 h-5 text-teal-400" />
                <div>
                  <div className="font-semibold text-white">Pay with UPI / INR</div>
                  <div className="text-xs text-gray-400">Use Razorpay checkout for Rs {paymentChoiceOrder.totalAmount}</div>
                </div>
              </button>

              <button
                onClick={() => handlePayWallet(paymentChoiceOrder)}
                disabled={payingOrderId === paymentChoiceOrder._id}
                className="w-full flex items-center gap-3 rounded-lg border border-violet-500/30 bg-violet-500/10 p-4 text-left hover:bg-violet-500/15 disabled:opacity-50"
              >
                <Wallet className="w-5 h-5 text-violet-400" />
                <div>
                  <div className="font-semibold text-white">Pay with Wallet</div>
                  <div className="text-xs text-gray-400">
                    {store?.installedPlugins?.includes('account-funds')
                      ? `Deduct Rs ${paymentChoiceOrder.totalAmount} from Account Funds`
                      : 'Install Account Funds plugin to use wallet'}
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DropshippingOrders;
