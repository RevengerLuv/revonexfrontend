// components/dashboard/OrderAnalytics.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { getImageUrl } from '../../utils/imageHelpers';
import { toast } from 'react-hot-toast';
import {
  BarChart3, LineChart, PieChart, Download,
  Filter, Calendar, Users, TrendingUp,
  TrendingDown, DollarSign, ShoppingCart,
  Clock, MapPin, CreditCard, Package,
  RefreshCw, ChevronDown, Eye, BarChart as BarChartIcon,
  Target, Award, Zap, Star, AlertCircle,
  Grid, List, Maximize2, Minimize2, Share2, Activity
} from 'lucide-react';
import html2canvas from 'html2canvas';

// Chart.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut, Scatter } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const OrderAnalytics = ({ store }) => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');
  const [viewMode, setViewMode] = useState('grid');
  const [fullscreen, setFullscreen] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('revenue');
  const [analyticsData, setAnalyticsData] = useState({
    summary: {},
    timeline: [],
    geodata: [],
    products: [],
    customers: [],
    predictions: []
  });

  const chartRefs = {
    revenue: useRef(),
    orders: useRef(),
    customers: useRef(),
    map: useRef()
  };

  useEffect(() => {
    if (store?._id) {
      fetchOrderAnalytics();
    }
  }, [store, timeRange]);

  const fetchOrderAnalytics = async () => {
    try {
      setLoading(true);

      const response = await api.get('/api/dashboard/order-analytics', {
        params: {
          storeId: store._id,
          range: timeRange,
          includePredictions: true
        }
      });

      if (response.data.success) {
        setAnalyticsData(response.data.data);
      } else {
        setAnalyticsData({
          summary: {
            totalRevenue: 0,
            totalOrders: 0,
            avgOrderValue: 0,
            refundRate: 0,
            conversionRate: 0,
            peakHour: 'N/A',
            mostPopularDay: 'N/A'
          },
          timeline: [],
          geodata: [],
          products: [],
          customers: [],
          predictions: []
        });
      }
    } catch (error) {
      console.error('Error fetching order analytics:', error);
      toast.error('Failed to load analytics');
      setAnalyticsData({
        summary: {
          totalRevenue: 0,
          totalOrders: 0,
          avgOrderValue: 0,
          refundRate: 0,
          conversionRate: 0,
          peakHour: 'N/A',
          mostPopularDay: 'N/A'
        },
        timeline: [],
        geodata: [],
        products: [],
        customers: [],
        predictions: []
      });
    } finally {
      setLoading(false);
    }
  };

  const generateMockOrderAnalytics = () => {

  };

  const generateLabels = (days) => {
    const labels = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);

      if (days === 7) {
        labels.push(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()]);
      } else if (days <= 30) {
        labels.push(date.getDate());
      } else {
        if (i % 3 === 0) {
          labels.push(`${date.getMonth() + 1}/${date.getDate()}`);
        }
      }
    }

    return labels;
  };

  const revenueChartData = {
    labels: (analyticsData.timeline || []).map(item => item.date),
    datasets: [
      {
        label: 'Actual Revenue',
        data: (analyticsData.timeline || []).map(item => item.revenue),
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4
      },
      ...(compareMode ? [{
        label: 'Previous Period',
        data: (analyticsData.timeline || []).map(() => 0),
        borderColor: '#94a3b8',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4
      }] : []),
      ...(analyticsData.predictions?.length > 0 ? [{
        label: 'Predicted',
        data: (analyticsData.predictions || []).map(item => item.predictedRevenue),
        borderColor: '#f59e0b',
        backgroundColor: 'transparent',
        borderDash: [3, 3],
        tension: 0.4,
        pointStyle: 'rectRot'
      }] : [])
    ]
  };

  const ordersChartData = {
    labels: (analyticsData.timeline || []).map(item => item.date),
    datasets: [
      {
        label: 'Orders',
        data: (analyticsData.timeline || []).map(item => item.orders),
        backgroundColor: 'rgba(6, 182, 212, 0.2)',
        borderColor: '#06b6d4',
        borderWidth: 2
      }
    ]
  };

  const geoChartData = {
    labels: (analyticsData.geodata || []).map(item => item.country),
    datasets: [
      {
        label: 'Orders by Country',
        data: (analyticsData.geodata || []).map(item => item.orders),
        backgroundColor: [
          'rgba(139, 92, 246, 0.6)',
          'rgba(6, 182, 212, 0.6)',
          'rgba(16, 185, 129, 0.6)',
          'rgba(245, 158, 11, 0.6)',
          'rgba(239, 68, 68, 0.6)'
        ],
        borderWidth: 1
      }
    ]
  };

  const customerChartData = {
    labels: (analyticsData.timeline || []).map(item => item.date),
    datasets: [
      {
        label: 'New Customers',
        data: (analyticsData.timeline || []).map(item => item.customers),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#9ca3af'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#f3f4f6',
        bodyColor: '#d1d5db',
        borderColor: '#374151',
        borderWidth: 1,
        padding: 12,
        usePointStyle: true,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (context.dataset.label.includes('Revenue')) {
                label += context.parsed.y.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              } else {
                label += context.parsed.y;
              }
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(55, 65, 81, 0.3)'
        },
        ticks: {
          color: '#9ca3af'
        }
      },
      y: {
        grid: {
          color: 'rgba(55, 65, 81, 0.3)'
        },
        ticks: {
          color: '#9ca3af',
          callback: function (value) {
            const datasets = this.chart?.config?.data?.datasets;
            if (datasets && datasets[0] && datasets[0].label && datasets[0].label.includes('Revenue')) {
              return value.toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 });
            }
            return value;
          }
        }
      }
    }
  };

  const exportChart = (chartName) => {
    const chart = chartRefs[chartName]?.current;
    if (chart) {
      const link = document.createElement('a');
      link.download = `${chartName}-${timeRange}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = chart.toBase64Image();
      link.click();
      toast.success(`${chartName} chart exported`);
    }
  };

  const exportDashboard = async () => {
    try {
      toast.loading('Exporting dashboard...');
      const element = document.getElementById('order-analytics-dashboard');
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#111827'
      });

      const link = document.createElement('a');
      link.download = `order-analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      toast.dismiss();
      toast.success('Dashboard exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export dashboard');
    }
  };

  const shareDashboard = () => {
    const shareData = {
      title: `${store.storeName} Order Analytics`,
      text: `Check out the order analytics for ${store.storeName}`,
      url: window.location.href
    };

    if (navigator.share && navigator.canShare(shareData)) {
      navigator.share(shareData);
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Dashboard link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading order analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="order-analytics-dashboard" className={`space-y-6 ${fullscreen ? 'fixed inset-0 z-50 bg-gray-900 p-6 overflow-auto' : ''}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Order Analytics</h1>
          <p className="text-gray-400">Deep insights into order performance and trends</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-gray-800/50 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1 rounded-md text-sm ${viewMode === 'grid'
                ? 'bg-purple-600/20 text-purple-400'
                : 'hover:bg-gray-700/50'
                }`}
            >
              <Grid className="w-4 h-4 inline mr-1" />
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md text-sm ${viewMode === 'list'
                ? 'bg-purple-600/20 text-purple-400'
                : 'hover:bg-gray-700/50'
                }`}
            >
              <List className="w-4 h-4 inline mr-1" />
              List
            </button>
          </div>

          <div className="relative">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="appearance-none px-4 py-2 bg-gray-800/30 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 pr-10"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCompareMode(!compareMode)}
              className={`px-3 py-2 rounded-xl border text-sm ${compareMode
                ? 'bg-blue-500/20 border-blue-500/30 text-blue-400'
                : 'bg-gray-800/30 border-gray-700/50 hover:bg-gray-800/50'
                }`}
            >
              Compare
            </button>

            <button
              onClick={exportDashboard}
              className="px-3 py-2 rounded-xl bg-gray-800/30 border border-gray-700/50 hover:bg-gray-800/50"
              title="Export Dashboard"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={shareDashboard}
              className="px-3 py-2 rounded-xl bg-gray-800/30 border border-gray-700/50 hover:bg-gray-800/50"
              title="Share"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setFullscreen(!fullscreen)}
              className="px-3 py-2 rounded-xl bg-gray-800/30 border border-gray-700/50 hover:bg-gray-800/50"
              title={fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {fullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Total Revenue</div>
              <div className="text-2xl font-bold">
                {(analyticsData?.summary?.totalRevenueUSD > 0 || analyticsData?.summary?.totalRevenueINR > 0) ? (
                  <div className="flex flex-col">
                    {analyticsData?.summary?.totalRevenueINR > 0 && (
                      <span className="text-xl">₹{analyticsData.summary.totalRevenueINR.toLocaleString()}</span>
                    )}
                    {analyticsData?.summary?.totalRevenueUSD > 0 && (
                      <span className="text-xl">${analyticsData.summary.totalRevenueUSD.toLocaleString()}</span>
                    )}
                  </div>
                ) : (
                  '₹0'
                )}
              </div>
            </div>
            <DollarSign className="w-8 h-8 text-green-400" />
          </div>
          <div className={`mt-2 text-xs flex items-center gap-1 ${analyticsData?.summary?.revenueChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {analyticsData?.summary?.revenueChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {analyticsData?.summary?.revenueChange?.toFixed(1) || '0'}% from last period
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Total Orders</div>
              <div className="text-2xl font-bold">{analyticsData?.summary?.totalOrders || 0}</div>
            </div>
            <ShoppingCart className="w-8 h-8 text-blue-400" />
          </div>
          <div className={`mt-2 text-xs flex items-center gap-1 ${analyticsData?.summary?.ordersChange >= 0 ? 'text-blue-400' : 'text-red-400'}`}>
            {analyticsData?.summary?.ordersChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {analyticsData?.summary?.ordersChange?.toFixed(1) || '0'}% from last period
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Avg. Order Value</div>
              <div className="flex flex-col">
                {analyticsData?.summary?.avgOrderValueINR > 0 && (
                  <span className="text-xl">₹{analyticsData.summary.avgOrderValueINR.toFixed(2)}</span>
                )}
                {analyticsData?.summary?.avgOrderValueUSD > 0 && (
                  <span className="text-xl">${analyticsData.summary.avgOrderValueUSD.toFixed(2)}</span>
                )}
                {!(analyticsData?.summary?.avgOrderValueINR > 0) && !(analyticsData?.summary?.avgOrderValueUSD > 0) && (
                  <span className="text-xl">₹0.00</span>
                )}
              </div>
            </div>
            <Target className="w-8 h-8 text-purple-400" />
          </div>
          <div className="mt-2 text-xs text-purple-400 flex items-center gap-1">
            {/* Avg Order Value trend calculation could be added if needed */}
            <Activity className="w-3 h-3" />
            Performance metric
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-400">Refund Rate</div>
              <div className="text-2xl font-bold">{analyticsData?.summary?.refundRate || 0}%</div>
            </div>
            <AlertCircle className="w-8 h-8 text-yellow-400" />
          </div>
          <div className="mt-2 text-xs text-yellow-400 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Based on completed orders
          </div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend with Predictions */}
        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 flex items-center justify-center">
                <LineChart className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-bold">Revenue Trend & Predictions</h3>
                <p className="text-sm text-gray-400">
                  {compareMode ? 'Comparing with previous period' : 'Current performance'}
                </p>
              </div>
            </div>
            <button
              onClick={() => exportChart('revenue')}
              className="p-2 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          <div className="h-64">
            <Line
              ref={chartRefs.revenue}
              data={revenueChartData}
              options={chartOptions}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-purple-500"></div>
              <span className="text-sm">Actual Revenue</span>
            </div>
            {compareMode && (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-gray-400 border-dashed"></div>
                <span className="text-sm">Previous Period</span>
              </div>
            )}
            {analyticsData.predictions?.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-yellow-500 border-dashed"></div>
                <span className="text-sm">Predictions</span>
              </div>
            )}
          </div>
        </div>

        {/* Order Volume by Geography */}
        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-500/30 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-bold">Geographic Distribution</h3>
                <p className="text-sm text-gray-400">Orders by country/region</p>
              </div>
            </div>
            <button
              onClick={() => exportChart('map')}
              className="p-2 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>

          <div className="h-64">
            <Bar
              ref={chartRefs.map}
              data={geoChartData}
              options={{
                ...chartOptions,
                indexAxis: 'y',
                plugins: {
                  ...chartOptions.plugins,
                  legend: {
                    display: false
                  }
                }
              }}
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            {(analyticsData.geodata || []).slice(0, 2).map((geo, index) => (
              <div key={index} className="p-3 bg-gray-800/20 rounded-lg">
                <div className="text-sm text-gray-400">{geo.country}</div>
                <div className="font-bold">{geo.orders} orders</div>
                <div className="text-sm text-green-400">${geo.revenue.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Top Products */}
        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 flex items-center justify-center">
                <Package className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h3 className="font-bold">Top Products</h3>
                <p className="text-sm text-gray-400">By order volume</p>
              </div>
            </div>
            <button
              onClick={() => setSelectedMetric(selectedMetric === 'revenue' ? 'orders' : 'revenue')}
              className="px-3 py-1 text-sm bg-gray-800/30 rounded-lg"
            >
              {selectedMetric === 'revenue' ? 'Revenue' : 'Orders'}
            </button>
          </div>

          <div className="space-y-4">
            {(analyticsData.products || []).map((product, index) => (
              <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-800/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gray-800/50 flex items-center justify-center">
                    <span className="text-xs font-bold">{index + 1}</span>
                  </div>
                  <div>
                    <div className="font-medium text-sm">{product.name}</div>
                    <div className="text-xs text-gray-400">{product.orders} orders</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">
                    {selectedMetric === 'revenue'
                      ? `$${product.revenue.toLocaleString()}`
                      : product.orders
                    }
                  </div>
                  <div className={`text-xs ${(product.growth || '').startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                    {product.growth || '0%'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Insights */}
        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-600/20 to-emerald-600/20 border border-green-500/30 flex items-center justify-center">
                <Users className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h3 className="font-bold">Top Customers</h3>
                <p className="text-sm text-gray-400">Most valuable buyers</p>
              </div>
            </div>
            <Eye className="w-5 h-5 text-gray-400" />
          </div>

          <div className="space-y-4">
            {(analyticsData?.customers || []).map((customer, index) => (
              <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-800/20 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-xs font-bold">{(customer?.name || 'U').charAt(0)}</span>
                  </div>
                  <div>
                    <div className="font-medium text-sm">{customer?.name || 'Unknown'}</div>
                    <div className="text-xs text-gray-400">{customer?.orders || 0} orders</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">${(customer?.total || 0).toLocaleString()}</div>
                  <div className="text-xs text-gray-400">{customer?.lastOrder || 'Never'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-600/20 to-rose-600/20 border border-pink-500/30 flex items-center justify-center">
                <Zap className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <h3 className="font-bold">Performance Metrics</h3>
                <p className="text-sm text-gray-400">Key indicators</p>
              </div>
            </div>
            <Star className="w-5 h-5 text-yellow-400" />
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gray-800/20 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Conversion Rate</div>
                <div className="text-green-400 text-sm font-bold">{analyticsData.summary.conversionRate}%</div>
              </div>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                  style={{ width: `${Math.min(analyticsData.summary.conversionRate, 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="p-4 bg-gray-800/20 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Peak Hours</div>
                <div className="text-blue-400 text-sm font-bold">{analyticsData.summary.peakHour}</div>
              </div>
              <div className="text-xs text-gray-400">Most orders placed during this time</div>
            </div>

            <div className="p-4 bg-gray-800/20 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-400">Best Day</div>
                <div className="text-purple-400 text-sm font-bold">{analyticsData.summary.mostPopularDay}</div>
              </div>
              <div className="text-xs text-gray-400">Highest average order value</div>
            </div>

            <div className="p-4 bg-gray-800/20 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">Customer Satisfaction</div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`}
                    />
                  ))}
                  <span className="text-sm ml-1">4.2</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Predictions & Forecast */}
      {analyticsData.predictions?.length > 0 && (
        <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/30 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="font-bold">7-Day Forecast</h3>
                <p className="text-sm text-gray-400">AI-powered predictions for next week</p>
              </div>
            </div>
            <div className="text-sm text-gray-400">
              Confidence: {Math.round(analyticsData.predictions.reduce((sum, p) => sum + p.confidence, 0) / analyticsData.predictions.length)}%
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800/50">
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Date</th>
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Predicted Revenue</th>
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Predicted Orders</th>
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Confidence</th>
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/30">
                {analyticsData.predictions.map((prediction, index) => (
                  <tr key={index}>
                    <td className="py-3 text-sm">{prediction.date}</td>
                    <td className="py-3">
                      <div className="text-sm font-bold">
                        ${prediction.predictedRevenue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="text-sm font-bold">{prediction.predictedOrders}</div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div
                            className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                            style={{ width: `${prediction.confidence}%` }}
                          ></div>
                        </div>
                        <span className="text-xs">{Math.round(prediction.confidence)}%</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-green-400" />
                        <span className="text-sm text-green-400">+{prediction.trend}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderAnalytics;