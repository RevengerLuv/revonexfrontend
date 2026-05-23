/**
 * DropshippingInventorySelector.jsx — Phase 3
 * 
 * Modal that lets store owners pick a dropshipping inventory item
 * to auto-populate the Add Product form fields.
 */
import React, { useState, useEffect } from 'react';
import { X, Package, CheckCircle, Search, ShoppingBag, Loader, TrendingUp } from 'lucide-react';
import api from '../../services/api';
import { getImageUrl } from '../../utils/imageHelpers';

const DropshippingInventorySelector = ({ storeId, onSelect, onClose }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!storeId) return;
    setLoading(true);
    api.get('/api/plugins/dropshipping/inventory', {
      params: { storeId, purchaseType: 'dropshipping' }
    })
      .then(res => setItems(res.data.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [storeId]);

  const filtered = items.filter(item => {
    const prod = item.supplierProductId || {};
    const q = search.toLowerCase();
    return (
      (prod.name || '').toLowerCase().includes(q) ||
      (prod.category || '').toLowerCase().includes(q)
    );
  });

  const handleConfirm = () => {
    if (!selected) return;
    const prod = selected.supplierProductId || {};
    onSelect({
      inventoryItem: selected,
      supplierProduct: prod,
      // Auto-populate data
      name: prod.name || '',
      description: prod.description || '',
      images: prod.images || [],
      price: selected.sellingPrice || prod.suggestedSellingPrice || 0,
      category: prod.category || '',
      // dropshippingMeta
      dropshippingMeta: {
        isDropshipped: true,
        storeInventoryItemId: selected._id,
        supplierProductId: prod._id,
        supplierCost: selected.lockedSupplierCost || prod.dropshippingPrice || 0
      }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-700/50">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Package className="w-5 h-5 text-teal-400" />
              Your Dropshipping Inventory
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Select a product to auto-populate the form</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1"><X className="w-5 h-5" /></button>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b border-gray-800/50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-gray-500 focus:border-teal-500 outline-none"
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader className="w-8 h-8 text-teal-500 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="w-14 h-14 mx-auto mb-4 text-gray-600" />
              <h3 className="text-white font-medium mb-1">
                {items.length === 0 ? "No dropshipping products yet" : "No results"}
              </h3>
              <p className="text-sm text-gray-500">
                {items.length === 0
                  ? "Go to the Shopping tab to source products from suppliers."
                  : "Try a different search term."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map(item => {
                const prod = item.supplierProductId || {};
                const margin = item.sellingPrice - (prod.dropshippingPrice || 0);
                const isSelected = selected?._id === item._id;
                return (
                  <div
                    key={item._id}
                    onClick={() => setSelected(isSelected ? null : item)}
                    className={`relative cursor-pointer rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-teal-500 bg-teal-500/10 ring-1 ring-teal-500/40'
                        : 'border-gray-700/50 bg-gray-800/40 hover:border-gray-600'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle className="w-5 h-5 text-teal-400" />
                      </div>
                    )}
                    <div className="flex gap-3">
                      <img
                        src={getImageUrl(prod.images?.[0])}
                        alt=""
                        className="w-16 h-16 rounded-lg object-cover bg-gray-700 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-white text-sm truncate">{prod.name || 'Unknown'}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{prod.category}</div>
                        <div className="flex items-center gap-3 mt-2 text-xs">
                          <span className="text-gray-400">
                            Cost: <span className="text-orange-400">₹{prod.dropshippingPrice}</span>
                          </span>
                          <span className="text-gray-400">
                            Sell: <span className="text-emerald-400">₹{item.sellingPrice}</span>
                          </span>
                          <span className="flex items-center gap-0.5 text-teal-400">
                            <TrendingUp className="w-3 h-3" />
                            ₹{margin}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 border-t border-gray-700/50">
          <span className="text-xs text-gray-500">{filtered.length} product(s)</span>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 text-gray-400 hover:text-white text-sm">Cancel</button>
            <button
              onClick={handleConfirm}
              disabled={!selected}
              className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 text-white rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Confirm Selection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DropshippingInventorySelector;
