import React, { useState, useEffect, useCallback } from 'react';
import { Package, ShoppingBag, Edit3, Trash2, ToggleLeft, ToggleRight, X, Save, ClipboardList } from 'lucide-react';
import apiService from '../../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import DropshippingOrders from './DropshippingOrders';
import { getImageUrl } from '../../../utils/imageHelpers';

const DropshippingInventory = ({ store }) => {
  const [tab, setTab] = useState('inventory'); // 'inventory' | 'orders'
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const navigate = useNavigate();
  const storeId = store?._id || store?.id;

  const fetchInventory = useCallback(async () => {
    if (!storeId) return;
    setLoading(true);
    try {
      const res = await apiService.get('/api/plugins/dropshipping/inventory', { params: { storeId } });
      setItems(res.data.data || []);
    } catch { toast.error('Failed to load inventory'); }
    setLoading(false);
  }, [storeId]);

  useEffect(() => { if (tab === 'inventory') fetchInventory(); }, [fetchInventory, tab]);

  const toggleListing = async (item) => {
    try {
      await apiService.patch(`/api/plugins/dropshipping/inventory/${item._id}?storeId=${storeId}`, { isListed: !item.isListed });
      setItems(prev => prev.map(i => i._id === item._id ? { ...i, isListed: !i.isListed } : i));
      toast.success(item.isListed ? 'Product unlisted' : 'Product listed');
    } catch { toast.error('Failed to update'); }
  };

  const savePrice = async () => {
    if (!editItem) return;
    try {
      await apiService.patch(`/api/plugins/dropshipping/inventory/${editItem._id}?storeId=${storeId}`, { sellingPrice: Number(editPrice) });
      setItems(prev => prev.map(i => i._id === editItem._id ? { ...i, sellingPrice: Number(editPrice) } : i));
      toast.success('Price updated');
      setEditItem(null);
    } catch { toast.error('Failed to update price'); }
  };

  const removeItem = async (item) => {
    if (!window.confirm('Remove this product from your inventory?')) return;
    try {
      await apiService.delete(`/api/plugins/dropshipping/inventory/${item._id}?storeId=${storeId}`);
      setItems(prev => prev.filter(i => i._id !== item._id));
      toast.success('Removed from inventory');
    } catch { toast.error('Failed to remove'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Package className="w-6 h-6 text-teal-400" /> Manage Inventory</h1>
          <p className="text-sm text-gray-400 mt-1">{tab === 'inventory' ? `${items.length} products` : 'Track your orders'}</p>
        </div>
        <button onClick={() => navigate('/dashboard/dropshipping/shopping')} className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-teal-500/20 transition-all">
          <ShoppingBag className="w-4 h-4" /> Go Shopping
        </button>
      </div>

      {/* Sub-nav tabs: Inventory / My Orders */}
      <div className="flex gap-1 bg-gray-800/60 p-1 rounded-xl w-fit">
        <button onClick={() => setTab('inventory')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'inventory' ? 'bg-teal-600 text-white' : 'text-gray-400 hover:text-white'}`}>
          <Package className="w-4 h-4 inline mr-1.5" />Inventory
        </button>
        <button onClick={() => setTab('orders')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'orders' ? 'bg-teal-600 text-white' : 'text-gray-400 hover:text-white'}`}>
          <ClipboardList className="w-4 h-4 inline mr-1.5" />My Orders
        </button>
      </div>

      {tab === 'orders' ? (
        <DropshippingOrders store={store} />
      ) : (
        <>
          {loading ? (
            <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-500 rounded-full animate-spin" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-20">
              <Package className="w-16 h-16 mx-auto mb-4 text-gray-600" />
              <h3 className="text-lg font-medium text-gray-400 mb-2">No products in inventory</h3>
              <p className="text-sm text-gray-500 mb-6">Start by browsing supplier products and adding them to your store.</p>
              <button onClick={() => navigate('/dashboard/dropshipping/shopping')} className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-medium transition-colors">Browse Products</button>
            </div>
          ) : (
            <div className="bg-gray-800/40 border border-gray-700/50 rounded-2xl overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-800/80 text-xs font-medium text-gray-400 uppercase tracking-wider">
                <div className="col-span-4">Product</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-1">Qty</div>
                <div className="col-span-2">Selling Price</div>
                <div className="col-span-1">Listed</div>
                <div className="col-span-2">Actions</div>
              </div>
              {items.map(item => {
                const prod = item.supplierProductId || {};
                return (
                  <div key={item._id} className="grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-4 border-t border-gray-700/50 items-center hover:bg-gray-800/30 transition-colors">
                    <div className="col-span-4 flex items-center gap-3">
                      <img src={getImageUrl(prod.images?.[0])} alt="" className="w-12 h-12 rounded-lg object-cover bg-gray-700 flex-shrink-0" />
                      <div className="min-w-0">
                        <div className="font-medium text-white truncate">{prod.name || 'Unknown'}</div>
                        <div className="text-xs text-gray-500">{prod.category}</div>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <span className={`text-xs px-2 py-1 rounded-full ${item.purchaseType === 'dropshipping' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-teal-500/20 text-teal-400'}`}>
                        {item.purchaseType === 'dropshipping' ? 'Dropship' : 'Wholesale'}
                      </span>
                    </div>
                    <div className="col-span-1 text-sm">
                      {(() => {
                        const qty = item.quantityOwned;
                        if (item.purchaseType === 'dropshipping' && !item.prePaid && (!qty || qty === 0)) {
                          return <span className="text-gray-500 italic text-xs">On Demand</span>;
                        }
                        if (!Number.isFinite(qty) || qty === null || qty === undefined) {
                          return <span className="text-gray-500 italic text-xs">On Demand</span>;
                        }
                        return <span className="text-gray-300">{qty} pcs</span>;
                      })()}
                    </div>
                    <div className="col-span-2 text-sm font-medium text-emerald-400">₹{item.sellingPrice}</div>
                    <div className="col-span-1">
                      <button onClick={() => toggleListing(item)} className="text-gray-400 hover:text-white transition-colors">
                        {item.isListed ? <ToggleRight className="w-6 h-6 text-teal-400" /> : <ToggleLeft className="w-6 h-6 text-gray-600" />}
                      </button>
                    </div>
                    <div className="col-span-2 flex gap-2">
                      <button onClick={() => { setEditItem(item); setEditPrice(item.sellingPrice.toString()); }} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"><Edit3 className="w-4 h-4" /></button>
                      <button onClick={() => removeItem(item)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Edit Price Drawer */}
      {editItem && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditItem(null)}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-sm w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">Edit Selling Price</h3>
              <button onClick={() => setEditItem(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="text-sm text-gray-400">Product: <span className="text-white">{editItem.supplierProductId?.name}</span></div>
            <div>
              <label className="text-sm text-gray-400">Selling Price (₹)</label>
              <input type="number" value={editPrice} onChange={e => setEditPrice(e.target.value)} className="w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:border-teal-500 outline-none" min={0} />
            </div>
            <button onClick={savePrice} className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-medium flex items-center justify-center gap-2"><Save className="w-4 h-4" /> Save Price</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DropshippingInventory;
