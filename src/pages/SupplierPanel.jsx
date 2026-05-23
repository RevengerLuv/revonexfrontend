import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Package, BarChart3, Settings, LogOut, Plus, Edit3, Trash2, ChevronDown, Truck, Zap, Eye, TrendingUp, DollarSign, Clock, Menu, X, Upload, MapPin } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import SupplierAllOrders from '../components/dashboard/SupplierAllOrders';
import { getImageUrl } from '../utils/imageHelpers';

const API = (() => {
  const getBase = () => process.env.REACT_APP_API_URL || (window.location.hostname === 'localhost' ? 'https://revonex-backend.onrender.com' : 'https://revonex-backend.onrender.com');
  const instance = axios.create({ baseURL: getBase().replace(/\/+$/, ''), timeout: 30000 });
  instance.interceptors.request.use(c => { const t = localStorage.getItem('supplier_token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
  return instance;
})();

const parseImageUrls = (value) => String(value || '')
  .split(/\n|,\s*(?=https?:\/\/|\/api\/|\/uploads\/|\/placeholder)/i)
  .map(s => s.trim())
  .filter(Boolean);

const renderImageUrl = (url) => getImageUrl(url || '/placeholder.svg');

// ── Auth Pages ──
const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', phone: '', businessName: '', password: '' });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm({ ...form, [k]: v });

  const submit = async e => {
    e.preventDefault(); setLoading(true);
    try {
      const endpoint = isLogin ? '/api/supplier/auth/login' : '/api/supplier/auth/register';
      const body = isLogin ? { email: form.email, password: form.password } : form;
      const res = await API.post(endpoint, body);
      localStorage.setItem('supplier_token', res.data.data.token);
      localStorage.setItem('supplier_data', JSON.stringify(res.data.data.supplier));
      onLogin(res.data.data.supplier);
      toast.success(isLogin ? 'Welcome back!' : 'Account created!');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-600 bg-clip-text text-transparent text-3xl font-bold">
            <ShoppingBag className="w-8 h-8 text-teal-500" /> Supplier Portal
          </div>
          <p className="text-gray-400 mt-2">Manage your products and orders</p>
        </div>
        <form onSubmit={submit} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          <div className="flex bg-gray-800 rounded-xl p-1">
            <button type="button" onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${isLogin ? 'bg-teal-600 text-white' : 'text-gray-400'}`}>Login</button>
            <button type="button" onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${!isLogin ? 'bg-teal-600 text-white' : 'text-gray-400'}`}>Register</button>
          </div>
          {!isLogin && <>
            <input placeholder="Full Name" value={form.name} onChange={e => set('name', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" required />
            <input placeholder="Business Name" value={form.businessName} onChange={e => set('businessName', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" required />
            <input placeholder="Phone" value={form.phone} onChange={e => set('phone', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" required />
          </>}
          <input type="email" placeholder="Email" value={form.email} onChange={e => set('email', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" required />
          <input type="password" placeholder="Password" value={form.password} onChange={e => set('password', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" required />
          <button type="submit" disabled={loading} className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-bold disabled:opacity-50">{loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}</button>
        </form>
      </div>
    </div>
  );
};

// ── Stat Card ──
const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-gray-800/60 border border-gray-700/50 rounded-2xl p-5">
    <div className="flex items-center gap-3">
      <div className={`p-2.5 rounded-xl ${color}`}><Icon className="w-5 h-5 text-white" /></div>
      <div><div className="text-2xl font-bold text-white">{value}</div><div className="text-xs text-gray-400">{label}</div></div>
    </div>
  </div>
);

// ── Dashboard Tab ──
const DashboardTab = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    API.get('/api/supplier/dashboard/stats').then(r => setStats(r.data.data)).catch(() => toast.error('Failed to load stats')).finally(() => setLoading(false));
  }, []);
  if (loading) return <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" /></div>;
  if (!stats) return null;
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white">Dashboard</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Total Revenue" value={`₹${(stats.totalRevenue || 0).toLocaleString()}`} color="bg-emerald-600" />
        <StatCard icon={Package} label="Total Orders" value={stats.totalOrders} color="bg-blue-600" />
        <StatCard icon={ShoppingBag} label="Active Products" value={stats.activeProducts} color="bg-purple-600" />
        <StatCard icon={Clock} label="Pending Orders" value={stats.pendingOrders} color="bg-orange-600" />
      </div>
      {stats.topProducts?.length > 0 && (
        <div className="bg-gray-800/40 border border-gray-700/50 rounded-2xl p-5">
          <h3 className="font-semibold text-white mb-4">Top Selling Products</h3>
          <div className="space-y-3">
            {stats.topProducts.map((p, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-300">{i + 1}. {p.name}</span>
                <span className="text-emerald-400 font-medium">₹{p.totalRevenue.toLocaleString()} ({p.totalQty} sold)</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Products Tab ──
const ProductsTab = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProd, setEditProd] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', category: '', images: [], basePrice: '', dropshippingPrice: '', suggestedSellingPrice: '', stock: '', unit: 'piece', minOrderQty: 1, isActive: true });

  const fetch = useCallback(() => {
    setLoading(true);
    API.get('/api/supplier/products').then(r => setProducts(r.data.data.products || [])).catch(() => { }).finally(() => setLoading(false));
  }, []);
  useEffect(() => { fetch(); }, [fetch]);

  const resetForm = () => { setForm({ name: '', description: '', category: '', images: [], basePrice: '', dropshippingPrice: '', suggestedSellingPrice: '', stock: '', unit: 'piece', minOrderQty: 1, isActive: true }); setEditProd(null); setShowForm(false); };

  const openEdit = p => { setForm({ ...p, basePrice: p.basePrice.toString(), dropshippingPrice: p.dropshippingPrice.toString(), suggestedSellingPrice: p.suggestedSellingPrice.toString(), stock: p.stock.toString() }); setEditProd(p); setShowForm(true); };

  const submit = async e => {
    e.preventDefault();
    const body = { ...form, basePrice: Number(form.basePrice), dropshippingPrice: Number(form.dropshippingPrice), suggestedSellingPrice: Number(form.suggestedSellingPrice), stock: Number(form.stock), minOrderQty: Number(form.minOrderQty) };
    try {
      if (editProd) { await API.patch(`/api/supplier/products/${editProd._id}`, body); toast.success('Product updated'); }
      else { await API.post('/api/supplier/products', body); toast.success('Product created'); }
      resetForm(); fetch();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const del = async id => { if (!window.confirm('Delete this product?')) return; try { await API.delete(`/api/supplier/products/${id}`); toast.success('Deleted'); fetch(); } catch { toast.error('Failed'); } };

  const set = (k, v) => setForm({ ...form, [k]: v });

  if (showForm) return (
    <form onSubmit={submit} className="space-y-4 max-w-2xl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">{editProd ? 'Edit' : 'Add'} Product</h2>
        <button type="button" onClick={resetForm} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
      </div>
      <input placeholder="Product Name *" value={form.name} onChange={e => set('name', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" required />
      <textarea placeholder="Description" value={form.description} onChange={e => set('description', e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" />
      <input placeholder="Category *" value={form.category} onChange={e => set('category', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-teal-500 outline-none" required />
      {/* FIX 6: Image upload */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Product Images</label>
        <div className="flex flex-wrap gap-2">
          {(form.images || []).map((url, i) => (
            <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-700">
              <img src={renderImageUrl(url)} alt="" className="w-full h-full object-cover" />
              <button type="button" onClick={() => set('images', form.images.filter((_, j) => j !== i))} className="absolute top-0 right-0 bg-red-500/80 text-white p-0.5 rounded-bl"><X className="w-3 h-3" /></button>
            </div>
          ))}
          <label className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-600 hover:border-teal-500 flex items-center justify-center cursor-pointer transition-colors">
            <Upload className="w-5 h-5 text-gray-500" />
            <input type="file" accept="image/*" multiple className="hidden" onChange={async e => {
              const files = Array.from(e.target.files);
              if (!files.length) return;
              const fd = new FormData();
              files.forEach(f => fd.append('images', f));
              try {
                const r = await API.post('/api/supplier/products/upload-images', fd);
                set('images', [...(form.images || []), ...r.data.data.urls]);
                toast.success(`${r.data.data.urls.length} image(s) uploaded`);
              } catch (err) {
                toast.error(err.response?.data?.error || 'Upload failed');
              } finally {
                e.target.value = '';
              }
            }} />
          </label>
        </div>
        <input placeholder="Or paste image URLs (comma-separated)" value={Array.isArray(form.images) ? form.images.join(', ') : form.images} onChange={e => set('images', parseImageUrls(e.target.value))} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:border-teal-500 outline-none" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="text-xs text-gray-400">Base Price *</label><input type="number" placeholder="₹" value={form.basePrice} onChange={e => set('basePrice', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 outline-none mt-1" required /></div>
        <div><label className="text-xs text-gray-400">Dropship Price *</label><input type="number" placeholder="₹" value={form.dropshippingPrice} onChange={e => set('dropshippingPrice', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 outline-none mt-1" required /></div>
        <div><label className="text-xs text-gray-400">Suggested Sell *</label><input type="number" placeholder="₹" value={form.suggestedSellingPrice} onChange={e => set('suggestedSellingPrice', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 outline-none mt-1" required /></div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><label className="text-xs text-gray-400">Stock</label><input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 outline-none mt-1" /></div>
        <div><label className="text-xs text-gray-400">Unit</label><input value={form.unit} onChange={e => set('unit', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 outline-none mt-1" /></div>
        <div><label className="text-xs text-gray-400">Min Order Qty</label><input type="number" value={form.minOrderQty} onChange={e => set('minOrderQty', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 outline-none mt-1" /></div>
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
        <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} className="accent-teal-500" /> Active (visible to stores)
      </label>
      <button type="submit" className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-bold">{editProd ? 'Update' : 'Create'} Product</button>
    </form>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Products ({products.length})</h2>
        <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-medium flex items-center gap-2"><Plus className="w-4 h-4" /> Add Product</button>
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" /></div> :
        products.length === 0 ? <div className="text-center py-16 text-gray-500"><Package className="w-12 h-12 mx-auto mb-3 opacity-40" /><p>No products yet</p></div> :
          <div className="space-y-3">
            {products.map(p => (
              <div key={p._id} className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 flex items-center gap-4">
                <img src={renderImageUrl(p.images?.[0])} alt="" className="w-14 h-14 rounded-lg object-cover bg-gray-700 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white truncate">{p.name}</div>
                  <div className="text-xs text-gray-400">{p.category} · Stock: {p.stock} · {p.isActive ? <span className="text-green-400">Active</span> : <span className="text-red-400">Inactive</span>}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm text-teal-400 font-medium">₹{p.dropshippingPrice}</div>
                  <div className="text-xs text-gray-500">Base: ₹{p.basePrice}</div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(p)} className="p-2 text-gray-400 hover:text-blue-400 rounded-lg"><Edit3 className="w-4 h-4" /></button>
                  <button onClick={() => del(p._id)} className="p-2 text-gray-400 hover:text-red-400 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>}
    </div>
  );
};

// ── Orders Tab (FIX 10: tracking modal, FIX 4: shipping address display) ──
const OrdersTab = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [trackingModal, setTrackingModal] = useState(null); // orderId to prompt tracking
  const [trackingForm, setTrackingForm] = useState({ courierName: '', trackingNumber: '' });
  const [trackingLoading, setTrackingLoading] = useState(false);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    const params = statusFilter ? { status: statusFilter } : {};
    API.get('/api/supplier/orders', { params }).then(r => setOrders(r.data.data.orders || [])).catch(() => { }).finally(() => setLoading(false));
  }, [statusFilter]);
  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const updateStatus = async (orderId, status, extra = {}) => {
    try { await API.patch(`/api/supplier/orders/${orderId}/status`, { status, ...extra }); toast.success('Status updated'); fetchOrders(); } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  // FIX 10: Submit tracking then mark shipped
  const submitTracking = async () => {
    if (!trackingForm.courierName || !trackingForm.trackingNumber) { toast.error('Both fields required'); return; }
    setTrackingLoading(true);
    await updateStatus(trackingModal, 'shipped', trackingForm);
    setTrackingModal(null);
    setTrackingForm({ courierName: '', trackingNumber: '' });
    setTrackingLoading(false);
  };

  const statusColors = { pending_payment: 'text-yellow-400 bg-yellow-500/10', paid: 'text-blue-400 bg-blue-500/10', processing: 'text-purple-400 bg-purple-500/10', shipped: 'text-cyan-400 bg-cyan-500/10', delivered: 'text-green-400 bg-green-500/10', cancelled: 'text-red-400 bg-red-500/10', failed: 'text-red-400 bg-red-500/10' };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Orders</h2>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none">
          <option value="">All Status</option>
          {['paid', 'processing', 'shipped', 'delivered', 'cancelled', 'failed'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" /></div> :
        orders.length === 0 ? <div className="text-center py-16 text-gray-500">No orders found</div> :
          <div className="space-y-3">
            {orders.map(o => (
              <div key={o._id} className="bg-gray-800/60 border border-gray-700/50 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm"><span className="text-gray-400">Order</span> <span className="text-white font-mono">{o._id.slice(-8)}</span></div>
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[o.status] || ''}`}>{o.status}</span>
                </div>
                <div className="text-xs text-gray-400">
                  Store: <span className="text-white">{o.storeId?.storeName || o.storeId?.storeSlug || 'N/A'}</span> · Type: <span className="text-white">{o.orderType}</span> · Amount: <span className="text-emerald-400 font-medium">₹{o.totalAmount}</span>
                </div>
                <div className="text-xs text-gray-500">{o.items?.map(i => `${i.productName} x${i.quantity}`).join(', ')}</div>
                <div className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</div>

                {/* Show delivery address for ALL order types */}
                {o.orderType === 'dropshipping' && o.shippingAddress?.customerName && (
                  <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3 space-y-1">
                    <div className="flex items-center gap-1 text-xs font-medium text-teal-400"><MapPin className="w-3 h-3" /> Ship To (Customer):</div>
                    <div className="text-xs text-gray-300">{o.shippingAddress.customerName} · {o.shippingAddress.phone}</div>
                    <div className="text-xs text-gray-400">{o.shippingAddress.addressLine1}{o.shippingAddress.addressLine2 ? `, ${o.shippingAddress.addressLine2}` : ''}</div>
                    <div className="text-xs text-gray-400">{o.shippingAddress.city}, {o.shippingAddress.state} — {o.shippingAddress.pincode}</div>
                  </div>
                )}
                {o.orderType === 'wholesale' && o.customerDetails?.name && (
                  <div className="bg-gray-900/60 border border-gray-700/40 rounded-lg p-3 space-y-1">
                    <div className="flex items-center gap-1 text-xs font-medium text-orange-400"><MapPin className="w-3 h-3" /> Deliver To (Store Owner):</div>
                    <div className="text-xs text-gray-300">{o.customerDetails.name} · {o.customerDetails.phone}</div>
                    <div className="text-xs text-gray-400">{o.customerDetails.address}</div>
                    <div className="text-xs text-gray-400">{o.customerDetails.city}{o.customerDetails.state ? `, ${o.customerDetails.state}` : ''}{o.customerDetails.pincode ? ` — ${o.customerDetails.pincode}` : ''}</div>
                  </div>
                )}

                {/* FIX 10: Show tracking if shipped */}
                {o.tracking?.trackingNumber && (
                  <div className="text-xs text-cyan-400">📦 {o.tracking.courierName} — {o.tracking.trackingNumber}</div>
                )}

                {['paid', 'processing', 'shipped'].includes(o.status) && (
                  <div className="flex gap-2">
                    {o.status === 'paid' && <button onClick={() => updateStatus(o._id, 'processing')} className="text-xs px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg">Mark Processing</button>}
                    {o.status === 'processing' && <button onClick={() => { setTrackingModal(o._id); setTrackingForm({ courierName: '', trackingNumber: '' }); }} className="text-xs px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg">Mark Shipped</button>}
                    {o.status === 'shipped' && <button onClick={() => updateStatus(o._id, 'delivered')} className="text-xs px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg">Mark Delivered</button>}
                  </div>
                )}
              </div>
            ))}
          </div>}

      {/* FIX 10: Tracking Info Modal */}
      {trackingModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setTrackingModal(null)}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-sm w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white flex items-center gap-2"><Truck className="w-5 h-5 text-cyan-400" /> Shipping Details</h3>
              <button onClick={() => setTrackingModal(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <input placeholder="Courier Name (e.g. Delhivery, BlueDart)" value={trackingForm.courierName} onChange={e => setTrackingForm({ ...trackingForm, courierName: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-500 outline-none" />
            <input placeholder="Tracking Number / AWB" value={trackingForm.trackingNumber} onChange={e => setTrackingForm({ ...trackingForm, trackingNumber: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-500 outline-none" />
            <button onClick={submitTracking} disabled={trackingLoading || !trackingForm.courierName || !trackingForm.trackingNumber} className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold disabled:opacity-50">
              {trackingLoading ? 'Submitting...' : 'Confirm & Mark Shipped'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Settings Tab ──
const SettingsTab = () => {
  const [form, setForm] = useState({ name: '', phone: '', businessName: '', address: '', gstNumber: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/supplier/auth/me').then(r => { const d = r.data.data; setForm({ name: d.name || '', phone: d.phone || '', businessName: d.businessName || '', address: d.address || '', gstNumber: d.gstNumber || '' }); }).catch(() => { }).finally(() => setLoading(false));
  }, []);

  const save = async e => {
    e.preventDefault();
    try { await API.patch('/api/supplier/settings', form); toast.success('Settings saved'); } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" /></div>;

  return (
    <form onSubmit={save} className="space-y-4 max-w-lg">
      <h2 className="text-xl font-bold text-white">Settings</h2>
      {Object.entries(form).map(([k, v]) => (
        <div key={k}><label className="text-xs text-gray-400 capitalize">{k.replace(/([A-Z])/g, ' $1')}</label>
          <input value={v} onChange={e => setForm({ ...form, [k]: e.target.value })} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-teal-500 outline-none mt-1" /></div>
      ))}
      <button type="submit" className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold">Save Settings</button>
    </form>
  );
};

// ── Main Panel ──
const SupplierPanel = () => {
  const [supplier, setSupplier] = useState(null);
  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem('supplier_token');
    const d = localStorage.getItem('supplier_data');
    if (t && d) { try { setSupplier(JSON.parse(d)); } catch { } }
  }, []);

  const logout = () => { localStorage.removeItem('supplier_token'); localStorage.removeItem('supplier_data'); setSupplier(null); };

  if (!supplier) return <><Toaster position="top-right" /><AuthPage onLogin={setSupplier} /></>;

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: Truck },
    { id: 'all-orders', label: 'All Orders', icon: ShoppingBag },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <Toaster position="top-right" />
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 border-r border-gray-800 transform transition-transform lg:relative lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-2 text-teal-400 font-bold text-lg"><ShoppingBag className="w-5 h-5" /> Supplier Panel</div>
          <div className="text-xs text-gray-500 mt-1 truncate">{supplier.businessName}</div>
        </div>
        <nav className="p-3 space-y-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${tab === t.id ? 'bg-teal-600/20 text-teal-400' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-4 left-3 right-3">
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"><LogOut className="w-4 h-4" /> Logout</button>
        </div>
      </aside>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      {/* Main */}
      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 bg-gray-950/80 backdrop-blur-lg border-b border-gray-800 px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-400"><Menu className="w-5 h-5" /></button>
          <h1 className="text-lg font-semibold text-white capitalize">{tab}</h1>
          <div className="ml-auto text-sm text-gray-400">{supplier.name}</div>
        </header>
        <div className="p-6">
          {tab === 'dashboard' && <DashboardTab />}
          {tab === 'products' && <ProductsTab />}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'all-orders' && <SupplierAllOrders supplierApi={API} />}
          {tab === 'settings' && <SettingsTab />}
        </div>
      </main>
    </div>
  );
};

export default SupplierPanel;
