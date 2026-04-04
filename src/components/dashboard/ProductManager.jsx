// client/src/components/dashboard/ProductManager.jsx

import React, { useState, useEffect, useMemo } from 'react';

import { toast } from 'react-hot-toast';

import {

  Package,

  Plus,

  Filter,

  Search,

  Grid,

  List,

  BarChart3,

  TrendingUp,

  Eye,

  EyeOff,

  CheckCircle,

  XCircle,

  AlertCircle,

  Star,

  TrendingDown,

  Hash,

  DollarSign,

  ShoppingBag,

  Edit2,

  Trash2,

  ExternalLink,

  Target,

  PieChart,

  Sparkles,

  Zap

} from 'lucide-react';

import { Link } from 'react-router-dom';

import * as productService from '../../services/productService';

import api from '../../services/api';

import DashboardAddProduct from '../DashboardAddProduct';



const ProductManager = ({ storeId, onUpdate }) => {

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [productLimits, setProductLimits] = useState({ current: 0, max: 0 });

  const [viewMode, setViewMode] = useState('grid');

  const [searchQuery, setSearchQuery] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');

  const [typeFilter, setTypeFilter] = useState('all');

  const [selectedProducts, setSelectedProducts] = useState([]);

  const [showAnalytics, setShowAnalytics] = useState(true);

  const [sortBy, setSortBy] = useState('newest');

  const [isEditing, setIsEditing] = useState(false);

  const [editProduct, setEditProduct] = useState(null);



  // Fetch products from backend

  const fetchProducts = async () => {

    if (!storeId) return;



    setLoading(true);

    try {

      const data = await productService.getProductsByStore(storeId);

      setProducts(data);

      calculateEnhancedStats(data);



      // Also fetch limits

      const token = localStorage.getItem('token');

      const response = await fetch('https://revonex-backend.onrender.com/api/products/limits', {

        headers: { 'Authorization': `Bearer ${token}` }

      });

      if (response.ok) {

        const limitData = await response.json();

        if (limitData.success) {

          setProductLimits({

            current: limitData.data.currentCount,

            max: limitData.data.maxLimit

          });

        }

      }

    } catch (error) {

      toast.error('Failed to fetch products');

      console.error(error);

    } finally {

      setLoading(false);

    }

  };



  useEffect(() => {

    fetchProducts();

  }, [storeId]);



  const handleUpdate = () => {

    fetchProducts();

    if (onUpdate) onUpdate();

  };



  const handleEdit = (product) => {

    setEditProduct(product);

    setIsEditing(true);

  };



  const handleDelete = async (productId) => {

    if (!window.confirm('Are you sure you want to delete this product?')) return;



    try {

      // Use api directly with storeId query string to satisfy backend middleware

      await api.delete(`/api/products/${productId}?storeId=${storeId}`);

      toast.success('Product deleted successfully');

      handleUpdate();

    } catch (error) {

      console.error('Delete error:', error);

      toast.error('Failed to delete product');

    }

  };



  const handleExport = () => {

    if (products.length === 0) {

      toast.error('No products to export');

      return;

    }

    productService.exportProducts(products);

    toast.success('Products exported successfully');

  };



  const [stats, setStats] = useState({

    totalRevenue: 0,

    totalSales: 0,

    averageOrderValue: 0,

    conversionRate: 4.2,

    lowStockCount: 0,

    outOfStockCount: 0,

    activeProducts: 0,

    performanceScore: 0

  });



  const [analytics, setAnalytics] = useState({

    dailyViews: [150, 230, 180, 270, 200, 280, 320],

    salesTrend: [5, 8, 3, 10, 7, 12, 9],

    revenueByCategory: {}

  });



  const calculateEnhancedStats = (productsList) => {

    // Derive revenue: price * salesCount (since revenue is not a stored field)

    const totalRevenue = productsList.reduce((sum, product) => {

      const price = product.priceUSD || product.price || 0;

      return sum + (price * (product.salesCount || 0));

    }, 0);



    const totalSales = productsList.reduce((sum, product) => sum + (product.salesCount || 0), 0);

    const averageOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;

    const lowStockCount = productsList.filter(p => p.stock > 0 && p.stock <= 5).length;

    const outOfStockCount = productsList.filter(p => (p.stock || 0) === 0).length;

    const activeProducts = productsList.filter(p => p.status === 'active').length;



    // Performance score based on conversion (sales / views)

    const totalViews = productsList.reduce((sum, p) => sum + (p.views || 0), 0);

    const performanceScore = totalViews > 0

      ? Math.min(100, Math.round((totalSales / totalViews) * 100))

      : 0;



    setStats({

      totalRevenue,

      totalSales,

      averageOrderValue,

      conversionRate: totalViews > 0 ? (totalSales / totalViews) * 100 : 0,

      lowStockCount,

      outOfStockCount,

      activeProducts,

      performanceScore

    });

  };



  const filteredAndSortedProducts = useMemo(() => {

    let filtered = products.filter(product => {

      const matchesSearch = searchQuery === '' ||

        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||

        product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||

        product.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));



      const matchesStatus = statusFilter === 'all' ||

        (statusFilter === 'active' && product.status === 'active') ||

        (statusFilter === 'inactive' && product.status !== 'active');



      const matchesType = typeFilter === 'all' || product.type === typeFilter;



      return matchesSearch && matchesStatus && matchesType;

    });



    switch (sortBy) {

      case 'price-high':

        filtered.sort((a, b) => b.price - a.price);

        break;

      case 'price-low':

        filtered.sort((a, b) => a.price - b.price);

        break;

      case 'sales-high':

        filtered.sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0));

        break;

      case 'rating-high':

        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));

        break;

      case 'newest':

        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        break;

      default:

        break;

    }



    return filtered;

  }, [products, searchQuery, statusFilter, typeFilter, sortBy]);



  const handleProductSelect = (productId) => {

    setSelectedProducts(prev =>

      prev.includes(productId)

        ? prev.filter(id => id !== productId)

        : [...prev, productId]

    );

  };



  const getPerformanceColor = (score) => {

    if (score >= 90) return 'text-green-500';

    if (score >= 80) return 'text-yellow-500';

    return 'text-red-500';

  };



  const getStockStatus = (stock) => {

    if (stock === 0) return { text: 'Out of Stock', color: 'bg-red-500/20 text-red-600' };

    if (stock <= 5) return { text: 'Low Stock', color: 'bg-yellow-500/20 text-yellow-600' };

    return { text: 'In Stock', color: 'bg-green-500/20 text-green-600' };

  };



  const formatPrice = (price) => {

    return new Intl.NumberFormat('en-US', {

      style: 'currency',

      currency: 'USD',

      minimumFractionDigits: 0,

      maximumFractionDigits: 2

    }).format(price);

  };



  if (loading) {

    return (

      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">

        <div className="text-center">

          <div className="relative">

            <div className="w-20 h-20 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>

            <Sparkles className="absolute inset-0 m-auto h-10 w-10 text-blue-400 animate-pulse" />

          </div>

          <p className="mt-4 text-gray-300 text-lg font-medium">Loading your digital empire...</p>

        </div>

      </div>

    );

  }



  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-4 md:p-6">

      {/* Animated Background Elements */}

      <div className="fixed inset-0 overflow-hidden pointer-events-none">

        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>

        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>

      </div>



      <div className="relative">

        {/* Header - REMOVED QUICK ACTION BUTTON */}

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">

          <div>

            <div className="flex items-center gap-3 mb-2">

              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">

                <Package className="h-6 w-6 text-white" />

              </div>

              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">

                Product Universe

              </h1>

              <span className="px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-full text-sm text-blue-400">

                {productLimits.current}/{productLimits.max}

              </span>

            </div>

            <p className="text-gray-400">Manage your digital products and services</p>

          </div>



          <Link

            to="/dashboard/products/add"

            className="px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/20 flex items-center gap-2"

          >

            <Plus className="h-5 w-5" />

            Create Product

          </Link>

        </div>



        {/* Stats Dashboard */}

        {showAnalytics && (

          <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">

            {[

              {

                title: 'Total Revenue',

                value: formatPrice(stats.totalRevenue),

                change: '+12.5%',

                icon: DollarSign,

                color: 'from-green-500 to-emerald-500',

                trend: 'up'

              },

              {

                title: 'Active Products',

                value: stats.activeProducts,

                change: '+2',

                icon: Package,

                color: 'from-blue-500 to-cyan-500',

                trend: 'up'

              },

              {

                title: 'Performance Score',

                value: `${stats.performanceScore}%`,

                change: '+4.2%',

                icon: Target,

                color: 'from-purple-500 to-pink-500',

                trend: 'up'

              },

              {

                title: 'Avg Order Value',

                value: formatPrice(stats.averageOrderValue),

                change: '+8.3%',

                icon: TrendingUp,

                color: 'from-orange-500 to-red-500',

                trend: 'up'

              }

            ].map((stat, index) => (

              <div

                key={index}

                className="bg-gray-800/40 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-4 md:p-6 hover:border-gray-600/50 transition-all duration-300 group"

              >

                <div className="flex justify-between items-start">

                  <div>

                    <p className="text-gray-400 text-sm mb-2">{stat.title}</p>

                    <p className="text-xl md:text-2xl font-bold text-white mb-2">{stat.value}</p>

                    <div className={`flex items-center gap-1 text-sm ${stat.trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>

                      {stat.trend === 'up' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}

                      <span>{stat.change}</span>

                    </div>

                  </div>

                  <div className={`p-2 md:p-3 rounded-xl bg-gradient-to-br ${stat.color}`}>

                    <stat.icon className="h-5 w-5 md:h-6 md:w-6 text-white" />

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}



        {/* Control Bar - FIXED MOBILE OVERFLOW */}

        <div className="mb-8 bg-gray-800/40 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-4">

          <div className="space-y-4">

            {/* Search Bar - Full width */}

            <div className="relative">

              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />

              <input

                type="text"

                placeholder="Search products, tags, categories..."

                className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"

                value={searchQuery}

                onChange={(e) => setSearchQuery(e.target.value)}

              />

            </div>



            {/* Filters Grid - Responsive without overflow */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              <div>

                <select

                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white focus:outline-none focus:border-blue-500/50"

                  value={statusFilter}

                  onChange={(e) => setStatusFilter(e.target.value)}

                >

                  <option value="all">All Status</option>

                  <option value="active">🟢 Active</option>

                  <option value="inactive">🔴 Inactive</option>

                </select>

              </div>



              <div>

                <select

                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white focus:outline-none focus:border-blue-500/50"

                  value={typeFilter}

                  onChange={(e) => setTypeFilter(e.target.value)}

                >

                  <option value="all">All Types</option>

                  <option value="digital">💾 Digital</option>

                  <option value="service">🛠️ Service</option>

                </select>

              </div>



              <div>

                <select

                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl text-white focus:outline-none focus:border-blue-500/50"

                  value={sortBy}

                  onChange={(e) => setSortBy(e.target.value)}

                >

                  <option value="newest">Newest First</option>

                  <option value="price-high">Price: High to Low</option>

                  <option value="price-low">Price: Low to High</option>

                  <option value="sales-high">Top Selling</option>

                  <option value="rating-high">Highest Rated</option>

                </select>

              </div>

            </div>



            {/* View Controls */}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-700/30">

              <div className="flex items-center gap-4">

                <div className="flex bg-gray-900/50 rounded-xl p-1">

                  <button

                    onClick={() => setViewMode('grid')}

                    className={`px-4 py-2 rounded-lg ${viewMode === 'grid' ? 'bg-gray-800 text-white' : 'text-gray-400'}`}

                  >

                    <Grid className="h-5 w-5" />

                  </button>

                  <button

                    onClick={() => setViewMode('list')}

                    className={`px-4 py-2 rounded-lg ${viewMode === 'list' ? 'bg-gray-800 text-white' : 'text-gray-400'}`}

                  >

                    <List className="h-5 w-5" />

                  </button>

                </div>



                <button

                  onClick={() => setShowAnalytics(!showAnalytics)}

                  className="p-3 bg-gray-900/50 border border-gray-700/50 rounded-xl hover:border-blue-500/50 transition-colors"

                >

                  <BarChart3 className="h-5 w-5 text-gray-400" />

                </button>

              </div>



              <div className="text-sm text-gray-400">

                Showing {filteredAndSortedProducts.length} of {products.length} products

              </div>

            </div>

          </div>

        </div>



        {/* Products Grid */}

        {viewMode === 'grid' ? (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

            {filteredAndSortedProducts.map((product) => (

              <div

                key={product._id}

                className="group bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-xl border border-gray-700/30 rounded-2xl overflow-hidden hover:border-blue-500/50 hover:scale-[1.02] transition-all duration-500"

              >

                <div className="p-4 md:p-6 border-b border-gray-700/30">

                  <div className="flex justify-between items-start mb-4">

                    <div className="flex-1">

                      <div className="flex items-center gap-2 mb-3">

                        <input

                          type="checkbox"

                          checked={selectedProducts.includes(product._id)}

                          onChange={() => handleProductSelect(product._id)}

                          className="rounded border-gray-600 bg-gray-900/50 checked:bg-blue-500"

                        />

                        {product.featured && (

                          <span className="px-2 py-1 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 rounded-lg text-xs text-yellow-400">

                            ⭐ Featured

                          </span>

                        )}

                        {product.trending && (

                          <span className="px-2 py-1 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-lg text-xs text-green-400">

                            🔥 Trending

                          </span>

                        )}

                      </div>

                      <h3 className="text-lg md:text-xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">

                        {product.name}

                      </h3>

                      <div
                        className="text-gray-400 text-sm line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: product.description }}
                      />

                    </div>

                  </div>



                  <div className="flex flex-wrap gap-2">

                    {product.tags.slice(0, 3).map((tag, idx) => (

                      <span key={idx} className="px-2 py-1 bg-gray-900/50 border border-gray-700/50 rounded-full text-xs text-gray-300">

                        #{tag}

                      </span>

                    ))}

                  </div>

                </div>



                <div className="p-4 md:p-6">

                  <div className="grid grid-cols-2 gap-3 md:gap-4 mb-4 md:mb-6">

                    <div className="text-center p-3 md:p-4 bg-gray-900/30 rounded-xl">

                      <div className="text-lg md:text-2xl font-bold text-white mb-1">{formatPrice(product.price)}</div>

                      <div className="text-xs text-gray-400">Price</div>

                    </div>

                    <div className="text-center p-3 md:p-4 bg-gray-900/30 rounded-xl">

                      <div className="text-lg md:text-2xl font-bold text-white mb-1">{product.salesCount || 0}</div>

                      <div className="text-xs text-gray-400">Sales</div>

                    </div>

                    <div className="text-center p-3 md:p-4 bg-gray-900/30 rounded-xl">

                      <div className="text-lg md:text-2xl font-bold text-white mb-1">{product.stock || 0}</div>

                      <div className="text-xs text-gray-400">Stock</div>

                    </div>

                    <div className="text-center p-3 md:p-4 bg-gray-900/30 rounded-xl">

                      <div className="text-lg md:text-2xl font-bold text-white mb-1">{(product.rating || 0).toFixed(1)}</div>

                      <div className="text-xs text-gray-400">Rating</div>

                    </div>

                  </div>



                  <div className="mb-4 md:mb-6">

                    <div className="flex justify-between text-sm text-gray-400 mb-2">

                      <span>Performance</span>

                      <span className={getPerformanceColor(product.views > 0 ? (product.salesCount / product.views) * 100 : 0)}>

                        {product.views > 0 ? Math.round((product.salesCount / product.views) * 100) : 0}%

                      </span>

                    </div>

                    <div className="h-2 bg-gray-800 rounded-full overflow-hidden">

                      <div

                        className={`h-full ${getPerformanceColor(product.views > 0 ? (product.salesCount / product.views) * 100 : 0).replace('text-', 'bg-')} rounded-full`}

                        style={{ width: `${product.views > 0 ? Math.min(100, (product.salesCount / product.views) * 100) : 0}%` }}

                      ></div>

                    </div>

                  </div>



                  <div className="grid grid-cols-2 gap-3">

                    <div className="grid grid-cols-2 gap-3">

                      <button

                        onClick={() => handleEdit(product)}

                        className="px-3 py-2 md:px-4 md:py-3 bg-gradient-to-r from-blue-600/20 to-blue-700/20 border border-blue-500/30 text-blue-400 rounded-xl hover:from-blue-600/30 hover:to-blue-700/30 transition-all duration-300 flex items-center justify-center gap-2"

                      >

                        <Edit2 className="h-4 w-4" />

                        Edit

                      </button>

                      <button

                        onClick={() => handleDelete(product._id)}

                        className="px-3 py-2 md:px-4 md:py-3 bg-gradient-to-r from-red-600/20 to-red-700/20 border border-red-500/30 text-red-400 rounded-xl hover:from-red-600/30 hover:to-red-700/30 transition-all duration-300 flex items-center justify-center gap-2"

                      >

                        <Trash2 className="h-4 w-4" />

                        Delete

                      </button>

                    </div>

                  </div>

                </div>

              </div>

            ))}

          </div>

        ) : (

          /* List View */

          <div className="mb-8 bg-gray-800/40 backdrop-blur-xl border border-gray-700/50 rounded-2xl overflow-hidden">

            <div className="overflow-x-auto">

              <table className="min-w-full">

                <thead>

                  <tr className="border-b border-gray-700/50">

                    <th className="px-4 py-4 text-left">

                      <input

                        type="checkbox"

                        className="rounded border-gray-600 bg-gray-900/50 checked:bg-blue-500"

                      />

                    </th>

                    <th className="px-4 py-4 text-left text-sm font-medium text-gray-400">Product</th>

                    <th className="px-4 py-4 text-left text-sm font-medium text-gray-400">Price</th>

                    <th className="px-4 py-4 text-left text-sm font-medium text-gray-400">Stock</th>

                    <th className="px-4 py-4 text-left text-sm font-medium text-gray-400">Sales</th>

                    <th className="px-4 py-4 text-left text-sm font-medium text-gray-400">Actions</th>

                  </tr>

                </thead>

                <tbody>

                  {filteredAndSortedProducts.map((product) => (

                    <tr key={product._id} className="border-b border-gray-700/30 hover:bg-gray-800/20 transition-colors">

                      <td className="px-4 py-4">

                        <input

                          type="checkbox"

                          checked={selectedProducts.includes(product._id)}

                          onChange={() => handleProductSelect(product._id)}

                          className="rounded border-gray-600 bg-gray-900/50 checked:bg-blue-500"

                        />

                      </td>

                      <td className="px-4 py-4">

                        <div className="flex items-center gap-3">

                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl flex items-center justify-center">

                            <Package className="h-5 w-5 text-blue-400" />

                          </div>

                          <div>

                            <div className="font-medium text-white">{product.name}</div>

                            <div className="text-sm text-gray-400">{product.category}</div>

                          </div>

                        </div>

                      </td>

                      <td className="px-4 py-4">

                        <div className="text-white font-medium">{formatPrice(product.price)}</div>

                      </td>

                      <td className="px-4 py-4">

                        <span className={`px-3 py-1 rounded-full text-sm ${getStockStatus(product.stock).color}`}>

                          {product.stock}

                        </span>

                      </td>

                      <td className="px-4 py-4">

                        <div className="text-white font-medium">{product.salesCount || 0}</div>

                      </td>

                      <td className="px-4 py-4">

                        <div className="flex items-center gap-2">

                          <button

                            onClick={() => handleEdit(product)}

                            className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"

                          >

                            <Edit2 className="h-4 w-4 text-gray-400" />

                          </button>

                          <button

                            onClick={() => handleDelete(product._id)}

                            className="p-2 hover:bg-gray-700/50 rounded-lg transition-colors"

                          >

                            <Trash2 className="h-4 w-4 text-gray-400" />

                          </button>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

        )}



        {/* Product Limit Progress */}

        <div className="mb-8 bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-4 md:p-6">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

            <div>

              <h3 className="text-lg md:text-xl font-bold text-white mb-2">Product Limit Progress</h3>

              <p className="text-gray-400">

                You've used {productLimits.current} of {productLimits.max} available products

              </p>

            </div>

            <div className="text-right">

              <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">

                {productLimits.max - productLimits.current}

              </div>

              <div className="text-gray-400">products remaining</div>

            </div>

          </div>



          <div className="space-y-3 md:space-y-4">

            <div className="h-3 md:h-4 bg-gray-800 rounded-full overflow-hidden">

              <div

                className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full"

                style={{ width: `${(productLimits.current / productLimits.max) * 100}%` }}

              ></div>

            </div>



            <div className="flex justify-between text-sm text-gray-400">

              <span>0%</span>

              <span>25%</span>

              <span>50%</span>

              <span>75%</span>

              <span>100%</span>

            </div>

          </div>

        </div>



        {/* Footer Actions */}

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">

          <div className="text-gray-400 text-sm">

            {searchQuery ? `Found ${filteredAndSortedProducts.length} products for "${searchQuery}"` :

              `Showing ${filteredAndSortedProducts.length} products`}

          </div>



          <div className="flex flex-wrap gap-3">

            <button

              onClick={handleExport}

              className="px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 text-white rounded-xl hover:border-blue-500/50 transition-all duration-300 flex items-center gap-2"

            >

              <ExternalLink className="h-4 w-4" />

              Export All

            </button>

          </div>

        </div>



        {/* Edit Product Modal */}

        {isEditing && (

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">

            <div className="w-full max-w-4xl max-h-[90vh] overflow-hidden">

              <DashboardAddProduct

                store={{ _id: storeId }}

                productToEdit={editProduct}

                onClose={() => {

                  setIsEditing(false);

                  setEditProduct(null);

                }}

                onProductAdded={handleUpdate}

              />

            </div>

          </div>

        )}

      </div>

    </div>

  );

};



export default ProductManager;