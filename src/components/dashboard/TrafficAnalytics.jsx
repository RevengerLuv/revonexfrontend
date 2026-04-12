// components/dashboard/TrafficAnalytics.jsx - Updated with Real Data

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

  Eye, Users, Globe, TrendingUp, TrendingDown,

  MousePointer, Clock, Smartphone, Monitor, Tablet,

  Search, Share2, ExternalLink, Target, Zap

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



const TrafficAnalytics = ({ store }) => {

  const [timeRange, setTimeRange] = useState('7d');

  const [loading, setLoading] = useState(true);

  const [trafficData, setTrafficData] = useState({

    totalVisitors: 0,

    uniqueVisitors: 0,

    pageViews: 0,

    bounceRate: 0,

    avgSessionDuration: 0,

    trafficSources: [],

    visitorTrend: [],

    topPages: [],

    deviceBreakdown: [],

    geographicData: [],

    conversionRate: 0

  });



  useEffect(() => {

    if (store?._id) {

      fetchTrafficAnalytics();

    }

  }, [store, timeRange]);



  // In TrafficAnalytics.jsx - Update the fetchTrafficAnalytics function

  const fetchTrafficAnalytics = async () => {

    setLoading(true);

    try {

      const response = await api.get(`/api/analytics/traffic/${store._id}?range=${timeRange}`);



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

      // Case 3: No success field but has expected traffic data

      else if (response.data &&

        (response.data.totalVisitors !== undefined ||

          response.data.visitorTrend !== undefined)) {

        analyticsData = response.data;

      }



      if (analyticsData) {

        setTrafficData(analyticsData);

      } else {

        console.warn('❌ Traffic analytics API returned without valid data:', response.data);

        toast.error('Traffic analytics not available');

        setTrafficData({

          totalVisitors: 0,

          uniqueVisitors: 0,

          pageViews: 0,

          bounceRate: 0,

          avgSessionDuration: 0,

          trafficSources: [],

          visitorTrend: [],

          topPages: [],

          deviceBreakdown: [],

          geographicData: [],

          conversionRate: 0

        });

      }

    } catch (error) {

      console.error("❌ Traffic analytics API error:", error);



      setTrafficData({

        totalVisitors: 0,

        uniqueVisitors: 0,

        pageViews: 0,

        bounceRate: 0,

        avgSessionDuration: 0,

        trafficSources: [],

        visitorTrend: [],

        topPages: [],

        deviceBreakdown: [],

        geographicData: [],

        conversionRate: 0

      });

    } finally {

      setLoading(false);

    }

  };



  const generateMockTrafficData = () => {



  };



  const formatDuration = (seconds) => {

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;

  };



  const formatNumber = (num) => {

    return new Intl.NumberFormat('en-US').format(num || 0);

  };



  const visitorTrendData = {

    labels: trafficData.visitorTrend?.map(item => {

      const date = new Date(item.date);

      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    }) || [],

    datasets: [

      {

        label: 'Visitors',

        data: trafficData.visitorTrend?.map(item => item.visitors) || [],

        borderColor: 'rgb(59, 130, 246)',

        backgroundColor: 'rgba(59, 130, 246, 0.1)',

        borderWidth: 3,

        tension: 0.4,

        fill: true,

        pointRadius: 4,

        pointHoverRadius: 8

      },

      {

        label: 'Page Views',

        data: trafficData.visitorTrend?.map(item => item.pageViews) || [],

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



  const trafficSourcesData = {

    labels: trafficData.trafficSources?.map(item => item.source) || [],

    datasets: [

      {

        data: trafficData.trafficSources?.map(item => item.percentage) || [],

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



  const deviceBreakdownData = {

    labels: trafficData.deviceBreakdown?.map(item => item.device) || [],

    datasets: [

      {

        label: 'Users',

        data: trafficData.deviceBreakdown?.map(item => item.percentage) || [],

        backgroundColor: [

          'rgba(59, 130, 246, 0.8)',

          'rgba(16, 185, 129, 0.8)',

          'rgba(245, 158, 11, 0.8)'

        ],

        borderColor: [

          'rgb(59, 130, 246)',

          'rgb(16, 185, 129)',

          'rgb(245, 158, 11)'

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

          <div className="w-16 h-16 border-4 border-blue-600/20 rounded-full"></div>

          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>

        </div>

        <p className="text-gray-400 mt-4">Loading traffic analytics...</p>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

        <div>

          <h2 className="text-2xl font-bold text-white">Traffic Analytics</h2>

          <p className="text-gray-400 text-sm">Monitor your store traffic and visitor behavior</p>

        </div>

        <div className="flex gap-2">

          {['7d', '30d', '90d'].map(range => (

            <button

              key={range}

              onClick={() => setTimeRange(range)}

              className={`px-4 py-2 rounded-lg transition-all duration-200 font-medium ${timeRange === range

                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'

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

              <p className="text-sm text-gray-400">Total Visitors</p>

              <p className="text-2xl font-bold mt-1">{formatNumber(trafficData.totalVisitors)}</p>

            </div>

            <div className="p-3 rounded-xl bg-blue-500/10">

              <Eye className="w-6 h-6 text-blue-400" />

            </div>

          </div>

          <div className="mt-4 flex items-center gap-1 text-sm">

            <TrendingUp className="w-4 h-4 text-gray-400" />

            <span className="text-gray-400">Tracking active</span>

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-green-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Unique Visitors</p>

              <p className="text-2xl font-bold mt-1">{formatNumber(trafficData.uniqueVisitors)}</p>

            </div>

            <div className="p-3 rounded-xl bg-green-500/10">

              <Users className="w-6 h-6 text-green-400" />

            </div>

          </div>

          <div className="mt-4">

            <div className="w-full bg-gray-700/50 rounded-full h-2">

              <div

                className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"

                style={{ width: `${(trafficData.uniqueVisitors / trafficData.totalVisitors) * 100}%` }}

              ></div>

            </div>

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-purple-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Page Views</p>

              <p className="text-2xl font-bold mt-1">{formatNumber(trafficData.pageViews)}</p>

            </div>

            <div className="p-3 rounded-xl bg-purple-500/10">

              <MousePointer className="w-6 h-6 text-purple-400" />

            </div>

          </div>

          <div className="mt-4 text-sm text-gray-400">

            Avg. {Math.round(trafficData.pageViews / trafficData.totalVisitors)} pages/visit

          </div>

        </div>



        <div className="bg-gradient-to-br from-gray-900/30 to-gray-800/30 backdrop-blur-sm border border-gray-700/50 rounded-xl p-5 hover:border-yellow-500/50 transition-all duration-300">

          <div className="flex items-center justify-between">

            <div>

              <p className="text-sm text-gray-400">Avg Session</p>

              <p className="text-2xl font-bold mt-1">{formatDuration(trafficData.avgSessionDuration)}</p>

            </div>

            <div className="p-3 rounded-xl bg-yellow-500/10">

              <Clock className="w-6 h-6 text-yellow-400" />

            </div>

          </div>

          <div className="mt-4 text-sm text-gray-400 flex items-center gap-2">

            <Target className="w-4 h-4" />

            {trafficData.conversionRate.toFixed(1)}% conversion

          </div>

        </div>

      </div>



      {/* Top Pages and Geographic Data */}



    </div>

  );

};



export default TrafficAnalytics;
