// src/pages/InventoryPage.jsx

import React, { useState, useEffect } from 'react';

import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';

import InventoryManagement from '../components/InventoryManagement';

import { motion } from 'framer-motion';

import { Package, ArrowLeft, Store } from 'lucide-react';

import { toast } from 'react-hot-toast';

import axios from 'axios';



const InventoryPage = ({ selectedStore }) => {

  const { user } = useAuth();

  const navigate = useNavigate();

  const [store, setStore] = useState(selectedStore || null);

  const [loading, setLoading] = useState(!selectedStore);

  const [stores, setStores] = useState([]);



  useEffect(() => {
    if (selectedStore) {
      setStore(selectedStore);
      setLoading(false);
    } else {
      fetchUserStores();
    }
  }, [selectedStore]);



  const fetchUserStores = async () => {

    try {

      const token = localStorage.getItem('token');

      const response = await axios.get('https://revonex.store/api/user/stores', {

        headers: { Authorization: `Bearer ${token}` }

      });



      if (response.data.success && response.data.data.length > 0) {

        setStores(response.data.data);

        setStore(response.data.data[0]); // Select first store by default

      } else {

        toast.error('No stores found. Create a store first.');

        navigate('/create-store');

      }

    } catch (error) {

      console.error('Error fetching stores:', error);

      toast.error('Failed to load stores');

    } finally {

      setLoading(false);

    }

  };



  if (loading) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">

        <div className="text-center">

          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>

          <p className="mt-4 text-gray-400">Loading inventory...</p>

        </div>

      </div>

    );

  }



  if (!store) {

    return (

      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 p-6">

        <div className="max-w-4xl mx-auto">

          <button

            onClick={() => navigate('/dashboard')}

            className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"

          >

            <ArrowLeft className="w-4 h-4" />

            Back to Dashboard

          </button>



          <div className="text-center py-16">

            <Store className="w-24 h-24 mx-auto mb-6 text-gray-600" />

            <h1 className="text-2xl font-bold mb-2">No Store Found</h1>

            <p className="text-gray-400 mb-6">You need to create a store first to manage inventory</p>

            <button

              onClick={() => navigate('/create-store')}

              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90"

            >

              Create Store

            </button>

          </div>

        </div>

      </div>

    );

  }



  return (
    <div className={`${selectedStore ? '' : 'min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900'} p-6`}>

      <div className="max-w-7xl mx-auto">

        {/* Header */}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

          <div>

            {!selectedStore && (
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-gray-400 hover:text-white mb-4"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </button>
            )}



            <div className="flex items-center gap-4">

              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">

                <Package className="w-6 h-6" />

              </div>

              <div>

                <h1 className="text-2xl md:text-3xl text-gray-400 font-bold">Inventory Management</h1>

                <p className="text-gray-400">Manage digital product inventory for {store.storeName}</p>

              </div>

            </div>

          </div>



          {/* Store Selector */}

          {stores.length > 1 && (

            <div className="flex items-center gap-3">

              <span className="text-gray-400 text-sm">Store:</span>



              <select

                value={store._id}

                onChange={(e) => {

                  const selected = stores.find(s => s._id === e.target.value);

                  if (selected) setStore(selected);

                }}

                className="px-4 py-2 bg-red-800/50 border border-red-700/50 rounded-xl focus:outline-none focus:border-red-500/50"

              >



                {stores.map(s => (

                  <option key={s._id} value={s._id}>

                    {s.storeName}

                  </option>

                ))}

              </select>

            </div>

          )}

        </div>



        {/* Inventory Management Component */}

        <motion.div

          initial={{ opacity: 0, y: 20 }}

          animate={{ opacity: 1, y: 0 }}

          transition={{ duration: 0.5 }}

        >

          <InventoryManagement store={store} />

        </motion.div>

      </div>

    </div>

  );

};



export default InventoryPage;