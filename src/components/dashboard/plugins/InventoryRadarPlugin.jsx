import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Download, PackageCheck, PackageX, RefreshCw, Search, TrendingDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { exportProducts, getProductsByStore } from '../../../services/productService';

const getStock = (product) => Number(product?.stock ?? product?.inventory ?? product?.quantity ?? 0);
const getPrice = (product) => Number(product?.sellingPrice ?? product?.price ?? product?.regularPrice ?? 0);

const StatCard = ({ icon: Icon, label, value, tone }) => (
  <div className="rounded-2xl border border-gray-800 bg-gray-950/70 p-5">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-400">{label}</p>
        <p className="mt-2 text-3xl font-black text-white">{value}</p>
      </div>
      <div className={`rounded-2xl p-3 ${tone}`}>
        <Icon className="h-6 w-6" />
      </div>
    </div>
  </div>
);

const InventoryRadarPlugin = ({ store }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [threshold, setThreshold] = useState(5);
  const [query, setQuery] = useState('');

  const loadProducts = async () => {
    if (!store?._id) return;
    setLoading(true);
    try {
      const data = await getProductsByStore(store._id);
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Could not load inventory radar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [store?._id]);

  const radar = useMemo(() => {
    const normalized = products.map((product) => ({
      ...product,
      stockValue: getStock(product),
      priceValue: getPrice(product)
    }));

    const outOfStock = normalized.filter((product) => product.stockValue <= 0);
    const lowStock = normalized.filter((product) => product.stockValue > 0 && product.stockValue <= threshold);
    const filtered = normalized
      .filter((product) => `${product.name || ''} ${product.category || ''}`.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => a.stockValue - b.stockValue);

    const revenueAtRisk = [...outOfStock, ...lowStock].reduce((sum, product) => sum + product.priceValue * Math.max(product.stockValue, 1), 0);

    return { normalized, outOfStock, lowStock, filtered, revenueAtRisk };
  }, [products, query, threshold]);

  const exportRiskReport = () => {
    const riskyProducts = [...radar.outOfStock, ...radar.lowStock];
    if (!riskyProducts.length) {
      toast.success('No low-stock products to export');
      return;
    }
    exportProducts(riskyProducts);
  };

  if (!store?._id) {
    return (
      <div className="rounded-2xl border border-gray-800 bg-gray-950 p-8 text-center text-gray-300">
        Select a store to scan inventory.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-800 bg-gray-950/80 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">Inventory Radar</p>
          <h1 className="mt-2 text-3xl font-black text-white">Catch stock problems before orders fail</h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-400">
            Live scan for out-of-stock, low-stock, and revenue-at-risk products in {store.name || 'this store'}.
          </p>
        </div>
        <button
          onClick={loadProducts}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 font-bold text-gray-950 transition hover:bg-emerald-400 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard icon={PackageCheck} label="Products scanned" value={radar.normalized.length} tone="bg-emerald-500/15 text-emerald-300" />
        <StatCard icon={PackageX} label="Out of stock" value={radar.outOfStock.length} tone="bg-red-500/15 text-red-300" />
        <StatCard icon={AlertTriangle} label="Low stock" value={radar.lowStock.length} tone="bg-amber-500/15 text-amber-300" />
        <StatCard icon={TrendingDown} label="Revenue at risk" value={`Rs. ${Math.round(radar.revenueAtRisk).toLocaleString('en-IN')}`} tone="bg-purple-500/15 text-purple-300" />
      </div>

      <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search product or category"
              className="w-full rounded-xl border border-gray-800 bg-gray-900 py-3 pl-10 pr-3 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <label className="flex items-center gap-3 rounded-xl border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-gray-300">
            Low stock threshold
            <input
              type="number"
              min="1"
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value || 1))}
              className="w-20 rounded-lg border border-gray-700 bg-gray-950 px-2 py-1 text-white outline-none"
            />
          </label>
          <button
            onClick={exportRiskReport}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-sm font-bold text-gray-200 hover:bg-gray-800"
          >
            <Download className="h-4 w-4" />
            Export Risk
          </button>
        </div>

        <div className="mt-5 overflow-hidden rounded-xl border border-gray-800">
          <div className="grid grid-cols-12 bg-gray-900 px-4 py-3 text-xs font-bold uppercase tracking-wider text-gray-400">
            <span className="col-span-6">Product</span>
            <span className="col-span-2">Stock</span>
            <span className="col-span-2">Price</span>
            <span className="col-span-2">Status</span>
          </div>
          {radar.filtered.slice(0, 40).map((product) => {
            const status = product.stockValue <= 0 ? 'Out' : product.stockValue <= threshold ? 'Low' : 'Healthy';
            const statusClass = status === 'Out' ? 'text-red-300' : status === 'Low' ? 'text-amber-300' : 'text-emerald-300';
            return (
              <motion.div
                key={product._id || product.id || product.name}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-12 border-t border-gray-800 px-4 py-3 text-sm text-gray-200"
              >
                <span className="col-span-6 truncate font-semibold">{product.name || 'Untitled product'}</span>
                <span className="col-span-2">{product.stockValue}</span>
                <span className="col-span-2">Rs. {product.priceValue.toLocaleString('en-IN')}</span>
                <span className={`col-span-2 font-bold ${statusClass}`}>{status}</span>
              </motion.div>
            );
          })}
          {!loading && !radar.filtered.length && (
            <div className="px-4 py-8 text-center text-sm text-gray-400">No matching products found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryRadarPlugin;
