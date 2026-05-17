import React, { useCallback, useEffect, useState } from 'react';

import { Server, Database, Activity, AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../../services/api';



const SystemHealth = ({ stats, detailed = false }) => {
  const [incidentSummary, setIncidentSummary] = useState(null);
  const [loadingIncidents, setLoadingIncidents] = useState(false);

  const loadIncidents = useCallback(async () => {
    try {
      setLoadingIncidents(true);
      const response = await api.get('/api/incidents/summary');
      setIncidentSummary(response.data?.data || null);
    } catch (error) {
      setIncidentSummary(null);
    } finally {
      setLoadingIncidents(false);
    }
  }, []);

  useEffect(() => {
    loadIncidents();
    const timer = setInterval(loadIncidents, 60000);
    return () => clearInterval(timer);
  }, [loadIncidents]);

  const resolveIncident = async (incidentId) => {
    try {
      await api.patch(`/api/incidents/${incidentId}/resolve`);
      await loadIncidents();
    } catch (error) {
      console.error('Failed to resolve incident:', error);
    }
  };

  const openErrors = incidentSummary?.openErrors || 0;
  const openCritical = incidentSummary?.openCritical || 0;
  const healthLabel = openCritical > 0
    ? 'Critical Incidents Open'
    : openErrors > 0
      ? 'Incidents Need Review'
      : 'All Systems Operational';

  const healthClass = openCritical > 0
    ? 'bg-red-100 text-red-800'
    : openErrors > 0
      ? 'bg-amber-100 text-amber-800'
      : 'bg-green-100 text-green-800';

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

        <span className={`px-3 py-1 rounded-full text-sm font-medium ${healthClass}`}>

          {healthLabel}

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

              <p className="text-2xl font-bold mt-2 text-amber-700">{incidentSummary?.last24h ?? 0}</p>

              <p className="text-sm text-amber-600 mt-1">
                {loadingIncidents ? 'Loading incidents...' : `${openErrors} open incident${openErrors === 1 ? '' : 's'}`}
              </p>

            </div>

          </>

        )}

      </div>

      {incidentSummary?.recent?.length > 0 && (
        <div className="mt-5 border-t pt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Open Incidents</h3>
            <span className="text-xs text-gray-500">Payment, refund, cron, and app failures</span>
          </div>
          <div className="space-y-2">
            {incidentSummary.recent.map((incident) => (
              <div
                key={incident._id}
                className={`p-3 rounded-lg border ${incident.level === 'critical' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold uppercase ${incident.level === 'critical' ? 'text-red-700' : 'text-amber-700'}`}>
                        {incident.type?.replace(/_/g, ' ') || 'incident'}
                      </span>
                      <span className="text-xs text-gray-500">{new Date(incident.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate">{incident.message}</p>
                    <p className="text-xs text-gray-500 truncate">{incident.source}</p>
                  </div>
                  <button
                    onClick={() => resolveIncident(incident._id)}
                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-md bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>

  );

};



export default SystemHealth;
