import React, { useState, useEffect } from 'react';

import api from '../../services/api';

import { getStoreUrl } from '../../utils/subdomain';

import {

  Search, Store as StoreIcon, CheckCircle, XCircle,

  ExternalLink, DollarSign, Package, Calendar,

  MoreVertical, Edit, Eye, Ban, RefreshCw, Trash2

} from 'lucide-react';

import { toast } from 'react-hot-toast';



const StoreManagement = () => {

  const [stores, setStores] = useState([]);

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');

  const [pagination, setPagination] = useState({

    page: 1,

    totalPages: 1,

    total: 0,

    limit: 20

  });



  // Mock data removed



  useEffect(() => {

    fetchStores(pagination.page);

  }, [pagination.page]);



  // StoreManagement.jsx - Update fetchStores function

  const fetchStores = async (page = 1) => {

    setLoading(true);

    try {

      const response = await api.get('/api/owner/simple-stores', {

        params: { page, limit: pagination.limit },

        timeout: 10000

      });



      // Check if response has data property

      if (response.data && response.data.success) {

        console.log('📊 Stores loaded:', response.data.data?.stores?.length || 0);

        setStores(response.data.data?.stores || []);

        setPagination(response.data.data?.pagination || {

          page: 1,

          totalPages: 1,

          total: response.data.data?.stores?.length || 0,

          limit: 20

        });

      } else {

        throw new Error(response.data?.message || 'Invalid response format');

      }

    } catch (error) {

      console.error('Error fetching stores:', error);



      toast.error('Failed to load stores');

      setStores([]);

    } finally {

      setLoading(false);

    }

  };



  const handleDeleteStore = async (storeId, storeName) => {

    if (!window.confirm(

      `⚠️ WARNING: This will PERMANENTLY delete "${storeName}" and ALL related data:\n\n` +

      `• All products in this store\n` +

      `• All orders for this store\n` +

      `• All withdrawals for this store\n` +

      `• All activity logs\n\n` +

      `This action CANNOT be undone!\n\nType the store name to confirm: ${storeName}`

    )) {

      return;

    }



    const confirmation = prompt(`Type the store name "${storeName}" to confirm deletion:`);

    if (confirmation !== storeName) {

      toast.error('Store name does not match. Deletion cancelled.');

      return;

    }



    try {

      setLoading(true);

      const response = await api.delete(`/api/owner/stores/${storeId}/permanent`);



      if (response.data.success) {

        toast.success(`Store "${storeName}" deleted successfully`);

        console.log('Deletion summary:', response.data.deletionSummary);



        // Notify other components/tabs about the update

        localStorage.setItem('store_updated', Date.now().toString());

        window.dispatchEvent(new Event('store-updated'));



        fetchStores(); // Refresh the list

      } else {

        toast.error(response.data.message || 'Failed to delete store');

      }

    } catch (error) {

      console.error('Delete store error:', error);

      toast.error(error.response?.data?.message || 'Failed to delete store');

    } finally {

      setLoading(false);

    }

  };





  // Rest of your component remains the same...

  const filteredStores = stores.filter(store =>

    store.storeName?.toLowerCase().includes(search.toLowerCase()) ||

    store.storeSlug?.toLowerCase().includes(search.toLowerCase()) ||

    store.contactEmail?.toLowerCase().includes(search.toLowerCase())

  );



  const getStatusBadge = (store) => {

    if (store.isBanned) {

      return <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">Banned</span>;

    }

    if (!store.isActive) {

      return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">Inactive</span>;

    }

    return <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Active</span>;

  };



  if (loading) {

    return (

      <div className="bg-white rounded-xl shadow-sm border p-8">

        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>

        <p className="text-center mt-4 text-gray-600">Loading stores...</p>

      </div>

    );

  }



  return (

    <div className="bg-white rounded-xl shadow-sm border">

      <div className="p-6 border-b">

        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">

          <div>

            <h2 className="text-xl font-bold">Store Management</h2>

            <p className="text-gray-500">Total Stores: {stores.length}</p>

          </div>



          <div className="flex items-center space-x-3">

            <div className="relative">

              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />

              <input

                type="text"

                placeholder="Search stores..."

                value={search}

                onChange={(e) => setSearch(e.target.value)}

                className="w-full md:w-64 pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"

              />

            </div>

            <button

              onClick={fetchStores}

              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg"

              title="Refresh"

            >

              <RefreshCw className="w-5 h-5" />

            </button>

          </div>

        </div>

      </div>



      <div className="p-6">

        {filteredStores.length === 0 ? (

          <div className="text-center py-8">

            <StoreIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />

            <p className="text-gray-500">No stores found</p>

          </div>

        ) : (

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {filteredStores.map(store => (

              <div key={store._id} className="border rounded-xl p-5 hover:shadow-md transition-shadow">

                <div className="flex items-start justify-between mb-4">

                  <div className="flex items-center space-x-3">

                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">

                      <StoreIcon className="w-6 h-6 text-white" />

                    </div>

                    <div>

                      <h3 className="font-bold text-lg">{store.storeName}</h3>

                      <p className="text-sm text-gray-500">/{store.storeSlug}</p>

                    </div>

                  </div>

                  {getStatusBadge(store)}

                </div>



                <div className="mb-4">

                  <p className="text-sm text-gray-600 mb-2">

                    <span className="font-medium">Owner:</span> {store.owner?.name || 'N/A'}

                  </p>

                  <p className="text-sm text-gray-600">

                    <span className="font-medium">Email:</span> {store.contactEmail}

                  </p>

                  <p className="text-sm text-gray-600 mt-2">

                    <span className="font-medium">Created:</span> {new Date(store.createdAt).toLocaleDateString()}

                  </p>



                  {/* Store stats */}

                  {store.stats && (

                    <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t">

                      <div className="text-center">

                        <div className="text-lg font-bold text-blue-600">{store.stats.totalOrders || 0}</div>

                        <div className="text-xs text-gray-500">Orders</div>

                      </div>

                      <div className="text-center">

                        <div className="text-lg font-bold text-green-600">

                          ${(store.stats.totalRevenue || 0).toLocaleString()}

                        </div>

                        <div className="text-xs text-gray-500">Revenue</div>

                      </div>

                      <div className="text-center">

                        <div className="text-lg font-bold text-purple-600">{store.stats.totalProducts || 0}</div>

                        <div className="text-xs text-gray-500">Products</div>

                      </div>

                    </div>

                  )}

                </div>



                <div className="flex items-center justify-between pt-4 border-t">

                  <div className="flex items-center space-x-2">

                    <a

                      href={getStoreUrl(store.storeSlug)}

                      target="_blank"

                      rel="noopener noreferrer"

                      className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"

                    >

                      View Store

                    </a>

                    <button

                      onClick={() => console.log('Edit store:', store._id)}

                      className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"

                    >

                      Edit

                    </button>

                    <button

                      onClick={() => handleDeleteStore(store._id, store.storeName)}

                      className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 flex items-center space-x-1"

                      title="Permanently delete store and all related data"

                    >

                      <Trash2 className="w-3 h-3" />

                      <span>Delete</span>

                    </button>

                  </div>

                  <div className="flex items-center space-x-1">

                    <button

                      onClick={() => window.open(getStoreUrl(store.storeSlug), '_blank')}

                      className="p-1 text-gray-600 hover:bg-gray-100 rounded"

                      title="Open in new tab"

                    >

                      <ExternalLink className="w-4 h-4" />

                    </button>

                    <button

                      onClick={() => console.log('More options:', store._id)}

                      className="p-1 text-gray-600 hover:bg-gray-100 rounded"

                    >

                      <MoreVertical className="w-4 h-4" />

                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}



        {/* Pagination */}

        {pagination.totalPages > 1 && (

          <div className="flex justify-between items-center mt-6 pt-6 border-t">

            <div className="text-sm text-gray-600">

              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}

              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}

              {pagination.total} stores

            </div>

            <div className="flex space-x-2">

              <button

                disabled={pagination.page === 1}

                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}

                className="px-3 py-1 text-sm border rounded disabled:opacity-50 hover:bg-gray-50"

              >

                Previous

              </button>

              <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded">

                {pagination.page} / {pagination.totalPages}

              </button>

              <button

                disabled={pagination.page === pagination.totalPages}

                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}

                className="px-3 py-1 text-sm border rounded disabled:opacity-50 hover:bg-gray-50"

              >

                Next

              </button>

            </div>

          </div>

        )}

      </div>

    </div>

  );

};



export default StoreManagement;
