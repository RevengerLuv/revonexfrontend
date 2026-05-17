/**
 * SupplierAllOrders.jsx — Fix 2 Rewrite
 * Two sections: Store Owner Purchases + Customer Orders via Stores
 * Step-by-step status progression UI for supplier
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  Package, Search, Truck, Eye, Copy, ChevronLeft, ChevronRight,
  Loader, MapPin, Calendar, DollarSign, Clock, CheckCircle,
  X, Store, TrendingUp, ArrowRight, ShoppingBag, Users, Ban
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const STATUS_STEPS = ['processing', 'packed', 'shipped', 'out_for_delivery', 'delivered'];
const STATUS_LABELS = { processing: 'Processing', packed: 'Packed', shipped: 'Shipped', out_for_delivery: 'Out for Delivery', delivered: 'Delivered' };
const STATUS_COLORS = {
  pending_payment: 'bg-gray-500/20 text-gray-400', paid: 'bg-blue-500/20 text-blue-400',
  processing: 'bg-yellow-500/20 text-yellow-400', packed: 'bg-indigo-500/20 text-indigo-400',
  shipped: 'bg-orange-500/20 text-orange-400', out_for_delivery: 'bg-cyan-500/20 text-cyan-400',
  delivered: 'bg-green-500/20 text-green-400', cancelled: 'bg-red-500/20 text-red-400',
  declined_by_supplier: 'bg-red-500/20 text-red-400', failed: 'bg-red-500/20 text-red-400'
};

const StepProgress = ({ currentStatus, orderId, onAdvance }) => {
  const idx = STATUS_STEPS.indexOf(currentStatus);
  if (idx === -1) return <span className={`text-xs px-2 py-0.5 rounded capitalize ${STATUS_COLORS[currentStatus] || 'bg-gray-700 text-gray-300'}`}>{currentStatus}</span>;
  const nextStatus = idx < STATUS_STEPS.length - 1 ? STATUS_STEPS[idx + 1] : null;
  return (
    <div className="flex items-center gap-1 flex-wrap">
      {STATUS_STEPS.map((s, i) => (
        <React.Fragment key={s}>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${i <= idx ? (i === idx ? 'bg-teal-500/30 text-teal-300 ring-1 ring-teal-500' : 'bg-green-500/20 text-green-400') : 'bg-gray-700/30 text-gray-600'}`}>
            {STATUS_LABELS[s]}
          </span>
          {i < STATUS_STEPS.length - 1 && <ArrowRight className="w-3 h-3 text-gray-600" />}
        </React.Fragment>
      ))}
      {nextStatus && (
        <button onClick={() => onAdvance(orderId, nextStatus)} className="ml-2 text-[10px] px-2 py-1 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold transition-colors">
          → {STATUS_LABELS[nextStatus]}
        </button>
      )}
    </div>
  );
};

const OrderSection = ({ title, icon, orders, loading, page, totalPages, total, setPage, onAdvance, onView, onDecline, statusFilter, setStatusFilter, search, setSearch }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-2 text-lg font-bold text-white">{icon}<span>{title}</span><span className="text-xs text-gray-500 font-normal ml-2">({total} orders)</span></div>
    <div className="flex flex-wrap gap-3 items-center">
      <div className="relative flex-1 min-w-[180px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search..." className="w-full pl-10 pr-4 py-2 bg-gray-800/50 border border-gray-700/50 rounded-xl text-sm text-white placeholder-gray-500 focus:border-teal-500 outline-none" />
      </div>
      <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="px-3 py-2 bg-gray-800/50 border border-gray-700/50 rounded-xl text-sm text-white focus:border-teal-500 outline-none">
        <option value="all">All Status</option>
        <option value="processing">Processing</option>
        <option value="packed">Packed</option>
        <option value="shipped">Shipped</option>
        <option value="out_for_delivery">Out for Delivery</option>
        <option value="delivered">Delivered</option>
        <option value="paid">Paid</option>
      </select>
    </div>
    <div className="bg-gray-800/30 border border-gray-700/40 rounded-2xl overflow-hidden">
      {loading ? (
        <div className="flex justify-center py-12"><Loader className="w-8 h-8 text-teal-500 animate-spin" /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-gray-500"><Package className="w-10 h-10 mx-auto mb-2 opacity-40" /><p>No orders found</p></div>
      ) : (
        <div className="divide-y divide-gray-800/30">
          {orders.map(order => (
            <div key={order._id} className="px-4 py-3 hover:bg-gray-800/20 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-gray-400">...{order._id?.slice(-8)}</span>
                  <span className="text-xs text-gray-500">{order.storeName}</span>
                  <span className="text-white font-medium text-sm">₹{(order.totalAmount || 0).toLocaleString('en-IN')}</span>
                  <span className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                </div>
                <button onClick={() => onView(order)} className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400"><Eye className="w-3.5 h-3.5" /></button>
              </div>
              <div className="text-xs text-gray-400 mb-2">{(order.items || []).map(i => `${i.productName} ×${i.quantity}`).join(', ')}</div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500">Ship to:</span>
                <span className="text-xs text-gray-300">{order.shippingAddress?.customerName || order.customerDetails?.name || '—'}, {order.shippingAddress?.city || order.customerDetails?.city || ''}</span>
              </div>
              {order.status === 'declined_by_supplier' ? (
                <div className="mt-2 flex items-center gap-2 text-xs text-red-400"><Ban className="w-3.5 h-3.5" /> Declined{order.declineReason ? `: ${order.declineReason}` : ''}</div>
              ) : (
                <div className="mt-2 flex items-center gap-2">
                  <StepProgress currentStatus={order.status} orderId={order._id} onAdvance={onAdvance} />
                  {order.status === 'processing' && <button onClick={() => onDecline(order)} className="ml-2 text-[10px] px-2 py-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg font-bold transition-colors border border-red-500/30">Decline</button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-700/30">
          <span className="text-xs text-gray-500">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="p-1.5 rounded bg-gray-700/50 text-gray-300 disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
            <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="p-1.5 rounded bg-gray-700/50 text-gray-300 disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
          </div>
        </div>
      )}
    </div>
  </div>
);

const SupplierAllOrders = ({ supplierApi }) => {
  const [stats, setStats] = useState({ totalOrders: 0, processing: 0, shipped: 0, delivered: 0, monthlyRevenue: 0 });
  // Section A: Store Owner Purchases (manual)
  const [manualOrders, setManualOrders] = useState([]); const [manualLoading, setManualLoading] = useState(true);
  const [manualPage, setManualPage] = useState(1); const [manualTotalPages, setManualTotalPages] = useState(0); const [manualTotal, setManualTotal] = useState(0);
  const [manualStatus, setManualStatus] = useState('all'); const [manualSearch, setManualSearch] = useState('');
  // Section B: Customer Orders (auto)
  const [autoOrders, setAutoOrders] = useState([]); const [autoLoading, setAutoLoading] = useState(true);
  const [autoPage, setAutoPage] = useState(1); const [autoTotalPages, setAutoTotalPages] = useState(0); const [autoTotal, setAutoTotal] = useState(0);
  const [autoStatus, setAutoStatus] = useState('all'); const [autoSearch, setAutoSearch] = useState('');
  // Detail + tracking
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingModal, setTrackingModal] = useState(null);
  const [trackingData, setTrackingData] = useState({ courierName: '', trackingNumber: '' });
  const [declineModal, setDeclineModal] = useState(null);
  const [declineReason, setDeclineReason] = useState('');

  const fetchSection = useCallback(async (source, page, status, search, setOrders, setLoading, setTotal, setTotalPages) => {
    try {
      setLoading(true);
      const params = { page, limit: 10, source };
      if (status !== 'all') params.status = status;
      if (search.trim()) params.search = search.trim();
      const res = await supplierApi.get('/api/supplier/orders/all', { params });
      setOrders(res.data.data || []); setTotal(res.data.total || 0); setTotalPages(res.data.pages || 0);
    } catch (e) { console.error('Fetch error:', e); } finally { setLoading(false); }
  }, [supplierApi]);

  useEffect(() => { fetchSection('manual', manualPage, manualStatus, manualSearch, setManualOrders, setManualLoading, setManualTotal, setManualTotalPages); }, [manualPage, manualStatus, manualSearch, fetchSection]);
  useEffect(() => { fetchSection('auto', autoPage, autoStatus, autoSearch, setAutoOrders, setAutoLoading, setAutoTotal, setAutoTotalPages); }, [autoPage, autoStatus, autoSearch, fetchSection]);
  useEffect(() => { supplierApi.get('/api/supplier/orders/all/stats').then(r => setStats(r.data.data || {})).catch(() => {}); }, [supplierApi]);

  const handleAdvance = async (orderId, newStatus) => {
    if (newStatus === 'shipped') { setTrackingModal(orderId); return; }
    try {
      await supplierApi.patch(`/api/supplier/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Status → ${STATUS_LABELS[newStatus]}`);
      fetchSection('manual', manualPage, manualStatus, manualSearch, setManualOrders, setManualLoading, setManualTotal, setManualTotalPages);
      fetchSection('auto', autoPage, autoStatus, autoSearch, setAutoOrders, setAutoLoading, setAutoTotal, setAutoTotalPages);
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to update status'); }
  };

  const handleTrackingSubmit = async () => {
    if (!trackingData.courierName || !trackingData.trackingNumber) { toast.error('Both fields required'); return; }
    try {
      await supplierApi.patch(`/api/supplier/orders/${trackingModal}/status`, { status: 'shipped', ...trackingData });
      toast.success('Marked as shipped with tracking'); setTrackingModal(null); setTrackingData({ courierName: '', trackingNumber: '' });
      fetchSection('manual', manualPage, manualStatus, manualSearch, setManualOrders, setManualLoading, setManualTotal, setManualTotalPages);
      fetchSection('auto', autoPage, autoStatus, autoSearch, setAutoOrders, setAutoLoading, setAutoTotal, setAutoTotalPages);
    } catch (e) { toast.error('Failed'); }
  };

  const handleDecline = async () => {
    if (!declineReason.trim()) { toast.error('Please select a reason'); return; }
    try {
      await supplierApi.post(`/api/supplier/orders/${declineModal._id}/decline`, { reason: declineReason });
      toast.success('Order declined. Refunds initiated.');
      setDeclineModal(null); setDeclineReason('');
      fetchSection('manual', manualPage, manualStatus, manualSearch, setManualOrders, setManualLoading, setManualTotal, setManualTotalPages);
      fetchSection('auto', autoPage, autoStatus, autoSearch, setAutoOrders, setAutoLoading, setAutoTotal, setAutoTotalPages);
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to decline'); }
  };

  return (
    <div className="space-y-8">
      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[
          { label: 'Total Orders', value: stats.totalOrders, icon: <Package className="w-5 h-5" />, color: 'text-blue-400' },
          { label: 'Processing', value: stats.processing, icon: <Clock className="w-5 h-5" />, color: 'text-yellow-400' },
          { label: 'Shipped', value: stats.shipped, icon: <Truck className="w-5 h-5" />, color: 'text-orange-400' },
          { label: 'Delivered', value: stats.delivered, icon: <CheckCircle className="w-5 h-5" />, color: 'text-green-400' },
          { label: 'This Month', value: `₹${(stats.monthlyRevenue || 0).toLocaleString('en-IN')}`, icon: <TrendingUp className="w-5 h-5" />, color: 'text-teal-400' }
        ].map((s, i) => (
          <div key={i} className="bg-gray-800/40 border border-gray-700/40 rounded-xl p-3">
            <div className="flex items-center justify-between mb-1"><span className="text-xs text-gray-500">{s.label}</span><span className={s.color}>{s.icon}</span></div>
            <div className="text-xl font-bold text-white">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Section A — Store Owner Purchases */}
      <OrderSection
        title="Store Owner Purchases" icon={<ShoppingBag className="w-5 h-5 text-yellow-400" />}
        orders={manualOrders} loading={manualLoading} page={manualPage} totalPages={manualTotalPages} total={manualTotal}
        setPage={setManualPage} onAdvance={handleAdvance} onView={setSelectedOrder} onDecline={setDeclineModal}
        statusFilter={manualStatus} setStatusFilter={setManualStatus} search={manualSearch} setSearch={setManualSearch}
      />

      {/* Section B — Customer Orders via Stores */}
      <OrderSection
        title="Customer Orders via Stores" icon={<Users className="w-5 h-5 text-teal-400" />}
        orders={autoOrders} loading={autoLoading} page={autoPage} totalPages={autoTotalPages} total={autoTotal}
        setPage={setAutoPage} onAdvance={handleAdvance} onView={setSelectedOrder} onDecline={setDeclineModal}
        statusFilter={autoStatus} setStatusFilter={setAutoStatus} search={autoSearch} setSearch={setAutoSearch}
      />

      {/* Detail Drawer */}
      {selectedOrder && (
        <>
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setSelectedOrder(null)} />
          <div className="fixed right-0 top-0 h-full w-full max-w-lg bg-gray-900 border-l border-gray-700 z-50 overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div><h2 className="text-lg font-bold text-white">Order Details</h2><p className="text-xs text-gray-400 font-mono">...{selectedOrder._id?.slice(-8)}</p></div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 rounded-lg hover:bg-gray-800"><X className="w-5 h-5 text-gray-400" /></button>
              </div>
              <div className="space-y-4">
                <div className="bg-gray-800/40 border border-gray-700/40 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-gray-400">Source</span><span className={`text-xs px-2 py-0.5 rounded font-bold ${selectedOrder.sourceType === 'auto' ? 'bg-teal-500/20 text-teal-400' : 'bg-gray-600/30 text-gray-400'}`}>{selectedOrder.sourceType === 'auto' ? 'Customer Order' : 'Store Owner Purchase'}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-400">Store</span><span className="text-white">{selectedOrder.storeName}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-400">Date</span><span className="text-white">{new Date(selectedOrder.createdAt).toLocaleString()}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-400">Total</span><span className="text-white font-bold">₹{(selectedOrder.totalAmount || 0).toLocaleString('en-IN')}</span></div>
                </div>
                <div className="bg-gray-800/40 border border-gray-700/40 rounded-xl p-4">
                  <h3 className="text-sm font-medium text-gray-300 mb-3">Products</h3>
                  {(selectedOrder.items || []).map((item, i) => (
                    <div key={i} className="flex justify-between py-2 border-b border-gray-700/30 last:border-0 text-sm">
                      <div><div className="text-white">{item.productName}</div><div className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.unitPrice}</div></div>
                      <div className="text-white font-medium">₹{(item.unitPrice * item.quantity).toLocaleString('en-IN')}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-gray-800/40 border border-gray-700/40 rounded-xl p-4">
                  <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4" /> Ship To</h3>
                  {(() => { const a = selectedOrder.shippingAddress || selectedOrder.customerDetails || {}; return (
                    <div className="text-sm text-gray-300 space-y-1">
                      <div className="font-medium text-white">{a.customerName || a.name || '—'}</div>
                      <div>{a.phone || '—'}</div><div>{a.addressLine1 || a.address || ''}</div>
                      {a.addressLine2 && <div>{a.addressLine2}</div>}
                      <div>{[a.city, a.state, a.pincode].filter(Boolean).join(', ')}</div>
                    </div>
                  ); })()}
                </div>
                <div className="bg-gray-800/40 border border-gray-700/40 rounded-xl p-4">
                  <h3 className="text-sm font-medium text-gray-300 mb-3">Status Progression</h3>
                  <StepProgress currentStatus={selectedOrder.status} orderId={selectedOrder._id} onAdvance={handleAdvance} />
                </div>
                {selectedOrder.tracking?.trackingNumber && (
                  <div className="bg-teal-500/5 border border-teal-500/20 rounded-xl p-4">
                    <h3 className="text-sm font-medium text-teal-300 mb-2 flex items-center gap-2"><Truck className="w-4 h-4" /> Tracking</h3>
                    <div className="text-sm text-white">{selectedOrder.tracking.courierName} — {selectedOrder.tracking.trackingNumber}</div>
                    <button onClick={() => { navigator.clipboard.writeText(selectedOrder.tracking.trackingNumber); toast.success('Copied!'); }} className="text-xs text-teal-400 mt-1 flex items-center gap-1 hover:underline"><Copy className="w-3 h-3" /> Copy</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Tracking Modal */}
      {trackingModal && (
        <>
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]" onClick={() => setTrackingModal(null)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl p-6 z-[60]">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Truck className="w-5 h-5 text-teal-400" /> Enter Tracking Info</h3>
            <div className="space-y-3">
              <input type="text" placeholder="Courier Name (e.g. Delhivery)" value={trackingData.courierName} onChange={e => setTrackingData(p => ({ ...p, courierName: e.target.value }))} className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:border-teal-500 outline-none" />
              <input type="text" placeholder="Tracking Number / AWB" value={trackingData.trackingNumber} onChange={e => setTrackingData(p => ({ ...p, trackingNumber: e.target.value }))} className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:border-teal-500 outline-none" />
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setTrackingModal(null)} className="px-4 py-2 text-gray-400 text-sm">Cancel</button>
              <button onClick={handleTrackingSubmit} className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl text-sm font-medium">Confirm & Ship</button>
            </div>
          </div>
        </>
      )}

      {/* Decline Modal */}
      {declineModal && (
        <>
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]" onClick={() => setDeclineModal(null)} />
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-gray-900 border border-gray-700 rounded-2xl p-6 z-[60]">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Ban className="w-5 h-5 text-red-400" /> Decline Order</h3>
            <p className="text-sm text-gray-400 mb-4">Select a reason for declining order #{declineModal._id?.slice(-8)}</p>
            <div className="space-y-2">
              {['Out of stock', 'Product damaged/unavailable', 'Cannot ship to this location', 'Other'].map(r => (
                <button key={r} onClick={() => setDeclineReason(r === 'Other' ? '' : r)} className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-colors border ${declineReason === r ? 'border-red-500 bg-red-500/10 text-red-300' : 'border-gray-700 bg-gray-800/50 text-gray-300 hover:bg-gray-800'}`}>{r}</button>
              ))}
              {(declineReason === '' || !['Out of stock', 'Product damaged/unavailable', 'Cannot ship to this location'].includes(declineReason)) && declineReason !== '' ? null : null}
              <input type="text" placeholder="Custom reason..." value={!['Out of stock', 'Product damaged/unavailable', 'Cannot ship to this location'].includes(declineReason) ? declineReason : ''} onChange={e => setDeclineReason(e.target.value)} className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-xl text-white text-sm placeholder-gray-500 focus:border-red-500 outline-none" />
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => { setDeclineModal(null); setDeclineReason(''); }} className="px-4 py-2 text-gray-400 text-sm">Cancel</button>
              <button onClick={handleDecline} disabled={!declineReason.trim()} className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white rounded-xl text-sm font-medium">Decline Order</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SupplierAllOrders;
