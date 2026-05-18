// components/dashboard/SalesAnalytics.jsx - Updated with Real Data

import React, { useState, useEffect } from 'react';

import { Line, Bar, Doughnut } from 'react-chartjs-2';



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

import api from '../../services/api';

import { toast } from 'react-hot-toast';

import {

  DollarSign, TrendingUp, TrendingDown, ShoppingCart,

  Calendar, Target, CreditCard, Package, Award,

  BarChart3, RefreshCw, Download, Filter, Zap,

  CheckCircle, Clock, AlertCircle, Sparkles

} from 'lucide-react';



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



const SalesAnalytics = ({ store }) => {

  const [timeRange, setTimeRange] = useState('7d');

  const [loading, setLoading] = useState(true);

  const [salesData, setSalesData] = useState({

    revenue: 0,

    revenueINR: 0,

    revenueUSD: 0,

    orders: 0,

    avgOrderValue: 0,

    avgOrderValueINR: 0,

    avgOrderValueUSD: 0,

    conversionRate: 0,

    revenueTrend: [],

    salesByPeriod: [],

    paymentMethods: [],

    topProducts: [],

    salesGrowth: 0,

    targetAchievement: 0

  });



  useEffect(() => {

    if (store?._id) {

      fetchSalesAnalytics();

    }

  }, [store, timeRange]);



  // In SalesAnalytics.jsx - Update the fetchSalesAnalytics function

  const fetchSalesAnalytics = async () => {

    setLoading(true);

    try {



      const response = await api.get(`/api/analytics/sales/${store._id}?range=${timeRange}`);



      // Handle response format (with or without success field)

      let analyticsData = null;



      // Case 1: Has success: true and data field

      if (response.data?.success === true && response.data.data) {

        analyticsData = response.data.data;

      }

      // Case 2: Has success: true but data at root level

      else if (response.data?.success === true) {

        analyticsData = response.data;

      }

      // Case 3: No success field but has expected sales data

      else if (response.data &&

        (response.data.revenue !== undefined ||

          response.data.orders !== undefined)) {

        analyticsData = response.data;

        console.warn('⚠️ Sales analytics: Using data without success field (backward compatibility)');

      }



      if (analyticsData) {

        setSalesData(analyticsData);

      } else {

        console.warn('❌ Sales analytics API returned without valid data:', response.data);

        toast.error('Failed to load sales analytics');

        setSalesData(generateMockSalesData());

      }

    } catch (error) {

      console.error("❌ Sales analytics API error:", error);



      setSalesData({

        revenue: 0,

        revenueINR: 0,

        revenueUSD: 0,

        orders: 0,

        avgOrderValue: 0,

        avgOrderValueINR: 0,

        avgOrderValueUSD: 0,

        conversionRate: 0,

        revenueTrend: [],

        salesByPeriod: [],

        paymentMethods: [],

        topProducts: [],

        salesGrowth: 0,

        targetAchievement: 0

      });

    } finally {

      setLoading(false);

    }

  };



  const generateMockSalesData = () => {

  };



  const formatCurrency = (amount, currency = 'INR') => {

    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {

      style: 'currency',

      currency: currency,

      minimumFractionDigits: 0,

      maximumFractionDigits: 2

    }).format(amount || 0);

  };



  const formatNumber = (num) => {

    return new Intl.NumberFormat('en-US').format(num || 0);

  };



  const formatPercentage = (value) => {

    return `${value.toFixed(1)}%`;

  };



  const revenueChartData = {

    labels: salesData.revenueTrend?.map(item => {

      if (timeRange === '24h') {

        const date = new Date(item.date);

        return date.getHours() + ':00';

      }

      const date = new Date(item.date);

      if (timeRange === '7d') {

        return date.toLocaleDateString('en-IN', { weekday: 'short' });

      }

      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    }) || [],

    datasets: [

      {

        label: 'Revenue',

        data: salesData.revenueTrend?.map(item => item.revenue) || [],

        borderColor: 'rgb(59, 130, 246)',

        backgroundColor: 'rgba(59, 130, 246, 0.1)',

        borderWidth: 3,

        tension: 0.4,

        fill: true,

        pointRadius: 4,

        pointHoverRadius: 8

      }

    ]

  };



  const salesByPeriodData = {

    labels: salesData.salesByPeriod?.map(item => item.period) || [],

    datasets: [

      {

        label: 'Orders',

        data: salesData.salesByPeriod?.map(item => item.orders) || [],

        backgroundColor: 'rgba(16, 185, 129, 0.8)',

        borderColor: 'rgb(16, 185, 129)',

        borderWidth: 2,

        borderRadius: 8,

        barPercentage: 0.6,

        categoryPercentage: 0.7

      },

      {

        label: 'Revenue ($)',

        data: salesData.salesByPeriod?.map(item => item.revenue) || [],

        backgroundColor: 'rgba(139, 92, 246, 0.8)',

        borderColor: 'rgb(139, 92, 246)',

        borderWidth: 2,

        borderRadius: 8,

        barPercentage: 0.6,

        categoryPercentage: 0.7

      }

    ]

  };



  const paymentMethodsData = {

    labels: salesData.paymentMethods?.map(item => item.method) || [],

    datasets: [

      {

        data: salesData.paymentMethods?.map(item => item.percentage) || [],

        backgroundColor: [

          'rgba(59, 130, 246, 0.8)',

          'rgba(16, 185, 129, 0.8)',

          'rgba(245, 158, 11, 0.8)',

          'rgba(239, 68, 68, 0.8)'

        ],

        borderColor: [

          'rgb(59, 130, 246)',

          'rgb(16, 185, 129)',

          'rgb(245, 158, 11)',

          'rgb(239, 68, 68)'

        ],

        borderWidth: 2,

        hoverOffset: 15

      }

    ]

  };



  const chartOptions = {

    responsive: true,

    maintainAspectRatio: false,

    animation: {

      duration: 800,

      easing: 'easeInOutQuart'

    },

    plugins: {

      legend: {

        position: 'bottom',

        labels: {

          color: '#9CA3AF',

          padding: 20,

          usePointStyle: true,

          font: {

            size: 11,

            family: 'Inter, sans-serif'

          }

        }

      },

      tooltip: {

        backgroundColor: 'rgba(17, 24, 39, 0.9)',

        titleColor: '#F3F4F6',

        bodyColor: '#D1D5DB',

        borderColor: '#374151',

        borderWidth: 1,

        cornerRadius: 8,

        padding: 12,

        usePointStyle: true

      }

    }

  };



  const getGrowthColor = (growth) => {

    if (growth > 20) return 'text-emerald-400';

    if (growth > 0) return 'text-green-400';

    if (growth > -10) return 'text-yellow-400';

    return 'text-red-400';

  };



  const getGrowthIcon = (growth) => {

    if (growth > 0) return <TrendingUp className="w-4 h-4" />;

    return <TrendingDown className="w-4 h-4" />;

  };



  const getAchievementColor = (achievement) => {

    if (achievement > 90) return 'text-emerald-400';

    if (achievement > 70) return 'text-green-400';

    if (achievement > 50) return 'text-yellow-400';

    return 'text-red-400';

  };



  if (loading) {

    return (

      <div className="flex flex-col items-center justify-center min-h-[400px]">

        <div className="relative">

          <div className="w-16 h-16 border-4 border-green-600/20 rounded-full"></div>

          <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

        </div>

        <p className="text-gray-400 mt-4">Loading sales analytics...</p>

      </div>

    );

  }

  const revenueTrend = Array.isArray(salesData.revenueTrend) ? salesData.revenueTrend : [];
  const peakRevenue = revenueTrend.length
    ? Math.max(...revenueTrend.map(item => Number(item.revenue) || 0))
    : 0;
  const avgDailyRevenue = revenueTrend.length
    ? revenueTrend.reduce((sum, day) => sum + (Number(day.revenue) || 0), 0) / revenueTrend.length
    : 0;
  const bestRevenueDay = revenueTrend.length
    ? revenueTrend.reduce((best, curr) =>
      (Number(curr.revenue) || 0) > (Number(best.revenue) || 0) ? curr : best
    )?.date?.split('-')[2] || 'N/A'
    : 'N/A';



  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>

          <h2 className="text-2xl font-bold text-white">Sales Analytics</h2>

          <p className="text-gray-400 text-sm">Track revenue, orders, and sales performance</p>

        </div>

        <div className="flex items-center gap-3">

          <div className="flex gap-2">

            {['24h', '7d', '30d', '90d'].map(range => (

              <button

                key={range}

                onClick={() => setTimeRange(range)}

                className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${timeRange === range

                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg'

                  : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'

                  }`}

              >

                {range}

              </button>

            ))}

          </div>

          <button

            onClick={fetchSalesAnalytics}

            className="p-2 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 transition-colors"

            title="Refresh"

          >

            <RefreshCw className="w-5 h-5 text-gray-400" />

          </button>

        </div>

      </div>



      {/* Key Metrics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-green-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Total Revenue</p>

              <div className="flex flex-col mt-1">

                <p className="text-2xl font-bold">{formatCurrency(salesData.revenueINR || salesData.revenue, 'INR')}</p>

                {(salesData.revenueUSD > 0) && (

                  <p className="text-lg font-semibold text-gray-400">+ {formatCurrency(salesData.revenueUSD, 'USD')}</p>

                )}

              </div>

            </div>

            <div className="p-3 rounded-xl bg-green-500/10">

              <DollarSign className="w-6 h-6 text-green-400" />

            </div>

          </div>

          <div className={`mt-4 flex items-center gap-1 text-sm ${getGrowthColor(salesData.salesGrowth)}`}>

            {getGrowthIcon(salesData.salesGrowth)}

            <span>{Math.abs(salesData.salesGrowth).toFixed(1)}% growth</span>

          </div>

        </div>





        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-purple-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Avg Order Value</p>

              <div className="flex flex-col mt-1">

                <p className="text-2xl font-bold">{formatCurrency(salesData.avgOrderValueINR || salesData.avgOrderValue, 'INR')}</p>

                {(salesData.avgOrderValueUSD > 0) && (

                  <p className="text-lg font-semibold text-gray-400">+ {formatCurrency(salesData.avgOrderValueUSD, 'USD')}</p>

                )}

              </div>

            </div>

            <div className="p-3 rounded-xl bg-purple-500/10">

              <CreditCard className="w-6 h-6 text-purple-400" />

            </div>

          </div>

          <div className="mt-4 flex items-center gap-2">

            {salesData.topProducts?.slice(0, 2).map((product, index) => (

              <div key={index} className="text-xs px-2 py-1 rounded-full bg-gray-700/50">

                {product.sales}

              </div>

            ))}

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-yellow-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Conversion Rate</p>

              <p className="text-2xl font-bold mt-1">{salesData.conversionRate?.toFixed(1)}%</p>

            </div>

            <div className="p-3 rounded-xl bg-yellow-500/10">

              <Target className="w-6 h-6 text-yellow-400" />

            </div>

          </div>

          <div className={`mt-4 text-sm ${getAchievementColor(salesData.targetAchievement)}`}>

            <Award className="w-4 h-4 inline mr-1" />

            {salesData.targetAchievement.toFixed(1)}% target

          </div>

        </div>

      </div>



      {/* Revenue Trend Chart */}

      <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h3 className="text-lg font-semibold text-white">Revenue Trend</h3>

            <p className="text-sm text-gray-400">

              {timeRange === '24h' ? 'Hourly revenue' : 'Daily revenue over time'}

            </p>

          </div>

          <div className="flex items-center gap-3">

            <div className="text-sm px-3 py-1 rounded-full bg-blue-500/10 text-blue-400">

              {formatCurrency(salesData.revenueTrend?.reduce((sum, day) => sum + day.revenue, 0) || 0)}

            </div>

            <div className="flex items-center gap-1">

              <div className="w-3 h-3 rounded-full bg-blue-500"></div>

              <span className="text-xs text-gray-400">Revenue</span>

            </div>

          </div>

        </div>

        <div className="h-[300px]">

          <Line

            data={revenueChartData}

            options={{

              ...chartOptions,

              scales: {

                x: {

                  grid: {

                    color: 'rgba(55, 65, 81, 0.3)'

                  },

                  ticks: {

                    color: '#9CA3AF',

                    maxRotation: timeRange === '90d' ? 45 : 0,

                    minRotation: timeRange === '90d' ? 45 : 0

                  }

                },

                y: {

                  grid: {

                    color: 'rgba(55, 65, 81, 0.3)'

                  },

                  ticks: {

                    color: '#9CA3AF',

                    callback: function (value) {

                      return formatCurrency(value);

                    }

                  }

                }

              }

            }}

          />

        </div>

        <div className="mt-4 grid grid-cols-3 gap-4">

          <div className="text-center p-3 rounded-lg bg-gray-800/30">

            <div className="text-xs text-gray-400">Peak Revenue</div>

            <div className="font-bold">

              {formatCurrency(peakRevenue)}

            </div>

          </div>

          <div className="text-center p-3 rounded-lg bg-gray-800/30">

            <div className="text-xs text-gray-400">Avg Daily</div>

            <div className="font-bold">

              {formatCurrency(avgDailyRevenue)}

            </div>

          </div>

          <div className="text-center p-3 rounded-lg bg-gray-800/30">

            <div className="text-xs text-gray-400">Best Day</div>

            <div className="font-bold">

              {bestRevenueDay}

            </div>

          </div>

        </div>

      </div>



      {/* Orders by Period and Payment Methods */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h3 className="text-lg font-semibold text-white">Orders by Period</h3>

              <p className="text-sm text-gray-400">Orders and revenue distribution</p>

            </div>

            <div className="flex items-center gap-2">

              <div className="flex items-center gap-1">

                <div className="w-3 h-3 rounded-full bg-green-500"></div>

                <span className="text-xs text-gray-400">Orders</span>

              </div>

              <div className="flex items-center gap-1">

                <div className="w-3 h-3 rounded-full bg-purple-500"></div>

                <span className="text-xs text-gray-400">Revenue</span>

              </div>

            </div>

          </div>

          <div className="h-[250px]">

            <Bar

              data={salesByPeriodData}

              options={{

                ...chartOptions,

                plugins: {

                  ...chartOptions.plugins,

                  legend: {

                    ...chartOptions.plugins.legend,

                    position: 'top'

                  }

                },

                scales: {

                  x: {

                    grid: {

                      display: false

                    },

                    ticks: {

                      color: '#9CA3AF',

                      maxRotation: 45,

                      minRotation: 45

                    }

                  },

                  y: {

                    beginAtZero: true,

                    grid: {

                      color: 'rgba(55, 65, 81, 0.3)'

                    },

                    ticks: {

                      color: '#9CA3AF'

                    }

                  }

                }

              }}

            />

          </div>

          <div className="mt-4 flex items-center justify-between text-sm">

            <div className="text-gray-400">

              <Calendar className="w-4 h-4 inline mr-1" />

              {timeRange === '24h' ? 'Last 24 hours' : `Last ${timeRange}`}

            </div>

            <div className="text-green-400">

              +{salesData.orders} orders total

            </div>

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h3 className="text-lg font-semibold text-white">Payment Methods</h3>

              <p className="text-sm text-gray-400">Distribution by payment type</p>

            </div>

            <div className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-400">

              {salesData.paymentMethods?.length || 0} methods

            </div>

          </div>

          <div className="h-[250px]">

            <Doughnut

              data={paymentMethodsData}

              options={{

                ...chartOptions,

                plugins: {

                  ...chartOptions.plugins,

                  tooltip: {

                    ...chartOptions.plugins.tooltip,

                    callbacks: {

                      label: function (context) {

                        const label = context.label || '';

                        const value = context.raw || 0;

                        const method = salesData.paymentMethods?.find(m => m.method === label);

                        return [

                          `${label}: ${value}%`,

                          `${formatNumber(method?.count || 0)} transactions`,

                          `${formatCurrency(method?.amount || 0)} total`

                        ];

                      }

                    }

                  }

                }

              }}

            />

          </div>

          <div className="mt-4 space-y-2">

            {salesData.paymentMethods?.map((method, index) => (

              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-colors">

                <div className="flex items-center gap-3">

                  <div className={`p-2 rounded-lg ${method.method === 'Razorpay' ? 'bg-blue-500/10' :

                    method.method === 'Crypto' ? 'bg-green-500/10' :

                      method.method === 'UPI' ? 'bg-yellow-500/10' :

                        'bg-red-500/10'

                    }`}>

                    {method.method === 'Razorpay' && <CreditCard className="w-4 h-4 text-blue-400" />}

                    {method.method === 'Crypto' && <Zap className="w-4 h-4 text-green-400" />}

                    {method.method === 'UPI' && <Sparkles className="w-4 h-4 text-yellow-400" />}

                    {method.method === 'Other' && <AlertCircle className="w-4 h-4 text-red-400" />}

                  </div>

                  <div>

                    <span className="font-medium">{method.method}</span>

                    <div className="text-xs text-gray-400">{formatNumber(method.count)} transactions</div>

                  </div>

                </div>

                <div className="text-right">

                  <div className="font-bold">{method.percentage}%</div>

                  <div className="text-xs text-gray-400">{formatCurrency(method.amount)}</div>

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>



      {/* Top Products */}

      <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h3 className="text-lg font-semibold text-white">Top Products by Revenue</h3>

            <p className="text-sm text-gray-400">Best performing products</p>

          </div>

          <div className="text-xs px-3 py-1 rounded-full bg-purple-500/10 text-purple-400">

            {salesData.topProducts?.length || 0} products

          </div>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full">

            <thead>

              <tr className="text-left text-sm text-gray-400 border-b border-gray-800">

                <th className="pb-3">Product</th>

                <th className="pb-3">Sales</th>

                <th className="pb-3">Revenue</th>

                <th className="pb-3">Avg Price</th>

                <th className="pb-3">Performance</th>

              </tr>

            </thead>

            <tbody>

              {salesData.topProducts?.map((product, index) => {

                const avgPrice = product.sales > 0 ? product.revenue / product.sales : 0;

                const performance = (product.revenue / salesData.revenue) * 100;



                return (

                  <tr key={index} className="border-b border-gray-800/30 hover:bg-gray-800/10 transition-colors">

                    <td className="py-4">

                      <div className="flex items-center gap-3">

                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${index === 0 ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 text-yellow-400' :

                          index === 1 ? 'bg-gradient-to-br from-gray-500/20 to-gray-600/20 text-gray-400' :

                            index === 2 ? 'bg-gradient-to-br from-amber-500/20 to-amber-600/20 text-amber-400' :

                              'bg-gradient-to-br from-gray-700/20 to-gray-800/20 text-gray-300'

                          }`}>

                          #{index + 1}

                        </div>

                        <div>

                          <div className="font-medium">{product.name}</div>

                          <div className="text-xs text-gray-400">Top seller</div>

                        </div>

                      </div>

                    </td>

                    <td className="py-4">

                      <div className="font-semibold">{formatNumber(product.sales)}</div>

                      <div className="text-xs text-gray-400">units sold</div>

                    </td>

                    <td className="py-4">

                      <div className="font-bold">{formatCurrency(product.revenue)}</div>

                      <div className="text-xs text-gray-400">total revenue</div>

                    </td>

                    <td className="py-4">

                      <div>{formatCurrency(avgPrice)}</div>

                      <div className="text-xs text-gray-400">per unit</div>

                    </td>

                    <td className="py-4">

                      <div className="flex items-center gap-2">

                        <div className="w-24 bg-gray-700/50 rounded-full h-2">

                          <div

                            className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"

                            style={{ width: `${Math.min(100, performance)}%` }}

                          ></div>

                        </div>

                        <span className="text-sm font-semibold">{performance.toFixed(1)}%</span>

                      </div>

                    </td>

                  </tr>

                );

              })}

            </tbody>

          </table>

        </div>

        {salesData.topProducts?.length === 0 && (

          <div className="text-center py-8 text-gray-500">

            <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />

            <p>No product sales data available</p>

          </div>

        )}

      </div>



      {/* Performance Summary */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5">

          <div className="flex items-center gap-3 mb-4">

            <div className="p-2 rounded-lg bg-green-500/10">

              <TrendingUp className="w-5 h-5 text-green-400" />

            </div>

            <div>

              <div className="text-sm text-gray-400">Sales Growth</div>

              <div className={`text-2xl font-bold ${getGrowthColor(salesData.salesGrowth)}`}>

                {salesData.salesGrowth >= 0 ? '+' : ''}{salesData.salesGrowth.toFixed(1)}%

              </div>

            </div>

          </div>

          <div className="text-xs text-gray-400">

            Compared to previous period

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5">

          <div className="flex items-center gap-3 mb-4">

            <div className="p-2 rounded-lg bg-yellow-500/10">

              <Target className="w-5 h-5 text-yellow-400" />

            </div>

            <div>

              <div className="text-sm text-gray-400">Target Achievement</div>

              <div className={`text-2xl font-bold ${getAchievementColor(salesData.targetAchievement)}`}>

                {salesData.targetAchievement.toFixed(1)}%

              </div>

            </div>

          </div>

          <div className="text-xs text-gray-400">

            Monthly revenue target

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5">

          <div className="flex items-center gap-3 mb-4">

            <div className="p-2 rounded-lg bg-blue-500/10">

              <BarChart3 className="w-5 h-5 text-blue-400" />

            </div>

            <div>

              <div className="text-sm text-gray-400">Conversion Rate</div>

              <div className="text-2xl font-bold">{salesData.conversionRate.toFixed(1)}%</div>

            </div>

          </div>

          <div className="text-xs text-gray-400">

            Visitor to customer conversion

          </div>

        </div>

      </div>

    </div>

  );

};



export default SalesAnalytics;
