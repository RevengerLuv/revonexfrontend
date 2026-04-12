import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Loader from '../components/contact/common/Loader';

const Admin = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loader />;
  }

  if (!user || (user.role !== 'admin' && user.role !== 'owner')) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          {user.role === 'owner' ? 'Owner Dashboard' : 'Admin Dashboard'}
        </h1>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Welcome, {user.name}!</h2>
          <p className="text-gray-600">
            You have {user.role === 'owner' ? 'owner' : 'admin'} access to manage the platform.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-800">Users</h3>
              <p className="text-2xl font-bold mt-2">0</p>
              <p className="text-sm text-blue-600">Manage platform users</p>
            </div>

            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-800">Stores</h3>
              <p className="text-2xl font-bold mt-2">0</p>
              <p className="text-sm text-green-600">Manage all stores</p>
            </div>

            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-800">Orders</h3>
              <p className="text-2xl font-bold mt-2">0</p>
              <p className="text-sm text-purple-600">View all orders</p>
            </div>

            <div className="bg-orange-50 p-4 rounded-lg cursor-pointer transition hover:bg-orange-100" onClick={() => window.location.href = '/owner/ads'}>
              <h3 className="font-semibold text-orange-800">Ad Requests</h3>
              <p className="text-2xl font-bold mt-2">0</p>
              <p className="text-sm text-orange-600">Manage ad campaigns</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
