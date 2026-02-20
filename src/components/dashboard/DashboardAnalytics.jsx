// components/dashboard/DashboardAnalytics.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  TrendingUp, TrendingDown, Users, DollarSign,
  ShoppingCart, Package, BarChart3, Calendar,
  Download, Filter, RefreshCw, ChevronDown,
  Sparkles, Target, Clock, Award,
  PieChart, LineChart, BarChart as BarChartIcon
} from 'lucide-react';

// Chart.js components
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
import { Line, Bar, Doughnut } from 'react-chartjs-2';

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

const DashboardAnalytics = ({ store }) => {
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');
  const [analyticsData, setAnalyticsData] = useState({
    revenueINR: 0,
    revenueUSD: 0,
    orders: 0,
    customers: 0,
    avgOrderValue: 0,
    conversionRate: 0,
    dailyAverage: 0,
    revenueTrend: [],
    ordersTrend: [],
    topProducts: [],
    trafficSources: [],
    customerGrowth: []
  });

  const [chartType, setChartType] = useState('line');
  const [exporting, setExporting] = useState(false);
  const [hasRealData, setHasRealData] = useState(false);
  const chartRef = useRef();

  useEffect(() => {
    if (store?._id) {
      fetchAnalytics();
    }
  }, [store, timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [analyticsResponse, revenueResponse] = await Promise.all([
        api.get(`/api/dashboard/analytics`, {
          params: { storeId: store._id }
        }).catch(() => ({ data: { success: false, data: null } })),
        api.get(`/api/dashboard/revenue-trend`, {
          params: { storeId: store._id, range: timeRange }
        }).catch(() => ({ data: { success: false, data: [] } }))
      ]);

      let revenueTrendData = [];
      let analyticsDataFromApi = {};
      let hasRealRevenueData = false;
      let hasRealAnalyticsData = false;

      // Check if revenue response has real data
      if (revenueResponse.data && revenueResponse.data.success && revenueResponse.data.data && revenueResponse.data.data.length > 0) {
        revenueTrendData = revenueResponse.data.data;
        // Check if any revenue value is greater than 0
        hasRealRevenueData = revenueTrendData.some(item => (item.revenue || 0) > 0);
      }

      // Check if analytics response has real data
      if (analyticsResponse.data && analyticsResponse.data.success && analyticsResponse.data.data) {
        analyticsDataFromApi = analyticsResponse.data.data;
        // Check if any analytics data is valid
        hasRealAnalyticsData = Object.values(analyticsDataFromApi).some(value => {
          if (Array.isArray(value)) return value.length > 0 && value.some(item => (item.sales || 0) > 0 || (item.revenue || 0) > 0);
          if (typeof value === 'object' && value !== null) {
            return Object.values(value).some(val => val > 0);
          }
          return value > 0;
        });
      }

      // If no real revenue data, set empty arrays instead of zeros
      if (!hasRealRevenueData) {
        revenueTrendData = [];
      }

      // Calculate totals from actual data only
      const totalRevenue = hasRealRevenueData ?
        revenueTrendData.reduce((sum, day) => sum + (day.revenue || 0), 0) : 0;
      const totalOrders = hasRealRevenueData ?
        revenueTrendData.reduce((sum, day) => sum + (day.orders || 0), 0) : 0;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      const dailyAverage = revenueTrendData.length > 0 ? totalRevenue / revenueTrendData.length : 0;

      setAnalyticsData({
        revenueINR: store.analytics?.revenueINR || 0,
        revenueUSD: store.analytics?.revenueUSD || 0,
        orders: totalOrders,
        customers: hasRealAnalyticsData ? (analyticsDataFromApi.customerAnalysis?.totalCustomers || 0) : 0,
        avgOrderValue,
        conversionRate: hasRealAnalyticsData ? (analyticsDataFromApi.customerAnalysis?.repeatRate || 0) : 0,
        dailyAverage,
        revenueTrend: revenueTrendData,
        ordersTrend: hasRealRevenueData ? revenueTrendData.map(day => ({
          ...day,
          value: day.orders || 0
        })) : [],
        topProducts: hasRealAnalyticsData ? (analyticsDataFromApi.topProducts || []) : [],
        trafficSources: [],
        customerGrowth: []
      });

      setHasRealData(hasRealRevenueData || hasRealAnalyticsData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics data');

      // Set empty arrays instead of zeros
      setAnalyticsData({
        revenue: 0,
        orders: 0,
        customers: 0,
        avgOrderValue: 0,
        conversionRate: 0,
        dailyAverage: 0,
        revenueTrend: [],
        ordersTrend: [],
        topProducts: [],
        trafficSources: [],
        customerGrowth: []
      });
      setHasRealData(false);
    } finally {
      setLoading(false);
    }
  };

  // Function to check if data array is empty or all zeros
  const hasChartData = (dataArray) => {
    if (!dataArray || dataArray.length === 0) return false;
    return dataArray.some(item => (item.revenue || 0) > 0 || (item.orders || 0) > 0 || (item.value || 0) > 0);
  };

  // Function to check if top products are empty or all zeros
  const hasRealProducts = () => {
    if (!analyticsData.topProducts || analyticsData.topProducts.length === 0) return false;
    return analyticsData.topProducts.some(product => (product.sales || 0) > 0 || (product.revenue || 0) > 0);
  };

  // Generate labels based on time range
  const generateLabels = () => {
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    const labels = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }

    return labels;
  };

  const revenueChartData = {
    labels: hasChartData(analyticsData.revenueTrend)
      ? analyticsData.revenueTrend.map(item => item.label || item.date || '')
      : generateLabels(),
    datasets: [
      {
        label: 'Revenue',
        data: hasChartData(analyticsData.revenueTrend)
          ? analyticsData.revenueTrend.map(item => item.revenue || 0)
          : Array(generateLabels().length).fill(0),
        borderColor: '#8b5cf6',
        backgroundColor: hasChartData(analyticsData.revenueTrend)
          ? 'rgba(139, 92, 246, 0.1)'
          : 'transparent',
        fill: hasChartData(analyticsData.revenueTrend),
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: hasChartData(analyticsData.revenueTrend) ? 4 : 0,
        pointHoverRadius: hasChartData(analyticsData.revenueTrend) ? 6 : 0,
        borderWidth: hasChartData(analyticsData.revenueTrend) ? 2 : 0
      }
    ]
  };

  const ordersChartData = {
    labels: hasChartData(analyticsData.ordersTrend)
      ? analyticsData.ordersTrend.map(item => item.label || '')
      : generateLabels(),
    datasets: [
      {
        label: 'Orders',
        data: hasChartData(analyticsData.ordersTrend)
          ? analyticsData.ordersTrend.map(item => item.orders || item.value || 0)
          : Array(generateLabels().length).fill(0),
        backgroundColor: hasChartData(analyticsData.ordersTrend)
          ? 'rgba(6, 182, 212, 0.2)'
          : 'transparent',
        borderColor: '#06b6d4',
        borderWidth: hasChartData(analyticsData.ordersTrend) ? 2 : 0,
        borderRadius: 6,
        borderSkipped: false
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: hasChartData(analyticsData.revenueTrend) || hasChartData(analyticsData.ordersTrend),
        position: 'top',
        labels: {
          color: '#9ca3af',
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        enabled: hasChartData(analyticsData.revenueTrend) || hasChartData(analyticsData.ordersTrend),
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#f3f4f6',
        bodyColor: '#d1d5db',
        borderColor: '#374151',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (label.includes('Revenue')) {
                label += new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: 'INR'
                }).format(context.parsed.y);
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
        beginAtZero: true,
        suggestedMax: hasChartData(analyticsData.revenueTrend) || hasChartData(analyticsData.ordersTrend) ? undefined : 100,
        grid: {
          color: 'rgba(55, 65, 81, 0.3)'
        },
        ticks: {
          color: '#9ca3af',
          callback: function (value) {
            if (this.chart.config.type === 'line' &&
              this.chart.data.datasets[0].label === 'Revenue') {
              return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
            }
            return value;
          }
        }
      }
    },
    // Disable all interactions when there's no data
    interaction: {
      intersect: false,
      mode: 'index',
    },
    // Show empty state when no data
    animation: {
      duration: hasChartData(analyticsData.revenueTrend) || hasChartData(analyticsData.ordersTrend) ? 1000 : 0
    }
  };

  const handleExportChart = () => {
    setExporting(true);
    try {
      const chart = chartRef.current;
      if (chart && (hasChartData(analyticsData.revenueTrend) || hasChartData(analyticsData.ordersTrend))) {
        const link = document.createElement('a');
        link.download = `chart-${timeRange}-${new Date().toISOString().split('T')[0]}.png`;
        link.href = chart.toBase64Image();
        link.click();
        toast.success('Chart exported successfully');
      } else {
        toast.error('No data to export');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export chart');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const hasRealRevenueData = hasChartData(analyticsData.revenueTrend);
  const hasRealOrdersData = hasChartData(analyticsData.ordersTrend);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-gray-400">Real-time insights for {store.storeName}</p>
          {!hasRealData && (
            <div className="mt-2 text-sm text-yellow-400 bg-yellow-900/20 border border-yellow-800/30 px-3 py-1 rounded-lg inline-block">
              No analytics data available yet. Start making sales to see data.
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="appearance-none px-4 py-2 bg-gray-800/30 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 pr-10"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
            <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>

          <button
            onClick={fetchAnalytics}
            className="p-2 rounded-xl bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 flex items-center justify-center">
                <LineChart className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-bold">Revenue Trend</h3>
                <p className="text-sm text-gray-400">Daily revenue performance</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-gray-800/50 rounded-lg p-1">
                {['line', 'bar'].map(type => (
                  <button
                    key={type}
                    onClick={() => setChartType(type)}
                    disabled={!hasRealRevenueData}
                    className={`px-3 py-1 rounded-md text-sm capitalize ${chartType === type
                      ? 'bg-purple-600/20 text-purple-400'
                      : 'hover:bg-gray-700/50 disabled:hover:bg-transparent'
                      } ${!hasRealRevenueData ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <button
                onClick={handleExportChart}
                disabled={exporting || !hasRealRevenueData}
                className="p-2 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
                title={hasRealRevenueData ? "Export Chart" : "No data to export"}
              >
                {exporting ? (
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Download className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="h-64">
            {hasRealRevenueData ? (
              chartType === 'line' ? (
                <Line
                  ref={chartRef}
                  data={revenueChartData}
                  options={{
                    ...chartOptions,
                    plugins: {
                      ...chartOptions.plugins,
                      title: {
                        display: false
                      }
                    }
                  }}
                />
              ) : (
                <Bar
                  ref={chartRef}
                  data={revenueChartData}
                  options={{
                    ...chartOptions,
                    plugins: {
                      ...chartOptions.plugins,
                      title: {
                        display: false
                      }
                    }
                  }}
                />
              )
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <LineChart className="w-16 h-16 text-gray-600 mb-4" />
                <p className="text-gray-400 mb-2">No revenue data available</p>
                <p className="text-gray-500 text-sm">Start making sales to see revenue trends</p>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-800/20 rounded-lg">
              <div className="text-sm text-gray-400">Revenue (INR)</div>
              <div className="font-bold">
                {`₹${(analyticsData.revenueINR || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </div>
            </div>
            <div className="p-3 bg-gray-800/20 rounded-lg">
              <div className="text-sm text-gray-400">Revenue (USD)</div>
              <div className="font-bold">
                {`$${(analyticsData.revenueUSD || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Orders Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-500/30 flex items-center justify-center">
                <BarChartIcon className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-bold">Order Volume</h3>
                <p className="text-sm text-gray-400">Daily order count</p>
              </div>
            </div>
          </div>

          <div className="h-64">
            {hasRealOrdersData ? (
              <Bar
                data={ordersChartData}
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    title: {
                      display: false
                    }
                  }
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <ShoppingCart className="w-16 h-16 text-gray-600 mb-4" />
                <p className="text-gray-400 mb-2">No order data available</p>
                <p className="text-gray-500 text-sm">Start receiving orders to see order trends</p>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="p-3 bg-gray-800/20 rounded-lg">
              <div className="text-sm text-gray-400">Total Orders</div>
              <div className="font-bold">
                {hasRealOrdersData ? analyticsData.orders : <span className="text-gray-400">-</span>}
              </div>
            </div>
            <div className="p-3 bg-gray-800/20 rounded-lg">
              <div className="text-sm text-gray-400">Daily Average</div>
              <div className="font-bold">
                {hasRealOrdersData ? (
                  `${(analyticsData.ordersTrend.length > 0 ? analyticsData.orders / analyticsData.ordersTrend.length : 0).toFixed(1)}/day`
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Rest of your component remains the same... */}
      {/* Bottom Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Top Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 md:col-span-2"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-600/20 to-orange-600/20 border border-yellow-500/30 flex items-center justify-center">
                <Package className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h3 className="font-bold">Top Performing Products</h3>
                <p className="text-sm text-gray-400">By revenue and sales volume</p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800/50">
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Product</th>
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Sales</th>
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Revenue</th>
                  <th className="pb-3 text-left text-sm font-medium text-gray-400">Trend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/30">
                {hasRealProducts() ? (
                  analyticsData.topProducts.map((product, index) => (
                    <tr key={index} className="hover:bg-gray-800/10">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-gray-800/50 flex items-center justify-center">
                            <Package className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-medium">{product.name}</span>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="text-sm font-bold">{product.sales || 0}</div>
                      </td>
                      <td className="py-3">
                        <div className="text-sm font-bold text-green-400">
                          {product.currency === 'INR' ? '₹' : '$'}
                          {(product.revenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-1">
                          {(product.growth || 0) > 0 ? (
                            <>
                              <TrendingUp className="w-4 h-4 text-green-400" />
                              <span className="text-sm text-green-400">+{(product.growth || 0).toFixed(1)}%</span>
                            </>
                          ) : (
                            <span className="text-sm text-gray-400">No growth data</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-12 text-center">
                      <Package className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-400 mb-2">No product sales data available</p>
                      <p className="text-gray-500 text-sm">Start selling products to see performance data</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardAnalytics;