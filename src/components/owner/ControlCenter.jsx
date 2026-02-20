// [file name]: ControlCenter.jsx
import React, { useState, useEffect } from 'react';
import {
  Terminal, Database, Server, Zap, Lock, Unlock,
  Play, Pause, Power, Shield, AlertTriangle, Cpu,
  Globe, RefreshCw, Users, Store, DollarSign, Settings,
  Wifi, WifiOff, CheckCircle, XCircle, Activity,
  ShieldCheck, ShieldOff, Eye, Edit, Trash2, Ban
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ControlCenter = ({ webSocket }) => {
  const [systemStatus, setSystemStatus] = useState({
    api: 'online',
    database: 'online',
    websocket: 'connected',
    redis: 'online',
    uptime: '7d 14h',
    memory: '64%',
    cpu: '28%'
  });

  const [commands, setCommands] = useState([
    { id: 1, name: 'Clear Cache', command: 'cache:clear', description: 'Clear all system caches' },
    { id: 2, name: 'Backup Database', command: 'db:backup', description: 'Create database backup' },
    { id: 3, name: 'Queue Restart', command: 'queue:restart', description: 'Restart job queue workers' },
    { id: 4, name: 'Update Stats', command: 'stats:update', description: 'Update platform statistics' },
    { id: 5, name: 'Send Test Alert', command: 'alert:test', description: 'Send test notification' },
  ]);

  const [activeCommands, setActiveCommands] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [customCommand, setCustomCommand] = useState('');

  const executeCommand = async (command) => {
    if (!webSocket || webSocket.readyState !== WebSocket.OPEN) {
      toast.error('WebSocket not connected');
      return;
    }

    const requestId = Date.now().toString();
    const commandData = {
      type: 'command',
      command: command.command || command,
      requestId,
      payload: {}
    };

    setActiveCommands(prev => [...prev, { ...commandData, status: 'executing' }]);

    try {
      webSocket.send(JSON.stringify(commandData));
      
      // Simulate execution for now
      setTimeout(() => {
        const result = {
          success: true,
          command: command.command || command,
          output: `Command executed successfully at ${new Date().toLocaleTimeString()}`,
          timestamp: new Date().toISOString()
        };
        
        setCommandHistory(prev => [{ ...result, id: requestId }, ...prev.slice(0, 19)]);
        setActiveCommands(prev => prev.filter(cmd => cmd.requestId !== requestId));
        
        toast.success(`Command "${command.name || command}" executed`);
      }, 1000);

    } catch (error) {
      console.error('Command execution error:', error);
      setActiveCommands(prev => prev.filter(cmd => cmd.requestId !== requestId));
      toast.error('Command execution failed');
    }
  };

  const forceLogoutUser = async (userId) => {
    if (!webSocket) {
      toast.error('WebSocket not connected');
      return;
    }

    try {
      webSocket.send(JSON.stringify({
        type: 'broadcast',
        event: 'force_logout',
        data: { userId },
        timestamp: new Date().toISOString()
      }));
      
      toast.success('Force logout command sent');
    } catch (error) {
      console.error('Force logout error:', error);
      toast.error('Failed to send logout command');
    }
  };

  const broadcastMessage = async (type, message) => {
    if (!webSocket) {
      toast.error('WebSocket not connected');
      return;
    }

    try {
      webSocket.send(JSON.stringify({
        type: 'broadcast',
        event: type,
        data: { message },
        timestamp: new Date().toISOString()
      }));
      
      toast.success(`${type} broadcast sent`);
    } catch (error) {
      console.error('Broadcast error:', error);
      toast.error('Broadcast failed');
    }
  };

  const restartServices = async (service) => {
    if (!webSocket) {
      toast.error('WebSocket not connected');
      return;
    }

    const confirm = window.confirm(`Are you sure you want to restart ${service}?`);
    if (!confirm) return;

    try {
      webSocket.send(JSON.stringify({
        type: 'command',
        command: 'service:restart',
        payload: { service },
        timestamp: new Date().toISOString()
      }));
      
      toast.success(`${service} restart initiated`);
    } catch (error) {
      console.error('Service restart error:', error);
      toast.error('Service restart failed');
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
              <Terminal className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Master Control Center</h2>
              <p className="text-sm text-gray-500">
                Execute commands, manage services, and control platform
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => toast.success('All systems check initiated')}
              className="px-3 py-1 bg-green-100 text-green-700 rounded-lg flex items-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm font-medium">System Check</span>
            </button>
          </div>
        </div>
        
        {/* System Status Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatusCard
            icon={Server}
            label="API Server"
            status={systemStatus.api}
            color="blue"
            onRestart={() => restartServices('api')}
          />
          <StatusCard
            icon={Database}
            label="Database"
            status={systemStatus.database}
            color="green"
          />
          <StatusCard
            icon={Wifi}
            label="WebSocket"
            status={systemStatus.websocket}
            color="purple"
          />
          <StatusCard
            icon={Cpu}
            label="System"
            status={`CPU: ${systemStatus.cpu} | MEM: ${systemStatus.memory}`}
            color="orange"
          />
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
        {/* Left Column - Commands */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Terminal className="w-5 h-5 mr-2" />
              System Commands
            </h3>
            
            <div className="space-y-3">
              {commands.map(cmd => (
                <CommandCard
                  key={cmd.id}
                  command={cmd}
                  onExecute={() => executeCommand(cmd)}
                  isExecuting={activeCommands.some(ac => ac.command === cmd.command)}
                />
              ))}
            </div>
            
            {/* Custom Command */}
            <div className="mt-6">
              <h4 className="text-sm font-medium mb-2">Custom Command</h4>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customCommand}
                  onChange={(e) => setCustomCommand(e.target.value)}
                  placeholder="Enter command..."
                  className="flex-1 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  onClick={() => {
                    if (customCommand.trim()) {
                      executeCommand(customCommand);
                      setCustomCommand('');
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Execute
                </button>
              </div>
            </div>
          </div>
          
          {/* Quick Actions */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Zap className="w-5 h-5 mr-2" />
              Quick Actions
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              <QuickActionButton
                icon={Users}
                label="Force Logout All"
                color="red"
                onClick={() => {
                  if (window.confirm('Force logout all users?')) {
                    broadcastMessage('force_logout_all', 'Platform maintenance');
                  }
                }}
              />
              <QuickActionButton
                icon={RefreshCw}
                label="Refresh Cache"
                color="blue"
                onClick={() => executeCommand({ command: 'cache:clear', name: 'Clear Cache' })}
              />
              <QuickActionButton
                icon={Database}
                label="Backup Now"
                color="green"
                onClick={() => executeCommand({ command: 'db:backup', name: 'Backup Database' })}
              />
              <QuickActionButton
                icon={AlertTriangle}
                label="Test Alert"
                color="yellow"
                onClick={() => executeCommand({ command: 'alert:test', name: 'Send Test Alert' })}
              />
            </div>
          </div>
        </div>
        
        {/* Right Column - Command History & System Info */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2" />
              Command History
            </h3>
            
            <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
              {commandHistory.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No commands executed yet</p>
              ) : (
                <div className="space-y-3">
                  {commandHistory.map(cmd => (
                    <div key={cmd.id} className="bg-white rounded-lg p-3 border">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-mono text-sm">{cmd.command}</p>
                          <p className="text-xs text-gray-500 mt-1">{cmd.output}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${cmd.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                          {cmd.success ? 'Success' : 'Failed'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(cmd.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* Active Commands */}
          {activeCommands.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                Active Commands
              </h3>
              
              <div className="space-y-2">
                {activeCommands.map(cmd => (
                  <div key={cmd.requestId} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-sm">{cmd.command}</p>
                      <span className="animate-pulse text-blue-600">Executing...</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* System Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Cpu className="w-5 h-5 mr-2" />
              System Information
            </h3>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-2">
                <InfoRow label="Uptime" value={systemStatus.uptime} />
                <InfoRow label="Memory Usage" value={systemStatus.memory} />
                <InfoRow label="CPU Usage" value={systemStatus.cpu} />
                <InfoRow label="Connected Clients" value={webSocket?.readyState === 1 ? 'Connected' : 'Disconnected'} />
                <InfoRow label="Last Backup" value="2 hours ago" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Sub-components
const StatusCard = ({ icon: Icon, label, status, color, onRestart }) => {
  const isOnline = status === 'online' || status === 'connected';
  
  return (
    <div className={`p-4 rounded-lg border ${isOnline ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${isOnline ? 'bg-green-100' : 'bg-red-100'}`}>
            <Icon className={`w-5 h-5 ${isOnline ? 'text-green-600' : 'text-red-600'}`} />
          </div>
          <div>
            <p className="font-medium">{label}</p>
            <p className="text-sm text-gray-600">{status}</p>
          </div>
        </div>
        {onRestart && (
          <button
            onClick={onRestart}
            className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded"
            title="Restart Service"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

const CommandCard = ({ command, onExecute, isExecuting }) => {
  return (
    <div className="border rounded-lg p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="font-medium">{command.name}</p>
          <p className="text-sm text-gray-500 mt-1">{command.description}</p>
          <p className="font-mono text-xs mt-2 text-gray-400">{command.command}</p>
        </div>
        <button
          onClick={onExecute}
          disabled={isExecuting}
          className={`px-3 py-1 rounded-lg flex items-center space-x-2 ${isExecuting ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
        >
          {isExecuting ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Terminal className="w-4 h-4" />
          )}
          <span className="text-sm font-medium">
            {isExecuting ? 'Executing...' : 'Execute'}
          </span>
        </button>
      </div>
    </div>
  );
};

const QuickActionButton = ({ icon: Icon, label, color, onClick }) => {
  const colorClasses = {
    red: 'bg-red-100 text-red-700 hover:bg-red-200',
    blue: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    green: 'bg-green-100 text-green-700 hover:bg-green-200',
    yellow: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200',
    purple: 'bg-purple-100 text-purple-700 hover:bg-purple-200',
  };
  
  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-lg flex flex-col items-center justify-center ${colorClasses[color]}`}
    >
      <Icon className="w-5 h-5 mb-2" />
      <span className="text-xs font-medium text-center">{label}</span>
    </button>
  );
};

const InfoRow = ({ label, value }) => {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-sm text-gray-600">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
};

export default ControlCenter;