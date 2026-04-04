import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import {
  Users, CheckCircle, Coins, TrendingUp, BarChart3, TrendingDown,
  Plus, Search, ShoppingCart, DollarSign, ChevronDown, Trash2,
  Edit3, RefreshCw, UserCheck
} from 'lucide-react';

const RevenueManager = ({ selectedStore }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard-page');
  const [loading, setLoading] = useState(true);
  const [funds, setFunds] = useState([]);
  const [orders, setOrders] = useState([]);

  // Search/filter state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [customerSearch, setCustomerSearch] = useState('');

  // Data Fetching
  const fetchData = async () => {
    if (!selectedStore) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [fundsRes, ordersRes] = await Promise.all([
        api.get(`/api/revenue/${selectedStore._id}`),
        api.get(`/api/revenue/orders/${selectedStore._id}`)
      ]);

      if (fundsRes.data?.success) setFunds(fundsRes.data.data);
      if (ordersRes.data?.success) setOrders(ordersRes.data.data);
    } catch (err) {
      console.error('Error fetching data:', err);
      toast.error('Failed to load revenue data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedStore]);

  // Derived Stats
  const stats = useMemo(() => {
    const fundRevenue = funds.filter(f => f.type === 'revenue').reduce((sum, f) => sum + (f.amount || 0), 0);
    const orderRevenue = orders.filter(o => o.status === 'paid').reduce((sum, o) => sum + (Number(o.price) || 0), 0);
    const totalRevenue = fundRevenue + orderRevenue;
    const totalExpenses = funds.filter(f => f.type === 'expense').reduce((sum, f) => sum + (f.amount || 0), 0);
    const netProfit = totalRevenue - totalExpenses;
    const totalSales = orders.length;
    const uniqueCustomers = new Set(orders.map(o => o.customer)).size;

    return { totalRevenue, totalExpenses, netProfit, totalSales, uniqueCustomers };
  }, [funds, orders]);

  // Monthly chart data
  const monthlyChartData = useMemo(() => {
    const profitLossMap = new Map();
    
    // Process funds
    funds.forEach(fund => {
      const date = new Date(fund.createdAt || fund.date);
      if (isNaN(date)) return;
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const amount = fund.type === 'revenue' ? fund.amount : -fund.amount;
      if (!profitLossMap.has(monthKey)) {
        profitLossMap.set(monthKey, {
          name: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
          value: 0,
          fullDate: monthKey
        });
      }
      profitLossMap.get(monthKey).value += amount;
    });

    // Process paid orders
    orders.forEach(order => {
      if (order.status !== 'paid') return;
      const date = new Date(order.purchaseDate || order.createdAt || order.date);
      if (isNaN(date)) return;
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const amount = Number(order.price) || 0;
      if (!profitLossMap.has(monthKey)) {
        profitLossMap.set(monthKey, {
          name: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
          value: 0,
          fullDate: monthKey
        });
      }
      profitLossMap.get(monthKey).value += amount;
    });

    return Array.from(profitLossMap.values()).sort((a, b) => a.fullDate.localeCompare(b.fullDate));
  }, [funds, orders]);

  // Lifetime (yearly) chart data
  const lifetimeChartData = useMemo(() => {
    const yearMap = new Map();
    
    // Process funds
    funds.forEach(fund => {
      const date = new Date(fund.createdAt || fund.date);
      if (isNaN(date)) return;
      const year = `${date.getFullYear()}`;
      const amount = fund.type === 'revenue' ? fund.amount : -fund.amount;
      if (!yearMap.has(year)) {
        yearMap.set(year, { name: year, value: 0 });
      }
      yearMap.get(year).value += amount;
    });

    // Process paid orders
    orders.forEach(order => {
      if (order.status !== 'paid') return;
      const date = new Date(order.purchaseDate || order.createdAt || order.date);
      if (isNaN(date)) return;
      const year = `${date.getFullYear()}`;
      const amount = Number(order.price) || 0;
      if (!yearMap.has(year)) {
        yearMap.set(year, { name: year, value: 0 });
      }
      yearMap.get(year).value += amount;
    });

    return Array.from(yearMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [funds, orders]);

  // Customer aggregation
  const customerData = useMemo(() => {
    const map = {};
    orders.forEach(order => {
      if (!map[order.customer]) {
        map[order.customer] = { name: order.customer, totalOrders: 0, totalSpent: 0 };
      }
      map[order.customer].totalOrders++;
      if (order.status === 'paid') {
        map[order.customer].totalSpent += (order.price || 0);
      }
    });
    let list = Object.values(map);
    if (customerSearch) {
      list = list.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()));
    }
    return list.sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders, customerSearch]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = !orderSearch ||
        o.customer?.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.product?.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o._id?.toLowerCase().includes(orderSearch.toLowerCase());
      const matchStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Modals & Form State
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderModalMode, setOrderModalMode] = useState('add');
  const [orderForm, setOrderForm] = useState({
    id: '', customer: '', product: '', quantity: 1, price: '', status: 'pending',
    purchaseDate: new Date().toISOString().split('T')[0], deliveredDate: ''
  });

  const [revenueForm, setRevenueForm] = useState({ description: '', amount: '' });
  const [expenseForm, setExpenseForm] = useState({ description: '', amount: '' });

  // Status change modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [statusChangeOrderId, setStatusChangeOrderId] = useState(null);

  // Handlers
  const handleAddRevenue = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/api/revenue/${selectedStore._id}`, { ...revenueForm, type: 'revenue' });
      if (res.data.success) {
        toast.success('Revenue added successfully');
        setRevenueForm({ description: '', amount: '' });
        fetchData();
      }
    } catch (err) { toast.error('Error adding revenue'); }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/api/revenue/${selectedStore._id}`, { ...expenseForm, type: 'expense' });
      if (res.data.success) {
        toast.success('Expense added successfully');
        setExpenseForm({ description: '', amount: '' });
        fetchData();
      }
    } catch (err) { toast.error('Error adding expense'); }
  };

  const handleDeleteFund = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      const res = await api.delete(`/api/revenue/${id}`);
      if (res.data.success) {
        toast.success('Transaction deleted');
        fetchData();
      }
    } catch (err) { toast.error('Error deleting transaction'); }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    try {
      if (orderModalMode === 'add') {
        await api.post(`/api/revenue/orders/${selectedStore._id}`, orderForm);
        toast.success('Order added successfully');
      } else {
        await api.put(`/api/revenue/orders/${orderForm.id}`, orderForm);
        toast.success('Order updated successfully');
      }
      setShowOrderModal(false);
      fetchData();
    } catch (err) { toast.error('Error processing order'); }
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      await api.delete(`/api/revenue/orders/${id}`);
      toast.success('Order deleted');
      fetchData();
    } catch (err) { toast.error('Error deleting order'); }
  };

  const openEditOrder = (order) => {
    setOrderModalMode('edit');
    setOrderForm({
      id: order._id,
      customer: order.customer || '',
      product: order.product || '',
      quantity: order.quantity || 1,
      price: order.price || '',
      status: order.status || 'pending',
      purchaseDate: order.purchaseDate ? new Date(order.purchaseDate).toISOString().split('T')[0] : '',
      deliveredDate: order.deliveredDate ? new Date(order.deliveredDate).toISOString().split('T')[0] : ''
    });
    setShowOrderModal(true);
  };

  const handleStatusChange = async (newStatus) => {
    if (!statusChangeOrderId) return;
    try {
      await api.put(`/api/revenue/orders/${statusChangeOrderId}`, { status: newStatus });
      toast.success(`Order status changed to ${newStatus}`);
      setShowStatusModal(false);
      setStatusChangeOrderId(null);
      fetchData();
    } catch (err) { toast.error('Error updating status'); }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[50vh]">
         <div className="admin-loading inline-block mb-4 relative w-12 h-12">
            <style>{`
              .admin-loading::before {
                content: '';
                position: absolute; inset: 0;
                border-radius: 50%;
                border: 3px solid rgba(102, 126, 234, 0.3);
                border-top-color: #667eea;
                animation: admin-spin 1s ease-in-out infinite;
              }
              @keyframes admin-spin { to { transform: rotate(360deg); } }
            `}</style>
         </div>
         <p>Loading Revenue Data...</p>
      </div>
    );
  }

  if (!selectedStore) {
    return (
      <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[50vh]">
        <ShoppingCart className="w-16 h-16 text-slate-600 mb-4" />
        <p className="text-xl font-semibold mb-2">No Store Selected</p>
        <p className="text-slate-500">Please select a store from the sidebar to view revenue data.</p>
      </div>
    );
  }

  return (
    <div className="admin-theme m-0 p-0 text-[#f8fafc] min-h-[90vh] flex flex-col font-['Poppins']">
      <style>{`
        .admin-theme {
            --primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            --primary-purple: #667eea;
            --primary-pink: #764ba2;
            --bg-gradient: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f172a 100%);
            --card-bg: rgba(30, 41, 59, 0.5);
            --cyan-accent: #06b6d4;
            --green-success: #10b981;
            --red-error: #ef4444;
            background: var(--bg-gradient);
            border-radius: 1.5rem;
            overflow: hidden;
            border: 1px solid rgba(148, 163, 184, 0.1);
        }

        .admin-card {
            background: var(--card-bg);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-radius: 1rem;
            padding: 1.5rem;
            border: 1px solid rgba(148, 163, 184, 0.1);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            position: relative;
            overflow: hidden;
        }

        .admin-card::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 1px;
            background: var(--primary-gradient);
            opacity: 0;
            transition: opacity 0.3s ease;
        }

        .admin-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), 0 0 40px rgba(102, 126, 234, 0.1), inset 0 0 0 1px rgba(148, 163, 184, 0.1);
        }

        .admin-card:hover::before { opacity: 1; }

        .admin-btn {
            padding: 0.75rem 1.5rem; border-radius: 0.75rem; font-weight: 500; cursor: pointer;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); border: none; text-align: center;
            position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 0.5rem;
        }

        .admin-btn-primary { background: var(--primary-gradient); color: white; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4); }
        .admin-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6); }

        .admin-btn-success { background: linear-gradient(135deg, var(--green-success) 0%, #059669 100%); color: white; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.4); }
        .admin-btn-success:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(16, 185, 129, 0.6); }

        .admin-btn-danger { background: linear-gradient(135deg, var(--red-error) 0%, #dc2626 100%); color: white; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4); }
        .admin-btn-danger:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(239, 68, 68, 0.6); }

        .admin-btn-warning { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4); }
        .admin-btn-warning:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(245, 158, 11, 0.6); }

        .admin-badge { font-size: 0.75rem; font-weight: 600; padding: 0.375rem 0.875rem; border-radius: 9999px; text-align: center; border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(10px); }
        .badge-success { background: linear-gradient(135deg, var(--green-success) 0%, #059669 100%); color: white; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3); }
        .badge-pending { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; box-shadow: 0 4px 15px rgba(245, 158, 11, 0.3); }
        .badge-cancelled { background: linear-gradient(135deg, var(--red-error) 0%, #dc2626 100%); color: white; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.3); }

        .admin-table { width: 100%; border-collapse: separate; border-spacing: 0; text-align: left; }
        .admin-table th, .admin-table td { padding: 1rem; border-bottom: 1px solid rgba(148, 163, 184, 0.1); }
        .admin-table th { background: rgba(30, 41, 59, 0.8); font-weight: 600; text-transform: uppercase; font-size: 0.875rem; letter-spacing: 0.05em; color: #cbd5e1; position: sticky; top: 0; }
        .admin-table tr:hover td { background: rgba(30, 41, 59, 0.4); }

        .admin-tab { padding: 0.875rem 1.25rem; border-radius: 0.75rem; font-weight: 500; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); background: transparent; color: #cbd5e1; display: flex; align-items: center; gap: 0.75rem; border: 1px solid transparent; }
        .admin-tab:hover { color: #f8fafc; background: rgba(30, 41, 59, 0.5); border-color: rgba(102, 126, 234, 0.3); }
        .admin-tab.active { background: var(--primary-gradient); color: white; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3); border-color: transparent; }

        .admin-stat-card { display: flex; flex-direction: column; align-items: flex-start; padding: 1.5rem; border-radius: 1rem; color: white; position: relative; overflow: hidden; height: 100%; }
        .admin-stat-card::before { content: ''; position: absolute; inset: 0; background: var(--primary-gradient); opacity: 0.9; z-index: 1; }
        .admin-stat-card::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at top right, transparent 30%, rgba(255, 255, 255, 0.1) 100%); z-index: 2; }
        .admin-stat-card > * { position: relative; z-index: 3; }
        .admin-stat-card .icon { font-size: 2rem; margin-bottom: 1rem; opacity: 0.9; }
        .admin-stat-card h3 { font-size: 2rem; font-weight: 700; margin-bottom: 0.5rem; }
        .admin-stat-card p { font-size: 0.875rem; opacity: 0.9; }

        .admin-input, .admin-select { background: rgba(30, 41, 59, 0.7); border: 1px solid rgba(148, 163, 184, 0.2); border-radius: 0.75rem; padding: 0.875rem 1rem; color: #f8fafc; transition: all 0.3s; width: 100%; }
        .admin-input:focus, .admin-select:focus { outline: none; border-color: var(--primary-purple); box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); background: rgba(30, 41, 59, 0.9); }

        .admin-gradient-text { background: var(--primary-gradient); -webkit-background-clip: text; background-clip: text; color: transparent; font-weight: 700; }

        @keyframes admin-float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-10px); } }
        .admin-float { animation: admin-float 3s ease-in-out infinite; }

        .admin-modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(8px);
          z-index: 100; display: flex; align-items: center; justify-content: center; padding: 1rem;
        }
        .admin-modal {
          background: rgba(30,41,59,0.95); backdrop-filter: blur(40px); border-radius: 1.5rem;
          padding: 2rem; border: 1px solid rgba(148,163,184,0.1);
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5), 0 0 60px rgba(102,126,234,0.2);
          max-width: 90vw; max-height: 90vh; overflow-y: auto; width: 100%;
        }
      `}</style>

      {/* Top Navigation */}
      <div className="flex flex-wrap gap-2 p-6 pb-0 mb-2 mt-2 ml-4">
        {[
          { id: 'dashboard-page', label: 'Dashboard', icon: <BarChart3 className="w-5 h-5" /> },
          { id: 'orders-page', label: 'Orders', icon: <ShoppingCart className="w-5 h-5" /> },
          { id: 'customers-page', label: 'Customers', icon: <UserCheck className="w-5 h-5" /> },
          { id: 'funds-page', label: 'Funds Usage', icon: <DollarSign className="w-5 h-5" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`admin-tab ${activeTab === tab.id ? 'active' : ''}`}
          >
            {tab.icon} <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="p-6">
        {/* ===================== DASHBOARD TAB ===================== */}
        {activeTab === 'dashboard-page' && (
          <div className="space-y-8 animate-in fade-in zoom-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="admin-stat-card">
                  <Users className="icon admin-float" />
                  <h3>{stats.uniqueCustomers}</h3>
                  <p>Total Customers</p>
              </div>
              <div className="admin-stat-card">
                  <CheckCircle className="icon admin-float" style={{ animationDelay: '0.2s' }} />
                  <h3>{stats.totalSales}</h3>
                  <p>Total Orders</p>
              </div>
              <div className="admin-stat-card">
                  <Coins className="icon admin-float" style={{ animationDelay: '0.4s' }} />
                  <h3>₹{stats.totalRevenue.toFixed(0)}</h3>
                  <p>Total Revenue</p>
              </div>
              <div className="admin-stat-card">
                  <TrendingUp className="icon admin-float" style={{ animationDelay: '0.6s' }} />
                  <h3>₹{stats.netProfit.toFixed(0)}</h3>
                  <p>Net Profit</p>
              </div>
            </div>

            {/* Charts — monthly + lifetime */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="admin-card h-[400px]">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold admin-gradient-text">Monthly Profit/Loss</h2>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyChartData}>
                    <defs>
                      <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#667eea" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#764ba2" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#f8fafc' }} />
                    <Area type="monotone" dataKey="value" stroke="#667eea" strokeWidth={3} fill="url(#colorMonthly)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="admin-card h-[400px]">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold admin-gradient-text">Lifetime Profit/Loss</h2>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={lifetimeChartData}>
                    <defs>
                      <linearGradient id="colorLifetime" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#667eea" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#475569', borderRadius: '8px', color: '#f8fafc' }} />
                    <Area type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={3} fill="url(#colorLifetime)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="admin-card">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Recent Orders</h2>
                <div className="flex gap-3">
                  <button className="admin-btn admin-btn-success" onClick={() => {
                    setOrderModalMode('add');
                    setOrderForm({ id: '', customer: '', product: '', quantity: 1, price: '', status: 'pending', purchaseDate: new Date().toISOString().split('T')[0], deliveredDate: '' });
                    setShowOrderModal(true);
                  }}>
                    <Plus className="w-5 h-5" /> Add Order
                  </button>
                  <button className="admin-btn admin-btn-primary" onClick={() => setActiveTab('orders-page')}>
                    View All Orders
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto rounded-lg">
                <table className="admin-table">
                  <thead>
                    <tr><th>Order ID</th><th>Customer</th><th>Product</th><th>Amount (₹)</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 ? (
                      <tr><td colSpan="5" className="text-center py-4 text-slate-400">No recent orders</td></tr>
                    ) : orders.slice(0, 5).map(o => (
                      <tr key={o._id}>
                        <td className="text-xs text-slate-400">{o._id.substring(0, 10)}</td>
                        <td>{o.customer}</td>
                        <td className="font-medium">{o.product}</td>
                        <td className="admin-gradient-text font-bold">₹{o.price?.toFixed(2)}</td>
                        <td>
                          <span className={`admin-badge ${o.status === 'paid' ? 'badge-success' : o.status === 'pending' ? 'badge-pending' : 'badge-cancelled'}`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ===================== ORDERS TAB ===================== */}
        {activeTab === 'orders-page' && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
              <h2 className="text-2xl font-bold">Order History</h2>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text" placeholder="Search orders..."
                    className="admin-input pl-10 !w-48"
                    value={orderSearch} onChange={e => setOrderSearch(e.target.value)}
                  />
                </div>
                <select
                  className="admin-select !w-36"
                  value={orderStatusFilter} onChange={e => setOrderStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <button className="admin-btn admin-btn-success" onClick={() => {
                  setOrderModalMode('add');
                  setOrderForm({ id: '', customer: '', product: '', quantity: 1, price: '', status: 'pending', purchaseDate: new Date().toISOString().split('T')[0], deliveredDate: '' });
                  setShowOrderModal(true);
                }}>
                  <Plus className="w-5 h-5" /> Add Order
                </button>
              </div>
            </div>

            <div className="admin-card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="admin-table border-0">
                  <thead>
                    <tr><th>Order ID</th><th>Product</th><th>Customer</th><th>Qty</th><th>Price (₹)</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order._id}>
                        <td className="text-xs text-slate-400">{order._id.substring(0, 10)}</td>
                        <td className="font-medium">{order.product}</td>
                        <td>{order.customer}</td>
                        <td>{order.quantity || 1}</td>
                        <td className="admin-gradient-text font-bold">₹{order.price?.toFixed(2)}</td>
                        <td>
                          <span className={`admin-badge ${order.status === 'paid' ? 'badge-success' : order.status === 'pending' ? 'badge-pending' : 'badge-cancelled'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>{new Date(order.purchaseDate || order.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <button onClick={() => openEditOrder(order)} className="text-amber-400 hover:text-amber-300 transition-colors" title="Edit">
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => { setStatusChangeOrderId(order._id); setShowStatusModal(true); }} className="text-cyan-400 hover:text-cyan-300 transition-colors" title="Change Status">
                              <RefreshCw className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteOrder(order._id)} className="text-red-500 hover:text-red-400 transition-colors" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredOrders.length === 0 && (
                  <div className="text-center py-12">
                      <ShoppingCart className="w-12 h-12 text-slate-600 mb-4 mx-auto" />
                      <p className="text-slate-400">No orders found.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== CUSTOMERS TAB ===================== */}
        {activeTab === 'customers-page' && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <h2 className="text-2xl font-bold">Customer List</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text" placeholder="Search customers..."
                  className="admin-input pl-10 !w-56"
                  value={customerSearch} onChange={e => setCustomerSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="admin-table border-0">
                  <thead>
                    <tr>
                      <th>Customer Name</th>
                      <th>Total Orders</th>
                      <th>Total Spent (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerData.map(customer => (
                      <tr key={customer.name}>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-sm text-white font-bold">
                              {customer.name?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <span>{customer.name}</span>
                          </div>
                        </td>
                        <td>{customer.totalOrders}</td>
                        <td className="admin-gradient-text font-bold">₹{customer.totalSpent.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {customerData.length === 0 && (
                  <div className="text-center py-12">
                      <Users className="w-12 h-12 text-slate-600 mb-4 mx-auto" />
                      <p className="text-slate-400">No customers found.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== FUNDS TAB ===================== */}
        {activeTab === 'funds-page' && (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold mb-6">Funds Usage</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="admin-card">
                  <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                          <TrendingUp className="text-white w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-semibold">Add New Revenue</h3>
                  </div>
                  <form onSubmit={handleAddRevenue} className="flex flex-col gap-4">
                      <input type="text" placeholder="Description" required className="admin-input"
                        value={revenueForm.description} onChange={e => setRevenueForm({...revenueForm, description: e.target.value})} />
                      <input type="number" placeholder="Amount (₹)" step="0.01" required className="admin-input"
                        value={revenueForm.amount} onChange={e => setRevenueForm({...revenueForm, amount: e.target.value})} />
                      <button type="submit" className="admin-btn admin-btn-success w-full justify-center">
                          <Plus className="w-5 h-5 mr-2" /> Add Revenue
                      </button>
                  </form>
              </div>

              <div className="admin-card">
                  <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center">
                          <TrendingDown className="text-white w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-semibold">Add New Expense</h3>
                  </div>
                  <form onSubmit={handleAddExpense} className="flex flex-col gap-4">
                      <input type="text" placeholder="Description" required className="admin-input"
                        value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} />
                      <input type="number" placeholder="Amount (₹)" step="0.01" required className="admin-input"
                         value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: e.target.value})} />
                      <button type="submit" className="admin-btn admin-btn-danger w-full justify-center">
                          <Plus className="w-5 h-5 mr-2" /> Add Expense
                      </button>
                  </form>
              </div>
            </div>

            <div className="admin-card">
              <h3 className="text-xl font-semibold mb-6">Transactions History</h3>
              <div className="overflow-y-auto max-h-96 rounded-lg space-y-3">
                {funds.length === 0 ? <p className="text-slate-400 text-center py-8">No transactions recorded.</p> : funds.map(f => (
                  <div key={f._id} className="flex items-center justify-between p-4 bg-slate-800/30 rounded-lg border border-slate-700/50 hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${f.type === 'revenue' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                        {f.type === 'revenue' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg">{f.description}</h4>
                        <span className="text-xs text-slate-400">{new Date(f.date || f.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className={`text-xl font-bold ${f.type === 'revenue' ? 'text-green-500' : 'text-red-500'}`}>
                        {f.type === 'revenue' ? '+' : '-'}₹{f.amount?.toFixed(2)}
                      </span>
                      <button onClick={() => handleDeleteFund(f._id)} className="text-slate-500 hover:text-red-500 transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="admin-card text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mx-auto mb-4">
                      <TrendingUp className="text-white text-2xl w-8 h-8" />
                  </div>
                  <p className="text-gray-400 mb-2">Total Revenue</p>
                  <span className="text-3xl font-bold admin-gradient-text">₹{stats.totalRevenue.toFixed(0)}</span>
              </div>
              <div className="admin-card text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center mx-auto mb-4">
                      <TrendingDown className="text-white text-2xl w-8 h-8" />
                  </div>
                  <p className="text-gray-400 mb-2">Total Expenses</p>
                  <span className="text-3xl font-bold admin-gradient-text">₹{stats.totalExpenses.toFixed(0)}</span>
              </div>
              <div className="admin-card text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mx-auto mb-4">
                      <BarChart3 className="text-white text-2xl w-8 h-8" />
                  </div>
                  <p className="text-gray-400 mb-2">Net Profit</p>
                  <span className="text-3xl font-bold admin-gradient-text">₹{stats.netProfit.toFixed(0)}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================== ORDER ADD/EDIT MODAL ===================== */}
      {showOrderModal && (
        <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowOrderModal(false); }}>
          <div className="admin-modal max-w-lg">
            <h3 className="text-2xl font-bold mb-6 admin-gradient-text">
              {orderModalMode === 'add' ? 'Add New Order' : 'Edit Order'}
            </h3>
            <form onSubmit={handleOrderSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 mb-2 font-medium">Customer</label>
                  <input type="text" required className="admin-input" value={orderForm.customer} onChange={e => setOrderForm({...orderForm, customer: e.target.value})} />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2 font-medium">Product</label>
                  <input type="text" required className="admin-input" value={orderForm.product} onChange={e => setOrderForm({...orderForm, product: e.target.value})} />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2 font-medium">Quantity</label>
                  <input type="number" required min="1" className="admin-input" value={orderForm.quantity} onChange={e => setOrderForm({...orderForm, quantity: e.target.value})} />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2 font-medium">Total Price (₹)</label>
                  <input type="number" required step="0.01" className="admin-input" value={orderForm.price} onChange={e => setOrderForm({...orderForm, price: e.target.value})} />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2 font-medium">Status</label>
                  <select required className="admin-select" value={orderForm.status} onChange={e => setOrderForm({...orderForm, status: e.target.value})}>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-2 font-medium">Purchase Date</label>
                  <input type="date" required className="admin-input" value={orderForm.purchaseDate} onChange={e => setOrderForm({...orderForm, purchaseDate: e.target.value})} />
                </div>
                <div>
                  <label className="block text-slate-300 mb-2 font-medium">Delivered Date</label>
                  <input type="date" className="admin-input" value={orderForm.deliveredDate} onChange={e => setOrderForm({...orderForm, deliveredDate: e.target.value})} />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-700">
                <button type="button" className="admin-btn bg-slate-700 hover:bg-slate-600 text-white" onClick={() => setShowOrderModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary">
                  {orderModalMode === 'add' ? 'Add Order' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== STATUS CHANGE MODAL ===================== */}
      {showStatusModal && (
        <div className="admin-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) { setShowStatusModal(false); setStatusChangeOrderId(null); }}}>
          <div className="admin-modal max-w-sm text-center">
            <h3 className="text-2xl font-bold mb-6 admin-gradient-text">Change Order Status</h3>
            <div className="flex flex-col gap-3">
              <button className="admin-btn admin-btn-warning w-full justify-center" onClick={() => handleStatusChange('pending')}>
                Pending
              </button>
              <button className="admin-btn admin-btn-success w-full justify-center" onClick={() => handleStatusChange('paid')}>
                Paid
              </button>
              <button className="admin-btn admin-btn-danger w-full justify-center" onClick={() => handleStatusChange('cancelled')}>
                Cancelled
              </button>
            </div>
            <div className="flex justify-end mt-6">
              <button className="admin-btn bg-slate-700 hover:bg-slate-600 text-white" onClick={() => { setShowStatusModal(false); setStatusChangeOrderId(null); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RevenueManager;
