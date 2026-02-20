import React from 'react';
import { Server, Database, Activity, AlertTriangle, CheckCircle } from 'lucide-react';

const SystemHealth = ({ stats, detailed = false }) => {
  const systemStatus = {
    database: 'healthy',
    api: 'healthy',
    memory: 'normal',
    uptime: '7 days'
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">System Health</h2>
        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
          All Systems Operational
        </span>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-green-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <Database className="w-5 h-5 text-green-600" />
            <span className="font-medium">Database</span>
          </div>
          <p className="text-2xl font-bold mt-2 text-green-700">Healthy</p>
          <p className="text-sm text-green-600 mt-1">Connected to MongoDB</p>
        </div>
        
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <Server className="w-5 h-5 text-blue-600" />
            <span className="font-medium">API Server</span>
          </div>
          <p className="text-2xl font-bold mt-2 text-blue-700">Healthy</p>
          <p className="text-sm text-blue-600 mt-1">Uptime: {systemStatus.uptime}</p>
        </div>
        
        {detailed && (
          <>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-purple-600" />
                <span className="font-medium">Memory Usage</span>
              </div>
              <p className="text-2xl font-bold mt-2 text-purple-700">Normal</p>
              <p className="text-sm text-purple-600 mt-1">64% of 2GB</p>
            </div>
            
            <div className="p-4 bg-amber-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span className="font-medium">Errors (24h)</span>
              </div>
              <p className="text-2xl font-bold mt-2 text-amber-700">2</p>
              <p className="text-sm text-amber-600 mt-1">Minor issues detected</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SystemHealth;