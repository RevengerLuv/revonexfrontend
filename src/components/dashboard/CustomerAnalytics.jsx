// components/dashboard/CustomerAnalytics.jsx - Updated with Real Data

import React, { useState, useEffect } from 'react';

import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';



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

  Users, TrendingUp, TrendingDown, Star, ShoppingCart,

  DollarSign, Mail, MapPin, Award, Crown, Calendar,

  Heart, Target, UserCheck, RefreshCw, Globe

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



const CustomerAnalytics = ({ store }) => {

  const [timeRange, setTimeRange] = useState('7d');

  const [loading, setLoading] = useState(true);

  const [customerData, setCustomerData] = useState({

    totalCustomers: 0,

    newCustomers: 0,

    repeatCustomers: 0,

    customerRetention: 0,

    avgLifetimeValue: 0,

    customerAcquisitionCost: 0,

    topCustomers: [],

    customerSegments: [],

    customerJourney: [],

    geographicDistribution: [],

    customerSatisfaction: [],

    churnRate: 0,

    customerGrowth: []

  });



  useEffect(() => {

    if (store?._id) {

      fetchCustomerAnalytics();

    }

  }, [store, timeRange]);



  // In CustomerAnalytics.jsx - Update the fetchCustomerAnalytics function

  const fetchCustomerAnalytics = async () => {

    setLoading(true);

    try {



      const response = await api.get(`/api/analytics/customers/${store._id}?range=${timeRange}`);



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

      // Case 3: No success field but has expected customer data

      else if (response.data &&

        (response.data.totalCustomers !== undefined ||

          response.data.customerSegments !== undefined)) {

        analyticsData = response.data;

        console.warn('⚠️ Customer analytics: Using data without success field (backward compatibility)');

      }



      if (analyticsData) {

        // Transform the data to ensure no nested objects in arrays

        const transformedData = transformCustomerData(analyticsData);

        setCustomerData(transformedData);

      } else {

        console.warn('❌ Customer analytics API returned without valid data:', response.data);

        toast.error('Failed to load customer analytics');

        setCustomerData({

          totalCustomers: 0,

          newCustomers: 0,

          repeatCustomers: 0,

          customerRetention: 0,

          avgLifetimeValue: 0,

          customerAcquisitionCost: 0,

          topCustomers: [],

          customerSegments: [],

          customerJourney: [],

          geographicDistribution: [],

          customerSatisfaction: [],

          churnRate: 0,

          customerGrowth: []

        });

      }

    } catch (error) {

      console.error("❌ Customer analytics API error:", error);



      setCustomerData({

        totalCustomers: 0,

        newCustomers: 0,

        repeatCustomers: 0,

        customerRetention: 0,

        avgLifetimeValue: 0,

        customerAcquisitionCost: 0,

        topCustomers: [],

        customerSegments: [],

        customerJourney: [],

        geographicDistribution: [],

        customerSatisfaction: [],

        churnRate: 0,

        customerGrowth: []

      });

    } finally {

      setLoading(false);

    }

  };



  // Add this transformation function

  const transformCustomerData = (data) => {

    // Deep clone the data

    const transformed = JSON.parse(JSON.stringify(data));



    // Transform topCustomers if they contain order objects

    if (transformed.topCustomers && Array.isArray(transformed.topCustomers)) {

      transformed.topCustomers = transformed.topCustomers.map(customer => {

        // If customer has an orders array with objects, convert to simple values

        if (customer.orders && Array.isArray(customer.orders)) {

          // Convert orders array to just order count

          customer.totalOrders = customer.orders.length;

          // Calculate total spent from orders

          if (customer.orders.length > 0 && customer.orders[0].amount) {

            customer.totalSpent = customer.orders.reduce((sum, order) => sum + (order.amount || 0), 0);

          }

          // Remove the orders array to avoid rendering issues

          delete customer.orders;

        }

        return customer;

      });

    }



    // Ensure all arrays have proper primitive values

    ['customerSegments', 'customerJourney', 'geographicDistribution', 'customerSatisfaction', 'customerGrowth'].forEach(key => {

      if (transformed[key] && Array.isArray(transformed[key])) {

        transformed[key] = transformed[key].map(item => {

          if (item && typeof item === 'object') {

            // Convert to primitive values

            const cleanItem = {};

            Object.keys(item).forEach(k => {

              const value = item[k];

              if (typeof value !== 'object' || value === null) {

                cleanItem[k] = value;

              } else if (Array.isArray(value)) {

                // Handle arrays - convert to simple values

                cleanItem[k] = value.map(v => {

                  if (v && typeof v === 'object') {

                    return JSON.stringify(v); // Convert objects to strings

                  }

                  return v;

                });

              } else {

                cleanItem[k] = JSON.stringify(value); // Convert objects to strings

              }

            });

            return cleanItem;

          }

          return item;

        });

      }

    });



    return transformed;

  };



  const generateMockCustomerData = () => {

  };



  const formatCurrency = (amount) => {

    return new Intl.NumberFormat('en-IN', {

      style: 'currency',

      currency: 'INR',

      minimumFractionDigits: 0,

      maximumFractionDigits: 0

    }).format(amount || 0);

  };



  const formatNumber = (num) => {

    return new Intl.NumberFormat('en-US').format(num || 0);

  };



  const customerGrowthData = {

    labels: customerData.customerGrowth?.map(item => {

      const date = new Date(item.date);

      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    }) || [],

    datasets: [

      {

        label: 'New Customers',

        data: customerData.customerGrowth?.map(item => item.newCustomers) || [],

        borderColor: 'rgb(59, 130, 246)',

        backgroundColor: 'rgba(59, 130, 246, 0.1)',

        borderWidth: 3,

        tension: 0.4,

        fill: true,

        pointRadius: 4,

        pointHoverRadius: 8

      },

      {

        label: 'Total Customers',

        data: customerData.customerGrowth?.map(item => item.totalCustomers) || [],

        borderColor: 'rgb(16, 185, 129)',

        backgroundColor: 'rgba(16, 185, 129, 0.1)',

        borderWidth: 3,

        tension: 0.4,

        fill: true,

        pointRadius: 4,

        pointHoverRadius: 8

      }

    ]

  };



  const customerSegmentsData = {

    labels: customerData.customerSegments?.map(item => item.segment) || [],

    datasets: [

      {

        data: customerData.customerSegments?.map(item => item.percentage) || [],

        backgroundColor: [

          'rgba(245, 158, 11, 0.8)',

          'rgba(59, 130, 246, 0.8)',

          'rgba(16, 185, 129, 0.8)'

        ],

        borderColor: [

          'rgb(245, 158, 11)',

          'rgb(59, 130, 246)',

          'rgb(16, 185, 129)'

        ],

        borderWidth: 2,

        hoverOffset: 15

      }

    ]

  };

  useEffect(() => {





    // Check top customers

    if (customerData.topCustomers && customerData.topCustomers.length > 0) {



    }



    // Check other arrays for objects

    const checkForObjects = (data, name) => {

      if (Array.isArray(data)) {

        data.forEach((item, index) => {

          if (item && typeof item === 'object') {



          }

        });

      }

    };



    checkForObjects(customerData.topCustomers, 'topCustomers');

    checkForObjects(customerData.customerSegments, 'customerSegments');

    checkForObjects(customerData.customerJourney, 'customerJourney');

    checkForObjects(customerData.geographicDistribution, 'geographicDistribution');

    checkForObjects(customerData.customerSatisfaction, 'customerSatisfaction');

    checkForObjects(customerData.customerGrowth, 'customerGrowth');

  }, [customerData]);

  const customerJourneyData = {

    labels: customerData.customerJourney?.map(item => item.stage) || [],

    datasets: [

      {

        label: 'Customers',

        data: customerData.customerJourney?.map(item => item.customers) || [],

        backgroundColor: 'rgba(139, 92, 246, 0.8)',

        borderColor: 'rgb(139, 92, 246)',

        borderWidth: 2,

        borderRadius: 8,

        barPercentage: 0.6

      },

      {

        label: 'Conversion Rate',

        data: customerData.customerJourney?.map(item => item.conversion) || [],

        backgroundColor: 'rgba(59, 130, 246, 0.8)',

        borderColor: 'rgb(59, 130, 246)',

        borderWidth: 2,

        borderRadius: 8,

        barPercentage: 0.6

      }

    ]

  };



  const geographicDistributionData = {

    labels: customerData.geographicDistribution?.map(item => item.country) || [],

    datasets: [

      {

        label: 'Customers',

        data: customerData.geographicDistribution?.map(item => item.customers) || [],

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

        borderRadius: 8,

        barPercentage: 0.6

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



  if (loading) {

    return (

      <div className="flex flex-col items-center justify-center min-h-[400px]">

        <div className="relative">

          <div className="w-16 h-16 border-4 border-purple-600/20 rounded-full"></div>

          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

        </div>

        <p className="text-gray-400 mt-4">Loading customer analytics...</p>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>

          <h2 className="text-2xl font-bold text-white">Customer Analytics</h2>

          <p className="text-gray-400 text-sm">Understand your customer behavior and segments</p>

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



      {/* Key Metrics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-blue-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Total Customers</p>

              <p className="text-2xl font-bold mt-1">{formatNumber(customerData.totalCustomers)}</p>

            </div>

            <div className="p-3 rounded-xl bg-blue-500/10">

              <Users className="w-6 h-6 text-blue-400" />

            </div>

          </div>

          <div className="mt-4 flex items-center gap-1 text-sm">

            <TrendingUp className="w-4 h-4 text-green-400" />

            <span className="text-green-400">+{formatNumber(customerData.newCustomers)} new</span>

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-green-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Repeat Customers</p>

              <p className="text-2xl font-bold mt-1">{formatNumber(customerData.repeatCustomers)}</p>

            </div>

            <div className="p-3 rounded-xl bg-green-500/10">

              <UserCheck className="w-6 h-6 text-green-400" />

            </div>

          </div>

          <div className="mt-4">

            <div className="w-full bg-gray-700/50 rounded-full h-2">

              <div

                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"

                style={{ width: `${customerData.customerRetention}%` }}

              ></div>

            </div>

          </div>

        </div>





        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-yellow-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Customer Satisfaction</p>

              <p className="text-2xl font-bold mt-1">

                {customerData.customerSatisfaction?.reduce((sum, item) =>

                  sum + (item.rating * item.percentage), 0) / 100 || 0

                }/5

              </p>

            </div>

            <div className="p-3 rounded-xl bg-yellow-500/10">

              <Star className="w-6 h-6 text-yellow-400" />

            </div>

          </div>

          <div className="mt-4 text-sm text-gray-400 flex items-center gap-1">

            {[...Array(5)].map((_, i) => (

              <Star

                key={i}

                className={`w-4 h-4 ${i < Math.floor(customerData.customerSatisfaction?.reduce((sum, item) =>

                  sum + (item.rating * item.percentage), 0) / 100) || 0

                  ? 'text-yellow-400 fill-yellow-400'

                  : 'text-gray-600'

                  }`}

              />

            ))}

          </div>

        </div>

      </div>



      {/* Customer Growth Chart */}

      <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h3 className="text-lg font-semibold text-white">Customer Growth</h3>

            <p className="text-sm text-gray-400">New vs total customers over time</p>

          </div>

          <div className="flex items-center gap-2">

            <div className="flex items-center gap-1">

              <div className="w-3 h-3 rounded-full bg-blue-500"></div>

              <span className="text-xs text-gray-400">New Customers</span>

            </div>

            <div className="flex items-center gap-1">

              <div className="w-3 h-3 rounded-full bg-green-500"></div>

              <span className="text-xs text-gray-400">Total Customers</span>

            </div>

          </div>

        </div>

        <div className="h-[300px]">

          <Line

            data={customerGrowthData}

            options={{

              ...chartOptions,

              scales: {

                x: {

                  grid: {

                    color: 'rgba(55, 65, 81, 0.3)'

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

      </div>



      {/* Customer Segments and Journey */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h3 className="text-lg font-semibold text-white">Customer Segments</h3>

              <p className="text-sm text-gray-400">Distribution by customer value</p>

            </div>

            <div className="text-xs px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400">

              {customerData.customerSegments?.length || 0} segments

            </div>

          </div>

          <div className="h-[250px]">

            <Pie

              data={customerSegmentsData}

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

                        const segment = customerData.customerSegments?.find(s => s.segment === label);

                        return [

                          `${label}: ${value}%`,

                          `${formatNumber(segment?.customers || 0)} customers`,

                          `Avg spent: ${formatCurrency(segment?.avgSpent || 0)}`

                        ];

                      }

                    }

                  }

                }

              }}

            />

          </div>

          <div className="mt-4 space-y-2">

            {customerData.customerSegments?.map((segment, index) => (

              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 transition-colors">

                <div className="flex items-center gap-3">

                  <div className={`p-2 rounded-lg ${segment.segment === 'VIP' ? 'bg-yellow-500/10' :

                    segment.segment === 'Regular' ? 'bg-blue-500/10' :

                      'bg-green-500/10'

                    }`}>

                    {segment.segment === 'VIP' && <Crown className="w-4 h-4 text-yellow-400" />}

                    {segment.segment === 'Regular' && <Award className="w-4 h-4 text-blue-400" />}

                    {segment.segment === 'New' && <Users className="w-4 h-4 text-green-400" />}

                  </div>

                  <div>

                    <span className="font-medium">{segment.segment}</span>

                    <div className="text-xs text-gray-400">{formatNumber(segment.customers)} customers</div>

                  </div>

                </div>

                <div className="text-right">

                  <div className="font-bold">{segment.percentage}%</div>

                  <div className="text-xs text-gray-400">{formatCurrency(segment.avgSpent)} avg</div>

                </div>

              </div>

            ))}

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h3 className="text-lg font-semibold text-white">Customer Journey</h3>

              <p className="text-sm text-gray-400">Conversion through sales funnel</p>

            </div>

            <div className="text-xs px-3 py-1 rounded-full bg-purple-500/10 text-purple-400">

              {customerData.customerJourney?.length || 0} stages

            </div>

          </div>

          <div className="h-[250px]">

            <Bar

              data={customerJourneyData}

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

          <div className="mt-4 grid grid-cols-3 gap-3">

            {customerData.customerJourney?.slice(0, 3).map((stage, index) => (

              <div key={index} className="text-center p-3 rounded-lg bg-gray-800/30">

                <div className="text-xs text-gray-400">{stage.stage}</div>

                <div className="font-bold mt-1">{formatNumber(stage.customers)}</div>

                <div className="text-xs text-green-400">{stage.conversion}% conversion</div>

              </div>

            ))}

          </div>

        </div>

      </div>



      {/* Top Customers and Geographic Distribution */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6">

          <div className="flex items-center justify-between mb-6">

            <div>

              <h3 className="text-lg font-semibold text-white">Top Customers</h3>

              <p className="text-sm text-gray-400">Highest value customers</p>

            </div>

            <div className="text-xs px-3 py-1 rounded-full bg-blue-500/10 text-blue-400">

              {customerData.topCustomers?.length || 0} customers

            </div>

          </div>

          <div className="space-y-3">

            {customerData.topCustomers?.slice(0, 5).map((customer, index) => (

              <div

                key={index}

                className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-gray-800/30 to-transparent hover:from-gray-800/50 border border-gray-700/30 hover:border-blue-500/30 transition-all duration-300"

              >

                <div className="flex items-center gap-3">

                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${index === 0 ? 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20 text-yellow-400' :

                    index < 3 ? 'bg-gradient-to-br from-blue-500/20 to-cyan-500/20 text-blue-400' :

                      'bg-gradient-to-br from-green-500/20 to-emerald-500/20 text-green-400'

                    }`}>

                    {customer.name.charAt(0)}

                  </div>

                  <div>

                    <p className="font-medium">{customer.name}</p>

                    <div className="flex items-center gap-3 mt-1">

                      <div className="flex items-center gap-1 text-xs text-gray-400">

                        <Mail className="w-3 h-3" />

                        {customer.email.split('@')[0]}...

                      </div>

                      <span className={`text-xs px-2 py-1 rounded-full ${customer.segment === 'VIP' ? 'bg-yellow-500/10 text-yellow-400' :

                        customer.segment === 'Regular' ? 'bg-blue-500/10 text-blue-400' :

                          'bg-green-500/10 text-green-400'

                        }`}>

                        {customer.segment}

                      </span>

                    </div>

                  </div>

                </div>

                <div className="text-right">

                  <div className="font-bold text-lg">{formatCurrency(customer.totalSpent)}</div>

                  <div className="flex items-center gap-2 text-sm text-gray-400 justify-end">

                    <ShoppingCart className="w-4 h-4" />

                    {customer.orders} orders

                  </div>

                </div>

              </div>

            ))}

          </div>

          {customerData.topCustomers?.length > 5 && (

            <div className="mt-4 pt-4 border-t border-gray-700/30 text-center">

              <button className="text-sm text-blue-400 hover:text-blue-300 transition-colors">

                +{customerData.topCustomers.length - 5} more customers

              </button>

            </div>

          )}

        </div>





      </div>

    </div>

  );

};



export default CustomerAnalytics;
