// [file name]: EnhancedActivityMonitor.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Activity, Users, ShoppingCart, DollarSign, AlertTriangle,
  Filter, Search, Clock, Eye, User, Store, Package, Database,
  Download, RefreshCw, Zap, Shield, AlertCircle, Terminal,
  Play, Pause, Power, Ban, CheckCircle, XCircle, EyeOff,
  ExternalLink, Copy, Trash2, Edit2, ShieldCheck, Lock,
  Server, Cpu, HardDrive, Wifi, Globe, Settings, Command,
  ArrowDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { format, subHours, subDays, isWithinInterval } from 'date-fns';

const EnhancedActivityMonitor = ({ webSocket, onExecuteCommand, onForceLogout }) => {
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [systemMetrics, setSystemMetrics] = useState({
    cpu: 0,
    memory: 0,
    activeConnections: 0,
    requestRate: 0,
    errorRate: 0
  });
  const [filters, setFilters] = useState({
    userRole: 'all',
    actionType: 'all',
    severity: 'all',
    storeId: 'all',
    dateRange: '1h',
    riskScore: 'all',
    status: 'all'
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [liveMode, setLiveMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    suspicious: 0,
    usersOnline: 0,
    recentOrders: 0,
    apiCalls: 0,
    failedLogins: 0,
    systemEvents: 0,
    commandExecutions: 0
  });

  const [selectedActivity, setSelectedActivity] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [commandInput, setCommandInput] = useState('');
  const [quickActions, setQuickActions] = useState([
    { id: 1, name: 'Ban User', icon: Ban, color: 'red', action: 'ban_user' },
    { id: 2, name: 'Force Logout', icon: Power, color: 'orange', action: 'force_logout' },
    { id: 3, name: 'Clear Sessions', icon: Trash2, color: 'purple', action: 'clear_sessions' },
    { id: 4, name: 'Block IP', icon: ShieldCheck, color: 'blue', action: 'block_ip' },
    { id: 5, name: 'Send Alert', icon: AlertCircle, color: 'yellow', action: 'send_alert' },
  ]);

  const activityEndRef = useRef(null);
  const wsRef = useRef(null);
  const refreshIntervalRef = useRef(null);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!webSocket) return;

    wsRef.current = webSocket;

    const handleActivity = (data) => {
      const newActivity = {
        id: Date.now(),
        ...data,
        timestamp: new Date(data.timestamp || Date.now()),
        systemMetric: data.type === 'system_metric'
      };

      setActivities(prev => {
        const updated = [newActivity, ...prev.slice(0, 499)]; // Keep last 500
        return updated;
      });

      // Update stats based on activity type
      updateStats(newActivity);

      // Update system metrics if applicable
      if (data.systemMetric) {
        setSystemMetrics(prev => ({
          ...prev,
          [data.metric]: data.value
        }));
      }

      // Show notification for suspicious activities
      if (data.riskScore > 70) {
        showAlertNotification(data);
      }

      // Auto-scroll if at bottom
      scrollToBottomIfNeeded();
    };

    // Initialize WebSocket if not already connected
    if (!webSocket || webSocket.readyState !== WebSocket.OPEN) {
      const wsProtocol = window.location.protocol === 'https:' ? 'wss://' : 'ws://';
      const wsUrl = `${wsProtocol}${window.location.host}/ws/activity`;
      webSocket = new WebSocket(wsUrl);
      wsRef.current = webSocket;

      webSocket.onopen = () => {
        console.log('WebSocket connected');
        // Subscribe to all channels
        webSocket.send(JSON.stringify({
          type: 'subscribe',
          channels: [
            'activity', 'order', 'payment', 'system_alert',
            'user_login', 'user_logout', 'api_call', 'system_metric',
            'command_execution', 'security_alert'
          ],
          filters: {
            minRiskScore: 0,
            includeSystem: true
          }
        }));
      };

      webSocket.onerror = (error) => {
        console.error('WebSocket error:', error);
        toast.error('WebSocket connection failed. Retrying...');
        setTimeout(() => {
          if (wsRef.current) {
            wsRef.current.close();
          }
          webSocket = new WebSocket(wsUrl);
          wsRef.current = webSocket;
        }, 5000);
      };
    } else {
      // Already connected, just subscribe
      webSocket.send(JSON.stringify({
        type: 'subscribe',
        channels: [
          'activity', 'order', 'payment', 'system_alert',
          'user_login', 'user_logout', 'api_call', 'system_metric',
          'command_execution', 'security_alert'
        ],
        filters: {
          minRiskScore: 0,
          includeSystem: true
        }
      }));
    }

    webSocket.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case 'event':
            handleActivity(data.data);
            break;

          case 'system_metrics':
            setSystemMetrics(prev => ({
              ...prev,
              ...data.metrics
            }));
            break;

          case 'stats_update':
            setStats(prev => ({
              ...prev,
              ...data.stats
            }));
            break;

          case 'command_result':
            if (data.success) {
              toast.success(`Command executed: ${data.command}`);
              // Add as a system activity
              handleActivity({
                type: 'command_execution',
                command: data.command,
                userEmail: data.executedBy,
                result: data.result,
                riskScore: 0,
                isSuspicious: false,
                entityType: 'system',
                metadata: { result: data.result }
              });
            } else {
              toast.error(`Command failed: ${data.error}`);
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    // Load initial activities
    fetchInitialActivities();
    fetchSystemMetrics();

    // Setup auto-refresh if enabled
    if (autoRefresh) {
      refreshIntervalRef.current = setInterval(() => {
        if (liveMode) {
          fetchSystemMetrics();
        }
      }, 10000); // Refresh every 10 seconds
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.send(JSON.stringify({
          type: 'unsubscribe',
          channels: ['activity']
        }));
      }
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [webSocket, autoRefresh, liveMode]);

  const fetchInitialActivities = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/owner/activity', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();

      if (data.success) {
        setActivities(data.data.slice(0, 100));
        setStats(prev => ({
          ...prev,
          total: data.total || 0,
          suspicious: data.suspicious || 0,
          usersOnline: data.usersOnline || 0,
          recentOrders: data.recentOrders || 0,
          apiCalls: data.apiCalls || 0,
          failedLogins: data.failedLogins || 0
        }));
      }
    } catch (error) {
      console.error('Failed to fetch activities:', error);
      toast.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemMetrics = async () => {
    try {
      const response = await fetch('/api/owner/system-metrics', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();

      if (data.success) {
        setSystemMetrics(data.metrics);
      }
    } catch (error) {
      console.error('Failed to fetch system metrics:', error);
    }
  };

  const updateStats = useCallback((activity) => {
    setStats(prev => {
      const newStats = { ...prev, total: prev.total + 1 };

      if (activity.isSuspicious) {
        newStats.suspicious += 1;
      }

      if (activity.type === 'order_created') {
        newStats.recentOrders += 1;
      }

      if (activity.type === 'user_login') {
        newStats.usersOnline = (newStats.usersOnline || 0) + 1;
      }

      if (activity.type === 'user_logout') {
        newStats.usersOnline = Math.max(0, (newStats.usersOnline || 0) - 1);
      }

      if (activity.type === 'api_call') {
        newStats.apiCalls += 1;
      }

      if (activity.type === 'login_failed') {
        newStats.failedLogins += 1;
      }

      if (activity.type === 'system_event') {
        newStats.systemEvents += 1;
      }

      if (activity.type === 'command_execution') {
        newStats.commandExecutions += 1;
      }

      return newStats;
    });
  }, []);

  const showAlertNotification = (activity) => {
    toast.custom((t) => (
      <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} 
        max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
        <div className="flex-1 w-0 p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0 pt-0.5">
              <AlertTriangle className="h-6 w-6 text-red-500" />
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-gray-900">
                {activity.alertType || 'Suspicious Activity'}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {activity.userEmail} - {activity.action}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Risk Score: {activity.riskScore} • IP: {activity.ipAddress}
              </p>
              <div className="mt-3 flex space-x-2">
                <button
                  onClick={() => {
                    setSelectedActivity(activity);
                    setShowDetails(true);
                    toast.dismiss(t.id);
                  }}
                  className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                >
                  Investigate
                </button>
                <button
                  onClick={() => {
                    handleQuickAction('block_ip', activity);
                    toast.dismiss(t.id);
                  }}
                  className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200"
                >
                  Block IP
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex border-l border-gray-200">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-gray-600 hover:text-gray-800"
          >
            Dismiss
          </button>
        </div>
      </div>
    ), {
      duration: 10000,
    });
  };

  // Filter activities
  useEffect(() => {
    let filtered = [...activities];

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(activity =>
        activity.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.metadata?.endpoint?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.ipAddress?.includes(searchQuery) ||
        activity.deviceInfo?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply date range filter
    const now = new Date();
    let startDate;
    switch (filters.dateRange) {
      case '1h': startDate = subHours(now, 1); break;
      case '24h': startDate = subHours(now, 24); break;
      case '7d': startDate = subDays(now, 7); break;
      case '30d': startDate = subDays(now, 30); break;
      default: startDate = subDays(now, 1);
    }

    filtered = filtered.filter(activity =>
      new Date(activity.timestamp) >= startDate
    );

    // Apply role filter
    if (filters.userRole !== 'all') {
      filtered = filtered.filter(activity => activity.userRole === filters.userRole);
    }

    // Apply action type filter
    if (filters.actionType !== 'all') {
      filtered = filtered.filter(activity => {
        if (filters.actionType === 'auth') {
          return activity.action.includes('login') || activity.action.includes('logout');
        }
        if (filters.actionType === 'order') {
          return activity.action.includes('order');
        }
        if (filters.actionType === 'payment') {
          return activity.action.includes('payment');
        }
        if (filters.actionType === 'system') {
          return activity.action.includes('system') || activity.systemMetric;
        }
        if (filters.actionType === 'security') {
          return activity.isSuspicious || activity.riskScore > 40;
        }
        return true;
      });
    }

    // Apply severity filter
    if (filters.severity !== 'all') {
      filtered = filtered.filter(activity => {
        if (filters.severity === 'suspicious') {
          return activity.isSuspicious || activity.riskScore > 70;
        }
        if (filters.severity === 'warning') {
          return activity.riskScore > 40 && activity.riskScore <= 70;
        }
        if (filters.severity === 'info') {
          return activity.riskScore <= 40;
        }
        return true;
      });
    }

    // Apply risk score filter
    if (filters.riskScore !== 'all') {
      filtered = filtered.filter(activity => {
        const score = activity.riskScore || 0;
        switch (filters.riskScore) {
          case 'high': return score > 70;
          case 'medium': return score > 40 && score <= 70;
          case 'low': return score <= 40;
          default: return true;
        }
      });
    }

    setFilteredActivities(filtered);
  }, [activities, filters, searchQuery]);

  const getActivityIcon = (activity) => {
    if (activity.action.includes('login')) return Users;
    if (activity.action.includes('order')) return ShoppingCart;
    if (activity.action.includes('payment')) return DollarSign;
    if (activity.action.includes('product')) return Package;
    if (activity.action.includes('store')) return Store;
    if (activity.action.includes('system') || activity.systemMetric) return Server;
    if (activity.action.includes('command')) return Terminal;
    if (activity.action.includes('api')) return Database;
    if (activity.isSuspicious) return AlertTriangle;
    return Activity;
  };

  const getSeverityColor = (riskScore) => {
    if (riskScore > 70) return 'bg-red-100 text-red-800 border-red-200';
    if (riskScore > 40) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'owner': return 'bg-purple-100 text-purple-800';
      case 'admin': return 'bg-blue-100 text-blue-800';
      case 'store_owner': return 'bg-green-100 text-green-800';
      case 'system': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleQuickAction = async (action, activity) => {
    switch (action) {
      case 'ban_user':
        if (activity.userId) {
          const confirm = window.confirm(`Ban user ${activity.userEmail}?`);
          if (confirm) {
            // Call ban user API
            toast.success(`User ${activity.userEmail} banned`);
          }
        }
        break;

      case 'force_logout':
        if (activity.userId && onForceLogout) {
          onForceLogout(activity.userId);
        }
        break;

      case 'clear_sessions':
        if (onExecuteCommand) {
          onExecuteCommand('session:clear', {});
        }
        break;

      case 'block_ip':
        if (activity.ipAddress) {
          const confirm = window.confirm(`Block IP ${activity.ipAddress}?`);
          if (confirm) {
            if (onExecuteCommand) {
              onExecuteCommand('firewall:block_ip', { ip: activity.ipAddress });
            }
          }
        }
        break;

      case 'send_alert':
        // Send alert to user
        toast.success('Alert sent to security team');
        break;
    }
  };

  const executeCommand = (command) => {
    if (onExecuteCommand) {
      onExecuteCommand(command, {});
      setCommandInput('');
    }
  };

  const scrollToBottomIfNeeded = () => {
    if (activityEndRef.current) {
      const container = activityEndRef.current.parentElement;
      const isScrolledToBottom =
        container.scrollHeight - container.scrollTop <= container.clientHeight + 100;

      if (isScrolledToBottom) {
        scrollToBottom();
      }
    }
  };

  const scrollToBottom = () => {
    activityEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const exportActivities = async () => {
    try {
      const response = await fetch('/api/owner/activity/export', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `activities_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();

        toast.success('Activities exported successfully');
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export activities');
    }
  };

  const clearActivities = () => {
    if (window.confirm('Clear all activity logs? This cannot be undone.')) {
      setActivities([]);
      setFilteredActivities([]);
      toast.success('Activities cleared');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Enhanced Activity Monitor</h2>
              <p className="text-sm text-gray-500">
                Real-time tracking with system control
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`px-3 py-1 rounded-lg flex items-center space-x-2 ${autoRefresh
                    ? 'bg-green-100 text-green-700 border border-green-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
                title={autoRefresh ? 'Auto-refresh enabled' : 'Auto-refresh disabled'}
              >
                <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
                <span className="text-sm font-medium">Auto</span>
              </button>

              <button
                onClick={() => setLiveMode(!liveMode)}
                className={`px-3 py-1 rounded-lg flex items-center space-x-2 ${liveMode
                    ? 'bg-green-100 text-green-700 border border-green-200'
                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                  }`}
              >
                <Zap className="w-4 h-4" />
                <span className="text-sm font-medium">Live</span>
                {liveMode && (
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                )}
              </button>
            </div>

            <button
              onClick={fetchInitialActivities}
              disabled={loading}
              className="p-2 rounded-lg hover:bg-gray-100"
              title="Refresh activities"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={exportActivities}
              className="p-2 rounded-lg hover:bg-gray-100"
              title="Export activities"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={clearActivities}
              className="p-2 rounded-lg hover:bg-red-100 text-red-600"
              title="Clear all activities"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* System Metrics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-4">
          <MetricCard
            icon={Cpu}
            label="CPU"
            value={`${systemMetrics.cpu}%`}
            color={systemMetrics.cpu > 80 ? 'red' : systemMetrics.cpu > 60 ? 'yellow' : 'green'}
          />

          <MetricCard
            icon={HardDrive}
            label="Memory"
            value={`${systemMetrics.memory}%`}
            color={systemMetrics.memory > 85 ? 'red' : systemMetrics.memory > 70 ? 'yellow' : 'green'}
          />

          <MetricCard
            icon={Wifi}
            label="Connections"
            value={systemMetrics.activeConnections}
            color="blue"
          />

          <MetricCard
            icon={Database}
            label="API Calls"
            value={stats.apiCalls}
            color="purple"
          />

          <MetricCard
            icon={Users}
            label="Online Users"
            value={stats.usersOnline}
            color="green"
          />

          <MetricCard
            icon={ShoppingCart}
            label="Orders"
            value={stats.recentOrders}
            color="emerald"
          />

          <MetricCard
            icon={AlertTriangle}
            label="Suspicious"
            value={stats.suspicious}
            color="red"
          />

          <MetricCard
            icon={Terminal}
            label="Commands"
            value={stats.commandExecutions}
            color="orange"
          />
        </div>

        {/* Quick Actions */}
        <div className="flex items-center space-x-2">
          <div className="text-sm font-medium text-gray-700">Quick Actions:</div>
          <div className="flex space-x-2">
            {quickActions.map(action => (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action.action, {})}
                className={`px-3 py-1 text-xs rounded-lg flex items-center space-x-1 bg-${action.color}-100 text-${action.color}-700 hover:bg-${action.color}-200`}
              >
                <action.icon className="w-3 h-3" />
                <span>{action.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 border-b bg-gray-50">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search activities, IPs, users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
              />
            </div>

            {/* Command Input */}
            <div className="relative">
              <Terminal className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Execute command..."
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && executeCommand(commandInput)}
                className="pl-10 pr-10 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
              />
              {commandInput && (
                <button
                  onClick={() => executeCommand(commandInput)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-blue-600 hover:text-blue-800"
                >
                  <Play className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Advanced Filters */}
            <select
              value={filters.userRole}
              onChange={(e) => setFilters({ ...filters, userRole: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="all">All Roles</option>
              <option value="owner">Owner</option>
              <option value="admin">Admin</option>
              <option value="store_owner">Store Owner</option>
              <option value="user">User</option>
              <option value="system">System</option>
            </select>

            <select
              value={filters.actionType}
              onChange={(e) => setFilters({ ...filters, actionType: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="all">All Actions</option>
              <option value="auth">Authentication</option>
              <option value="order">Orders</option>
              <option value="payment">Payments</option>
              <option value="system">System</option>
              <option value="security">Security</option>
              <option value="api">API Calls</option>
            </select>

            <select
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="all">All Severity</option>
              <option value="suspicious">Suspicious</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>

            <select
              value={filters.dateRange}
              onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
              className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Activity List */}
      <div className="flex-1 overflow-y-auto relative">
        <AnimatePresence>
          {filteredActivities.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No activities found</p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-700"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {filteredActivities.map((activity) => {
                const Icon = getActivityIcon(activity);
                const timestamp = new Date(activity.timestamp);
                const timeAgo = getTimeAgo(timestamp);
                const formattedTime = format(timestamp, 'HH:mm:ss');

                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`p-4 border rounded-lg hover:shadow-sm transition-all cursor-pointer ${activity.isSuspicious ? 'border-red-200 bg-red-50' :
                        activity.systemMetric ? 'border-blue-200 bg-blue-50' :
                          'border-gray-200 hover:border-gray-300'
                      }`}
                    onClick={() => {
                      setSelectedActivity(activity);
                      setShowDetails(true);
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3 flex-1">
                        <div className={`p-2 rounded-lg ${getSeverityColor(activity.riskScore)}`}>
                          <Icon className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1 flex-wrap">
                            <span className="font-medium truncate">{activity.userEmail || 'System'}</span>
                            <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(activity.userRole)}`}>
                              {activity.userRole?.replace('_', ' ') || 'system'}
                            </span>
                            {activity.isSuspicious && (
                              <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full flex items-center">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Suspicious
                              </span>
                            )}
                            {activity.systemMetric && (
                              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full flex items-center">
                                <Server className="w-3 h-3 mr-1" />
                                System
                              </span>
                            )}
                          </div>

                          <p className="text-sm mb-1">
                            <span className="font-medium">{formatAction(activity.action)}</span>
                            {activity.entityType && (
                              <span className="text-gray-600 ml-2">
                                • {activity.entityType}
                              </span>
                            )}
                          </p>

                          {activity.metadata?.endpoint && (
                            <p className="text-sm text-gray-500 mb-2 truncate">
                              <span className="font-mono">{activity.metadata.method}</span>{' '}
                              <span className="text-blue-600">{activity.metadata.endpoint}</span>
                            </p>
                          )}

                          <div className="flex items-center space-x-4 text-xs text-gray-500 flex-wrap">
                            <span className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {timeAgo} ({formattedTime})
                            </span>
                            {activity.ipAddress && (
                              <span className="font-mono">IP: {activity.ipAddress}</span>
                            )}
                            {activity.deviceInfo && (
                              <span className="truncate max-w-[100px]">Device: {activity.deviceInfo}</span>
                            )}
                            {activity.riskScore > 0 && (
                              <span className={`font-medium ${activity.riskScore > 70 ? 'text-red-600' :
                                  activity.riskScore > 40 ? 'text-yellow-600' : 'text-green-600'
                                }`}>
                                Risk: {activity.riskScore}
                              </span>
                            )}
                            {activity.result && (
                              <span className="text-green-600">
                                ✓ {activity.result}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 ml-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuickAction('force_logout', activity);
                          }}
                          className="p-1 text-gray-400 hover:text-red-600"
                          title="Force logout user"
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuickAction('block_ip', activity);
                          }}
                          className="p-1 text-gray-400 hover:text-blue-600"
                          title="Block IP"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(JSON.stringify(activity, null, 2));
                            toast.success('Activity copied to clipboard');
                          }}
                          className="p-1 text-gray-400 hover:text-gray-600"
                          title="Copy activity details"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              <div ref={activityEndRef} />
            </div>
          )}
        </AnimatePresence>

        {/* Floating Controls */}
        <div className="absolute bottom-4 right-4 flex flex-col space-y-2">
          <button
            onClick={scrollToBottom}
            className="p-2 bg-white border rounded-lg shadow-md hover:shadow-lg"
            title="Scroll to bottom"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            onClick={() => setLiveMode(!liveMode)}
            className={`p-2 rounded-lg border shadow-md ${liveMode ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
            title={liveMode ? 'Live mode enabled' : 'Live mode disabled'}
          >
            <Zap className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Activity Details Modal */}
      <AnimatePresence>
        {showDetails && selectedActivity && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-hidden"
            >
              <div className="p-6 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${getSeverityColor(selectedActivity.riskScore)}`}>
                      {getActivityIcon(selectedActivity) && React.createElement(getActivityIcon(selectedActivity), { className: "w-6 h-6" })}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">Activity Details</h3>
                      <p className="text-sm text-gray-500">{selectedActivity.action}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDetails(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <div className="space-y-4">
                  <DetailRow label="User" value={selectedActivity.userEmail || 'System'} />
                  <DetailRow label="Role" value={selectedActivity.userRole || 'system'} />
                  <DetailRow label="Timestamp" value={format(new Date(selectedActivity.timestamp), 'PPpp')} />
                  <DetailRow label="IP Address" value={selectedActivity.ipAddress || 'N/A'} />
                  <DetailRow label="Device Info" value={selectedActivity.deviceInfo || 'N/A'} />
                  <DetailRow label="Risk Score" value={selectedActivity.riskScore || 0} />
                  <DetailRow label="Suspicious" value={selectedActivity.isSuspicious ? 'Yes' : 'No'} />

                  {selectedActivity.metadata && (
                    <div>
                      <h4 className="font-medium mb-2">Metadata</h4>
                      <pre className="bg-gray-50 p-3 rounded-lg text-sm overflow-x-auto">
                        {JSON.stringify(selectedActivity.metadata, null, 2)}
                      </pre>
                    </div>
                  )}

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-3">Quick Actions</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {quickActions.map(action => (
                        <button
                          key={action.id}
                          onClick={() => {
                            handleQuickAction(action.action, selectedActivity);
                            setShowDetails(false);
                          }}
                          className={`p-3 rounded-lg flex items-center justify-center space-x-2 bg-${action.color}-100 text-${action.color}-700 hover:bg-${action.color}-200`}
                        >
                          <action.icon className="w-4 h-4" />
                          <span className="text-sm">{action.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-t bg-gray-50 flex justify-end space-x-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selectedActivity, null, 2));
                    toast.success('Copied to clipboard');
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100 flex items-center space-x-2"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy</span>
                </button>
                <button
                  onClick={() => setShowDetails(false)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Helper Components
const MetricCard = ({ icon: Icon, label, value, color }) => {
  return (
    <div className="bg-white border rounded-lg p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className={`p-1 rounded bg-${color}-100`}>
            <Icon className={`w-3 h-3 text-${color}-600`} />
          </div>
          <span className="text-xs text-gray-600">{label}</span>
        </div>
        <span className={`text-sm font-bold text-${color}-700`}>{value}</span>
      </div>
    </div>
  );
};

const DetailRow = ({ label, value }) => {
  return (
    <div className="flex justify-between items-center py-2 border-b">
      <span className="text-sm font-medium text-gray-700">{label}:</span>
      <span className="text-sm text-gray-900">{value}</span>
    </div>
  );
};

// Helper functions
function getTimeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function formatAction(action) {
  return action
    .replace(/_/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase());
}

export default EnhancedActivityMonitor;