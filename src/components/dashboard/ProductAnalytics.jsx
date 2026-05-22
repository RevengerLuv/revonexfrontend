// components/dashboard/ProductAnalytics.jsx - FIXED VERSION

import React, { useState, useEffect, useRef } from 'react';

import { Line, Bar, Pie, Scatter } from 'react-chartjs-2';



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

import { Package, TrendingUp, TrendingDown, Star, Eye, ShoppingCart, DollarSign, AlertCircle, CheckCircle, Clock } from 'lucide-react';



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

const normalizeGrowthValue = (growth) => {
  if (typeof growth === 'number' && Number.isFinite(growth)) return growth;
  if (typeof growth === 'string') {
    const parsed = Number.parseFloat(growth.replace('%', ''));
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};



const ProductAnalytics = ({ store }) => {

  const [timeRange, setTimeRange] = useState('7d');

  const [loading, setLoading] = useState(true);

  const [productData, setProductData] = useState({

    totalProducts: 0,

    activeProducts: 0,

    topSellingProducts: [],

    productPerformance: [],

    categoryBreakdown: [],

    inventoryStatus: [],

    productViews: [],

    conversionRates: [],

    pricePerformance: [],

    seasonalTrends: [],

    productReviews: []

  });



  const chartRef = useRef(null);



  useEffect(() => {

    if (store?._id) {

      fetchProductAnalytics();

    }

  }, [store, timeRange]);



  const fetchProductAnalytics = async () => {

    setLoading(true);

    try {



      const response = await api.get(`/api/analytics/products/${store._id}?range=${timeRange}`);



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

      // Case 3: No success field but has expected data

      else if (response.data &&

        (response.data.totalProducts !== undefined ||

          response.data.topSellingProducts !== undefined)) {

        analyticsData = response.data;

      }



      if (analyticsData) {

        // Use the data directly (no transformProductData needed)

        setProductData({

          totalProducts: analyticsData.totalProducts || 0,

          activeProducts: analyticsData.activeProducts || 0,

          topSellingProducts: Array.isArray(analyticsData.topSellingProducts) ? analyticsData.topSellingProducts : [],

          productPerformance: Array.isArray(analyticsData.productPerformance) ? analyticsData.productPerformance : [],

          categoryBreakdown: Array.isArray(analyticsData.categoryBreakdown) ? analyticsData.categoryBreakdown : [],

          inventoryStatus: Array.isArray(analyticsData.inventoryStatus) ? analyticsData.inventoryStatus : [],

          productViews: Array.isArray(analyticsData.productViews) ? analyticsData.productViews : [],

          conversionRates: Array.isArray(analyticsData.conversionRates) ? analyticsData.conversionRates : [],

          pricePerformance: Array.isArray(analyticsData.pricePerformance) ? analyticsData.pricePerformance : [],

          seasonalTrends: Array.isArray(analyticsData.seasonalTrends) ? analyticsData.seasonalTrends : [],

          productReviews: Array.isArray(analyticsData.productReviews) ? analyticsData.productReviews : []

        });

      } else {

        console.warn('❌ Product analytics API returned without valid data');

        toast.error('Failed to load product analytics');

        setProductData({

          totalProducts: 0,

          activeProducts: 0,

          topSellingProducts: [],

          productPerformance: [],

          categoryBreakdown: [],

          inventoryStatus: [],

          productViews: [],

          conversionRates: [],

          pricePerformance: [],

          seasonalTrends: [],

          productReviews: []

        });

      }

    } catch (error) {

      console.error("❌ Product analytics API error:", error);



      setProductData({

        totalProducts: 0,

        activeProducts: 0,

        topSellingProducts: [],

        productPerformance: [],

        categoryBreakdown: [],

        inventoryStatus: [],

        productViews: [],

        conversionRates: [],

        pricePerformance: [],

        seasonalTrends: [],

        productReviews: []

      });

    } finally {

      setLoading(false);

    }

  };





  const formatCurrency = (amount) => {

    return new Intl.NumberFormat('en-IN', {

      style: 'currency',

      currency: 'INR',

      minimumFractionDigits: 0,

      maximumFractionDigits: 0

    }).format(amount || 0);

  };



  const formatPercentage = (value) => {

    return `${value}%`;

  };



  const getStatusColor = (status) => {

    switch (status) {

      case 'In Stock': return 'text-green-500';

      case 'Low Stock': return 'text-yellow-500';

      case 'Out of Stock': return 'text-red-500';

      default: return 'text-gray-500';

    }

  };



  const getStatusIcon = (status) => {

    switch (status) {

      case 'In Stock': return <CheckCircle className="w-4 h-4 text-green-500" />;

      case 'Low Stock': return <Clock className="w-4 h-4 text-yellow-500" />;

      case 'Out of Stock': return <AlertCircle className="w-4 h-4 text-red-500" />;

      default: return null;

    }

  };



  // SAFELY calculate values with defaults

  const totalSales = (productData.topSellingProducts || []).reduce((sum, product) => sum + (product.sales || 0), 0);

  const avgRating = (productData.topSellingProducts || []).length > 0

    ? ((productData.topSellingProducts || []).reduce((sum, product) => sum + (product.rating || 0), 0) /

      (productData.topSellingProducts || []).length).toFixed(1)

    : '0.0';



  const productPerformanceData = {

    labels: (productData.productPerformance || []).map(item => {

      const date = new Date(item.date);

      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    }) || [],

    datasets: [

      {

        label: 'Sales',

        data: (productData.productPerformance || []).map(item => item.sales) || [],

        borderColor: 'rgb(59, 130, 246)',

        backgroundColor: 'rgba(59, 130, 246, 0.1)',

        borderWidth: 3,

        tension: 0.4,

        fill: true,

        pointRadius: 4,

        pointHoverRadius: 8,

        yAxisID: 'y'

      },

      {

        label: 'Revenue (₹)',

        data: (productData.productPerformance || []).map(item => item.revenue) || [],

        borderColor: 'rgb(16, 185, 129)',

        backgroundColor: 'rgba(16, 185, 129, 0.1)',

        borderWidth: 3,

        tension: 0.4,

        fill: true,

        pointRadius: 4,

        pointHoverRadius: 8,

        yAxisID: 'y1',

        tooltip: {

          callbacks: {

            label: function (context) {

              return 'Revenue: ' + new Intl.NumberFormat('en-IN', {

                style: 'currency',

                currency: 'INR'

              }).format(context.raw);

            }

          }

        }

      }

    ]

  };



  const categoryBreakdownData = {

    labels: (productData.categoryBreakdown || []).map(item => item.category) || [],

    datasets: [

      {

        data: (productData.categoryBreakdown || []).map(item => item.percentage) || [],

        backgroundColor: [

          'rgba(59, 130, 246, 0.8)',

          'rgba(16, 185, 129, 0.8)',

          'rgba(245, 158, 11, 0.8)',

          'rgba(239, 68, 68, 0.8)',

          'rgba(139, 92, 246, 0.8)',

          'rgba(236, 72, 153, 0.8)'

        ],

        borderColor: [

          'rgb(59, 130, 246)',

          'rgb(16, 185, 129)',

          'rgb(245, 158, 11)',

          'rgb(239, 68, 68)',

          'rgb(139, 92, 246)',

          'rgb(236, 72, 153)'

        ],

        borderWidth: 2,

        hoverOffset: 15

      }

    ]

  };



  const inventoryStatusData = {

    labels: (productData.inventoryStatus || []).map(item => item.status) || [],

    datasets: [

      {

        label: 'Products',

        data: (productData.inventoryStatus || []).map(item => item.count) || [],

        backgroundColor: [

          'rgba(16, 185, 129, 0.8)',

          'rgba(245, 158, 11, 0.8)',

          'rgba(239, 68, 68, 0.8)'

        ],

        borderColor: [

          'rgb(16, 185, 129)',

          'rgb(245, 158, 11)',

          'rgb(239, 68, 68)'

        ],

        borderWidth: 2,

        borderRadius: 8,

        barPercentage: 0.6,

        categoryPercentage: 0.7

      }

    ]

  };



  const pricePerformanceData = {

    datasets: [

      {

        label: 'Price vs Sales',

        data: (productData.pricePerformance || []).map(item => ({

          x: item.price || 0,

          y: item.sales || 0

        })) || [],

        backgroundColor: 'rgba(59, 130, 246, 0.6)',

        borderColor: 'rgb(59, 130, 246)',

        borderWidth: 2,

        pointRadius: 6,

        pointHoverRadius: 10

      }

    ]

  };



  const productPerformanceOptions = {

    responsive: true,

    maintainAspectRatio: false,

    animation: {

      duration: 1000,

      easing: 'easeInOutQuart'

    },

    interaction: {

      mode: 'index',

      intersect: false,

    },

    plugins: {

      legend: {

        position: 'top',

        labels: {

          color: '#9CA3AF',

          font: {

            size: 12,

            family: 'Inter, sans-serif'

          },

          padding: 20,

          usePointStyle: true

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

        usePointStyle: true,

        callbacks: {

          label: function (context) {

            let label = context.dataset.label || '';

            if (label) {

              label += ': ';

            }

            if (context.dataset.yAxisID === 'y1') {

              label += formatCurrency(context.parsed.y);

            } else {

              label += context.parsed.y;

            }

            return label;

          }

        }

      }

    },

    scales: {

      x: {

        grid: {

          color: 'rgba(55, 65, 81, 0.3)',

          drawBorder: false

        },

        ticks: {

          color: '#9CA3AF',

          font: {

            size: 11

          }

        }

      },

      y: {

        type: 'linear',

        display: true,

        position: 'left',

        title: {

          display: true,

          text: 'Sales',

          color: '#9CA3AF',

          font: {

            size: 12

          }

        },

        grid: {

          color: 'rgba(55, 65, 81, 0.3)',

          drawBorder: false

        },

        ticks: {

          color: '#9CA3AF',

          font: {

            size: 11

          }

        }

      },

      y1: {

        type: 'linear',

        display: true,

        position: 'right',

        title: {

          display: true,

          text: 'Revenue ($)',

          color: '#9CA3AF',

          font: {

            size: 12

          }

        },

        grid: {

          drawOnChartArea: false,

          color: 'rgba(55, 65, 81, 0.3)'

        },

        ticks: {

          color: '#9CA3AF',

          font: {

            size: 11

          },

          callback: function (value) {

            return formatCurrency(value);

          }

        }

      }

    }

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



  if (loading) {

    return (

      <div className="flex flex-col items-center justify-center min-h-[400px]">

        <div className="relative">

          <div className="w-16 h-16 border-4 border-purple-600/20 rounded-full"></div>

          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

        </div>

        <p className="text-gray-400 mt-4">Loading product analytics...</p>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Header with Time Range Selector */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>

          <h2 className="text-2xl font-bold text-white">Product Analytics</h2>

          <p className="text-gray-400 text-sm">Track your product performance and inventory</p>

        </div>

        <div className="flex gap-2">

          {['7d', '30d', '90d'].map(range => (

            <button

              key={range}

              onClick={() => setTimeRange(range)}

              className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${timeRange === range

                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'

                : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50'

                }`}

            >

              {range}

            </button>

          ))}

        </div>

      </div>



      {/* Key Metrics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-purple-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Total Products</p>

              <p className="text-2xl font-bold mt-1">{productData.totalProducts}</p>

            </div>

            <div className="p-3 rounded-xl bg-blue-500/10">

              <Package className="w-6 h-6 text-blue-400" />

            </div>

          </div>

          <div className="mt-4 flex items-center gap-1 text-sm">

            <TrendingUp className="w-4 h-4 text-green-400" />

            <span className="text-green-400">+{productData.activeProducts} active</span>

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-green-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Active Products</p>

              <p className="text-2xl font-bold mt-1">{productData.activeProducts}</p>

            </div>

            <div className="p-3 rounded-xl bg-green-500/10">

              <CheckCircle className="w-6 h-6 text-green-400" />

            </div>

          </div>

          <div className="mt-4">

            <div className="w-full bg-gray-700/50 rounded-full h-2">

              <div

                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"

                style={{

                  width: `${productData.totalProducts > 0 ?

                    (productData.activeProducts / productData.totalProducts) * 100 : 0}%`

                }}

              ></div>

            </div>

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-purple-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Total Sales</p>

              <p className="text-2xl font-bold mt-1">

                {totalSales}

              </p>

            </div>

            <div className="p-3 rounded-xl bg-purple-500/10">

              <ShoppingCart className="w-6 h-6 text-purple-400" />

            </div>

          </div>

          <div className="mt-4 flex items-center gap-2">

            {(productData.topSellingProducts || []).slice(0, 3).map((product, index) => (

              <div key={index} className="text-xs px-2 py-1 rounded-full bg-gray-700/50">

                {product.sales || 0}

              </div>

            ))}

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-yellow-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Avg Rating</p>

              <p className="text-2xl font-bold mt-1">

                {avgRating}

              </p>

            </div>

            <div className="p-3 rounded-xl bg-yellow-500/10">

              <Star className="w-6 h-6 text-yellow-400" />

            </div>

          </div>

          <div className="mt-4 flex items-center gap-1">

            {[...Array(5)].map((_, i) => (

              <Star

                key={i}

                className={`w-4 h-4 ${i < Math.floor(parseFloat(avgRating))

                  ? 'text-yellow-400 fill-yellow-400'

                  : 'text-gray-600'

                  }`}

              />

            ))}

          </div>

        </div>

      </div>



      {/* Product Performance Chart */}

      <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h3 className="text-lg font-semibold text-white">Product Performance</h3>

            <p className="text-sm text-gray-400">Sales and revenue trends over time</p>

          </div>

          <div className="flex items-center gap-2">

            <div className="flex items-center gap-1">

              <div className="w-3 h-3 rounded-full bg-blue-500"></div>

              <span className="text-xs text-gray-400">Sales</span>

            </div>

            <div className="flex items-center gap-1">

              <div className="w-3 h-3 rounded-full bg-green-500"></div>

              <span className="text-xs text-gray-400">Revenue</span>

            </div>

          </div>

        </div>

        <div className="h-[300px]">

          <Line

            ref={chartRef}

            data={productPerformanceData}

            options={productPerformanceOptions}

          />

        </div>

      </div>



      {/* Category Breakdown and Inventory Status */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <h3 className="text-lg font-semibold text-white mb-6">Category Breakdown</h3>

          <div className="h-[250px]">

            <Pie

              data={categoryBreakdownData}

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

                        const total = context.dataset.data.reduce((a, b) => a + b, 0);

                        const percentage = Math.round((value / total) * 100);

                        return `${label}: ${percentage}% (${value} products)`;

                      }

                    }

                  }

                }

              }}

            />

          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">

            {(productData.categoryBreakdown || []).slice(0, 4).map((category, index) => (

              <div key={index} className="flex items-center justify-between p-2 rounded-lg bg-gray-800/30">

                <div className="flex items-center gap-2">

                  <div

                    className="w-3 h-3 rounded-full"

                    style={{ backgroundColor: categoryBreakdownData.datasets[0].backgroundColor[index] }}

                  ></div>

                  <span className="text-sm">{category.category}</span>

                </div>

                <span className="text-sm font-semibold">{category.percentage}%</span>

              </div>

            ))}

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h3 className="text-lg font-semibold text-white">Inventory Status</h3>

              <p className="text-sm text-gray-400">Current stock levels</p>

            </div>

            <div className="flex gap-2">

              {(productData.inventoryStatus || []).map((status, index) => (

                <div key={index} className="flex items-center gap-1">

                  {getStatusIcon(status.status)}

                  <span className={`text-xs ${getStatusColor(status.status)}`}>{status.percentage}%</span>

                </div>

              ))}

            </div>

          </div>

          <div className="h-[250px]">

            <Bar

              data={inventoryStatusData}

              options={{

                ...chartOptions,

                plugins: {

                  ...chartOptions.plugins,

                  legend: {

                    display: false

                  }

                },

                scales: {

                  x: {

                    grid: {

                      display: false

                    },

                    ticks: {

                      color: '#9CA3AF'

                    }

                  },

                  y: {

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

          <div className="mt-4 space-y-2">

            {(productData.inventoryStatus || []).map((status, index) => (

              <div key={index} className="flex items-center justify-between">

                <div className="flex items-center gap-2">

                  <div

                    className="w-3 h-3 rounded-full"

                    style={{ backgroundColor: inventoryStatusData.datasets[0].backgroundColor[index] }}

                  ></div>

                  <span className="text-sm">{status.status}</span>

                </div>

                <div className="flex items-center gap-3">

                  <span className="text-sm font-semibold">{status.count} products</span>

                  <span className="text-xs text-gray-400">({status.percentage}%)</span>

                </div>

              </div>

            ))}

          </div>

        </div>

      </div>



      {/* Top Products and Price Performance */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h3 className="text-lg font-semibold text-white">Top Selling Products</h3>

              <p className="text-sm text-gray-400">Best performing products by sales</p>

            </div>

            <div className="text-xs px-3 py-1 rounded-full bg-purple-500/10 text-purple-400">

              {(productData.topSellingProducts || []).length} products

            </div>

          </div>

          <div className="space-y-3">

            {(productData.topSellingProducts || []).slice(0, 5).map((product, index) => {
              const productGrowth = normalizeGrowthValue(product.growth);

              return (

                <div

                key={index}

                className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-gray-800/30 to-transparent hover:from-gray-800/50 border border-gray-700/30 hover:border-purple-500/30 transition-all duration-300"

              >

                <div className="flex items-center gap-3">

                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${index === 0 ? 'bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 text-yellow-400' :

                    index === 1 ? 'bg-gradient-to-br from-gray-500/20 to-gray-600/20 text-gray-400' :

                      index === 2 ? 'bg-gradient-to-br from-amber-500/20 to-amber-600/20 text-amber-400' :

                        'bg-gradient-to-br from-gray-700/20 to-gray-800/20 text-gray-300'

                    }`}>

                    #{index + 1}

                  </div>

                  <div>

                    <p className="font-medium">{product.name}</p>

                    <div className="flex items-center gap-3 mt-1">

                      <div className="flex items-center gap-1 text-xs text-gray-400">

                        <ShoppingCart className="w-3 h-3" />

                        {product.sales} sales

                      </div>

                      <div className={`flex items-center gap-1 text-xs ${productGrowth >= 0 ? 'text-green-400' : 'text-red-400'

                        }`}>

                        {productGrowth >= 0 ? (

                          <TrendingUp className="w-3 h-3" />

                        ) : (

                          <TrendingDown className="w-3 h-3" />

                        )}

                        {Math.abs(productGrowth)}%

                      </div>

                    </div>

                  </div>

                </div>

                <div className="text-right">

                  <div className="font-bold text-lg">{formatCurrency(product.revenue)}</div>

                  <div className="flex items-center gap-1 text-sm text-gray-400 justify-end">

                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />

                    {product.rating}

                  </div>

                </div>

                </div>

              );
            })}

          </div>

        </div>





      </div>

    </div>

  );

};



export default ProductAnalytics;
