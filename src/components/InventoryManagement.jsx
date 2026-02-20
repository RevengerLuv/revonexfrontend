// components/InventoryManagement.jsx

import React, { useState, useEffect } from 'react';

import { motion } from 'framer-motion';

import {

  Package, Plus, Trash2, CheckCircle, XCircle,

  AlertCircle, RefreshCw, Download, Search, Filter,

  Copy, Eye, Edit, Shield, Key, Mail, User, Lock,

  DollarSign, Calendar, Clock, Hash, AlertTriangle

} from 'lucide-react';

import axios from 'axios';

import { toast } from 'react-hot-toast';

import { useNavigate } from 'react-router-dom';



import RichTextEditor from './RichTextEditor';

const InventoryManagement = ({ store }) => {

  const navigate = useNavigate();

  const [products, setProducts] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [inventoryItems, setInventoryItems] = useState([]);

  const [loading, setLoading] = useState(true);

  const [showAddInventory, setShowAddInventory] = useState(false);

  const [newInventory, setNewInventory] = useState('');

  const [inventoryStats, setInventoryStats] = useState({

    total: 0,

    available: 0,

    sold: 0,

    reserved: 0

  });

  const [filter, setFilter] = useState('all'); // 'all', 'available', 'sold', 'reserved'

  const [searchQuery, setSearchQuery] = useState('');

  const [addMode, setAddMode] = useState('bulk'); // 'bulk' or 'single'

  const [singleItem, setSingleItem] = useState({

    details: '',

    notes: '',

    fileUrl: '',

    photoUrl: ''

  });

  const [uploading, setUploading] = useState(false);



  useEffect(() => {

    if (store) {

      fetchProducts();

    }

  }, [store]);



  const fetchProducts = async () => {

    try {

      const token = localStorage.getItem('token');

      const response = await axios.get(

        `https://revonex-backend.onrender.com/api/products/store/${store._id}`,

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        // Show ALL products first, not just those with inventory

        const allProducts = response.data.data;

        console.log('📦 All products:', allProducts.length);

        console.log('📦 First product:', allProducts[0]);



        // Filter products that CAN have inventory (digital products)

        const productsWithInventory = allProducts.filter(

          product => product.type === 'digital' // Show all digital products

        );



        console.log('📦 Digital products:', productsWithInventory.length);

        console.log('📦 Product types found:', [...new Set(allProducts.map(p => p.type))]);

        console.log('📦 Product statuses found:', [...new Set(allProducts.map(p => p.status))]);



        setProducts(productsWithInventory);



        if (productsWithInventory.length > 0 && !selectedProduct) {

          setSelectedProduct(productsWithInventory[0]);

          fetchInventory(productsWithInventory[0]._id);

        } else if (productsWithInventory.length === 0) {

          // Show empty state with instructions

          if (allProducts.length > 0) {

            toast(`Found ${allProducts.length} products, but none are digital type. Create digital products for inventory management.`);

          } else {

            toast('No products found. Create products first.');

          }

        }

      } else {

        console.error('API response not successful:', response.data);

        toast.error('Failed to fetch products from API');

      }

    } catch (error) {

      console.error('Error fetching products:', error);

      console.error('Error details:', error.response?.data || error.message);

      toast.error(`Failed to fetch products: ${error.response?.data?.error || error.message}`);

    } finally {

      setLoading(false);

    }

  };



  const fetchInventory = async (productId) => {

    try {

      const token = localStorage.getItem('token');

      const response = await axios.get(

        `https://revonex-backend.onrender.com/api/products/${productId}/inventory`,

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        const items = response.data.data.inventory?.items || [];

        setInventoryItems(items);



        // Calculate stats

        const stats = {

          total: items.length,

          available: items.filter(item => item.status === 'available').length,

          sold: items.filter(item => item.status === 'sold').length,

          reserved: items.filter(item => item.status === 'reserved').length

        };

        setInventoryStats(stats);

      }

    } catch (error) {

      console.error('Error fetching inventory:', error);

      toast.error('Failed to fetch inventory');

    }

  };



  const handleAddInventory = async () => {

    if (addMode === 'bulk') {

      if (!newInventory.trim() || !selectedProduct) {

        toast.error('Please enter inventory details');

        return;

      }



      try {

        const token = localStorage.getItem('token');

        const items = newInventory.split('\n')

          .filter(line => line.trim())

          .map(line => ({

            details: line.trim(),

            notes: 'Added via bulk dashboard'

          }));



        if (items.length === 0) {

          toast.error('No valid inventory items found');

          return;

        }



        const response = await axios.post(

          `https://revonex-backend.onrender.com/api/products/${selectedProduct._id}/inventory`,

          { items },

          { headers: { Authorization: `Bearer ${token}` } }

        );



        if (response.data.success) {

          toast.success(`${response.data.data.addedCount} inventory items added successfully`);

          setNewInventory('');

          setShowAddInventory(false);

          fetchInventory(selectedProduct._id);

          fetchProducts();

        }

      } catch (error) {

        console.error('Add inventory error:', error);

        toast.error(error.response?.data?.error || 'Failed to add inventory');

      }

    } else {

      // Single Add mode

      if (!singleItem.details.trim() || !selectedProduct) {

        toast.error('Please enter inventory details');

        return;

      }



      try {

        const token = localStorage.getItem('token');

        const response = await axios.post(

          `https://revonex-backend.onrender.com/api/products/${selectedProduct._id}/inventory`,

          { items: [singleItem] },

          { headers: { Authorization: `Bearer ${token}` } }

        );



        if (response.data.success) {

          toast.success('Inventory item added successfully');

          setSingleItem({ details: '', notes: '', fileUrl: '', photoUrl: '' });

          setShowAddInventory(false);

          fetchInventory(selectedProduct._id);

          fetchProducts();

        }

      } catch (error) {

        console.error('Add inventory error:', error);

        toast.error(error.response?.data?.error || 'Failed to add inventory');

      }

    }

  };



  const handleFileUpload = async (e, type) => {

    const file = e.target.files[0];

    if (!file) return;



    setUploading(true);

    const formData = new FormData();

    formData.append('file', file);



    try {

      const token = localStorage.getItem('token');

      const response = await axios.post(

        `https://revonex-backend.onrender.com/api/products/${selectedProduct._id}/inventory/upload`,

        formData,

        {

          headers: {

            'Authorization': `Bearer ${token}`

          }

        }

      );



      if (response.data.success) {

        const fullUrl = `https://revonex-backend.onrender.com${response.data.fileUrl}`;

        setSingleItem(prev => ({

          ...prev,

          [type === 'photo' ? 'photoUrl' : 'fileUrl']: fullUrl

        }));

        toast.success(`${type === 'photo' ? 'Photo' : 'File'} uploaded successfully`);

      }

    } catch (error) {

      console.error('Upload error:', error);

      toast.error('Failed to upload file');

    } finally {

      setUploading(false);

    }

  };



  const insertStyle = (tag) => {

    const textarea = document.getElementById('details-textarea');

    if (!textarea) return;



    const start = textarea.selectionStart;

    const end = textarea.selectionEnd;

    const text = textarea.value;

    const before = text.substring(0, start);

    const after = text.substring(end);

    const selection = text.substring(start, end);



    let replacement = '';

    if (tag === 'bold') replacement = `<b>${selection}</b>`;

    else if (tag === 'italic') replacement = `<i>${selection}</i>`;

    else if (tag === 'red') replacement = `<span style="color: #ef4444">${selection}</span>`;

    else if (tag === 'green') replacement = `<span style="color: #22c55e">${selection}</span>`;

    else if (tag === 'blue') replacement = `<span style="color: #3b82f6">${selection}</span>`;

    else if (tag === 'mono') replacement = `<code style="background: #1f2937; padding: 2px 4px; border-radius: 4px">${selection}</code>`;



    setSingleItem(prev => ({ ...prev, details: before + replacement + after }));

  };



  const copyToClipboard = (text) => {

    navigator.clipboard.writeText(text);

    toast.success('Copied to clipboard');

  };



  const parseCredentials = (details) => {

    if (!details) return {};

    try {

      const credentials = {};

      const pairs = details.split('|').filter(p => p.trim());



      pairs.forEach((pair, index) => {

        if (pair.includes(':')) {

          const [key, value] = pair.split(':').map(str => str.trim());

          if (key && value) {

            credentials[key] = value;

          } else if (key) {

            const k = pairs.length === 1 ? 'Item' : `Item ${index + 1}`;

            credentials[k] = key;

          }

        } else {

          const key = pairs.length === 1 ? 'Item' : `Item ${index + 1}`;

          credentials[key] = pair.trim();

        }

      });



      if (Object.keys(credentials).length === 0 && details.trim()) {

        credentials['Item'] = details.trim();

      }



      return credentials;

    } catch (error) {

      return { 'Content': details };

    }

  };



  const getStatusColor = (status) => {

    switch (status) {

      case 'available': return 'bg-green-500/20 text-green-400 border-green-500/30';

      case 'sold': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';

      case 'reserved': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';

      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';

    }

  };



  const getStatusIcon = (status) => {

    switch (status) {

      case 'available': return <CheckCircle className="w-3 h-3" />;

      case 'sold': return <DollarSign className="w-3 h-3" />;

      case 'reserved': return <Clock className="w-3 h-3" />;

      default: return <AlertCircle className="w-3 h-3" />;

    }

  };



  const getCredentialIcon = (key) => {

    switch (key.toLowerCase()) {

      case 'email': return <Mail className="w-3 h-3" />;

      case 'password': return <Lock className="w-3 h-3" />;

      case 'username': return <User className="w-3 h-3" />;

      case 'key': return <Key className="w-3 h-3" />;

      case 'license': return <Shield className="w-3 h-3" />;

      default: return <Hash className="w-3 h-3" />;

    }

  };



  const filteredItems = inventoryItems.filter(item => {

    if (filter !== 'all' && item.status !== filter) return false;

    if (searchQuery) {

      const searchLower = searchQuery.toLowerCase();

      return (

        item.details.toLowerCase().includes(searchLower) ||

        (item.notes && item.notes.toLowerCase().includes(searchLower)) ||

        (item.orderId && item.orderId.toLowerCase().includes(searchLower)) ||

        (item.customerEmail && item.customerEmail.toLowerCase().includes(searchLower))

      );

    }

    return true;

  });



  const handleDeleteItem = async (itemId) => {

    if (!window.confirm('Are you sure you want to permanently delete this inventory item? This cannot be undone.')) {

      return;

    }



    try {

      const token = localStorage.getItem('token');

      const response = await axios.delete(

        `https://revonex-backend.onrender.com/api/products/${selectedProduct._id}/inventory/${itemId}`,

        { headers: { Authorization: `Bearer ${token}` } }

      );



      if (response.data.success) {

        toast.success('Inventory item deleted successfully');

        fetchInventory(selectedProduct._id);

        fetchProducts(); // Refresh stock counts

      }

    } catch (error) {

      console.error('Delete inventory error:', error);

      toast.error(error.response?.data?.error || 'Failed to delete item');

    }

  };



  const handleExportInventory = () => {

    if (filteredItems.length === 0) {

      toast.error('No items to export');

      return;

    }



    const exportData = filteredItems.map(item => ({

      details: item.details,

      status: item.status,

      orderId: item.orderId,

      customerEmail: item.customerEmail,

      createdAt: item.createdAt,

      soldAt: item.soldAt

    }));



    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = `inventory-${selectedProduct?.name || 'product'}-${new Date().toISOString().split('T')[0]}.json`;

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(url);



    toast.success(`Exported ${filteredItems.length} items`);

  };



  if (loading) {

    return (

      <div className="flex items-center justify-center h-64">

        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>

      </div>

    );

  }



  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl text-gray-400 font-bold">Inventory Management</h1>

          <p className="text-gray-400">Manage digital product inventory & credentials</p>

        </div>



        {selectedProduct && (

          <div className="flex items-center gap-3">

            <div className="px-4 py-2 bg-gray-800/30 border border-gray-700/50 rounded-xl">

              <div className="text-sm text-gray-400">Stock Status</div>

              <div className="font-bold text-red-400">

                {inventoryStats.available} / {inventoryStats.total} available

              </div>

            </div>



            <button

              onClick={() => setShowAddInventory(true)}

              className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"

            >

              <Plus className="w-4 h-4" />

              Add Inventory

            </button>



            <button

              onClick={handleExportInventory}

              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"

              disabled={filteredItems.length === 0}

            >

              <Download className="w-4 h-4" />

              Export

            </button>

          </div>

        )}

      </div>



      {/* Product Selection */}

      <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-4">

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">

          <h3 className="font-bold text-gray-400">Select Product</h3>

          <div className="text-sm text-gray-400">

            {products.length} product{products.length !== 1 ? 's' : ''} with inventory

          </div>

        </div>

        <div className="flex flex-wrap gap-2">

          {products.map(product => (

            <motion.button

              key={product._id}

              whileHover={{ scale: 1.05 }}

              whileTap={{ scale: 0.95 }}

              onClick={() => {

                setSelectedProduct(product);

                fetchInventory(product._id);

              }}

              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${selectedProduct?._id === product._id

                ? 'bg-gradient-to-r from-purple-600 to-pink-600'

                : 'bg-gray-800/30 border border-gray-700/50 hover:border-gray-600 hover:bg-gray-800/50'

                }`}

            >

              <Package className="w-4 h-4 text-gray-400" />

              <span className="font-medium text-stone-200">{product.name}</span>

              <span className="text-xs opacity-75 text-red-600">

                ({product.inventory?.stockCount || 0} in stock)

              </span>

            </motion.button>

          ))}

        </div>

      </div>



      {selectedProduct ? (

        <>

          {/* Inventory Stats */}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

              <div className="flex items-center justify-between">

                <div>

                  <div className="text-sm text-gray-400">Total Items</div>

                  <div className="text-2xl text-yellow-400 font-bold">{inventoryStats.total}</div>

                </div>

                <Package className="w-8 h-8 text-gray-400" />

              </div>

            </div>



            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

              <div className="flex items-center justify-between">

                <div>

                  <div className="text-sm text-gray-400">Available</div>

                  <div className="text-2xl font-bold text-green-400">{inventoryStats.available}</div>

                </div>

                <CheckCircle className="w-8 h-8 text-green-400" />

              </div>

              {inventoryStats.available <= (selectedProduct.inventory?.lowStockThreshold || 10) && (

                <div className="mt-2 text-xs text-yellow-400 flex items-center gap-1">

                  <AlertTriangle className="w-3 h-3" />

                  Low stock alert

                </div>

              )}

            </div>



            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

              <div className="flex items-center justify-between">

                <div>

                  <div className="text-sm text-gray-400">Sold</div>

                  <div className="text-2xl font-bold text-blue-400">{inventoryStats.sold}</div>

                </div>

                <DollarSign className="w-8 h-8 text-blue-400" />

              </div>

            </div>



            <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-xl p-4">

              <div className="flex items-center justify-between">

                <div>

                  <div className="text-sm text-gray-400">Reserved</div>

                  <div className="text-2xl font-bold text-yellow-400">{inventoryStats.reserved}</div>

                </div>

                <Clock className="w-8 h-8 text-yellow-400" />

              </div>

              {inventoryStats.reserved > 0 && (

                <div className="mt-2 text-xs text-gray-400">

                  {inventoryStats.reserved} pending orders

                </div>

              )}

            </div>

          </div>



          {/* Filters and Search */}

          <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-4">

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

              <div className="flex items-center gap-4">

                <div className="flex items-center gap-2">

                  <Filter className="w-4 h-4 text-gray-400" />

                  <span className="text-sm font-medium">Filter:</span>

                </div>

                <div className="flex flex-wrap gap-2">

                  {['all', 'available', 'sold', 'reserved'].map(status => (

                    <button

                      key={status}

                      onClick={() => setFilter(status)}

                      className={`px-3 py-1 rounded-full text-sm capitalize transition-colors ${filter === status

                        ? 'bg-gradient-to-r from-purple-600 to-pink-600'

                        : 'bg-gray-800/50 hover:bg-gray-800'

                        }`}

                    >

                      {status}

                    </button>

                  ))}

                </div>

              </div>



              <div className="flex items-center gap-2">

                <div className="relative">

                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />

                  <input

                    type="text"

                    placeholder="Search inventory..."

                    value={searchQuery}

                    onChange={(e) => setSearchQuery(e.target.value)}

                    className="pl-10 pr-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 w-full md:w-64"

                  />

                </div>

                <button

                  onClick={() => fetchInventory(selectedProduct._id)}

                  className="p-2 rounded-xl bg-gray-800/50 hover:bg-gray-800 border border-gray-700/50"

                  title="Refresh"

                >

                  <RefreshCw className="w-4 h-4" />

                </button>

              </div>

            </div>

          </div>



          {/* Inventory Items Table */}

          <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl overflow-hidden">

            <div className="px-6 py-4 border-b border-gray-800/50 flex items-center justify-between">

              <div>

                <h3 className="font-bold">Inventory Items</h3>

                <p className="text-sm text-gray-400">

                  Showing {filteredItems.length} of {inventoryItems.length} items

                </p>

              </div>

              <div className="text-sm">

                <span className="text-gray-400">Product: </span>

                <span className="font-medium">{selectedProduct.name}</span>

              </div>

            </div>



            <div className="overflow-x-auto">

              <table className="w-full">

                <thead>

                  <tr className="bg-gradient-to-r from-gray-900/50 to-transparent">

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Credentials</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Order/Customer</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Dates</th>

                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>

                  </tr>

                </thead>

                <tbody className="divide-y divide-gray-800/30">

                  {filteredItems.length > 0 ? (

                    filteredItems.map((item, index) => {

                      const credentials = parseCredentials(item.details);



                      return (

                        <tr key={item._id || index} className="hover:bg-gray-800/10 transition-colors">

                          <td className="px-6 py-4">

                            <div className="max-w-xs">

                              <div className="space-y-1">

                                {Object.entries(credentials).map(([key, value]) => (

                                  <div key={key} className="flex items-center gap-2">

                                    <div className="text-gray-400">

                                      {getCredentialIcon(key)}

                                    </div>

                                    <div className="text-xs font-medium text-gray-300">{key}:</div>

                                    <div
                                      className="text-xs font-mono bg-gray-900/50 px-2 py-1 rounded max-w-[200px] truncate"
                                      dangerouslySetInnerHTML={{ __html: value }}
                                    />

                                  </div>

                                ))}

                              </div>

                              {item.notes && (

                                <div className="text-xs text-gray-500 mt-2">

                                  <span className="font-medium">Notes:</span> {item.notes}

                                </div>

                              )}

                              {(item.photoUrl || item.fileUrl) && (

                                <div className="mt-2 flex flex-wrap gap-2">

                                  {item.photoUrl && (

                                    <a

                                      href={item.photoUrl.startsWith('http') ? item.photoUrl : `https://revonex-backend.onrender.com${item.photoUrl}`}

                                      target="_blank"

                                      rel="noopener noreferrer"

                                      className="group relative"

                                    >

                                      <img

                                        src={item.photoUrl.startsWith('http') ? item.photoUrl : `https://revonex-backend.onrender.com${item.photoUrl}`}

                                        alt="Thumbnail"

                                        className="w-10 h-10 object-cover rounded border border-gray-700 hover:border-purple-500 transition-colors"

                                      />

                                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity rounded">

                                        <Eye className="w-4 h-4 text-white" />

                                      </div>

                                    </a>

                                  )}

                                  {item.fileUrl && (

                                    <a

                                      href={item.fileUrl.startsWith('http') ? item.fileUrl : `https://revonex-backend.onrender.com${item.fileUrl}`}

                                      target="_blank"

                                      rel="noopener noreferrer"

                                      className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg flex items-center gap-2 text-xs transition-colors"

                                      title="Download Attachment"

                                    >

                                      <Download className="w-3 h-3" />

                                      File

                                    </a>

                                  )}

                                </div>

                              )}

                            </div>

                          </td>

                          <td className="px-6 py-4">

                            <div className="flex flex-col gap-2">

                              <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-2 w-fit ${getStatusColor(item.status)}`}>

                                {getStatusIcon(item.status)}

                                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}

                              </span>

                              {item.status === 'sold' && item.soldAt && (

                                <div className="text-xs text-gray-400">

                                  Sold: {new Date(item.soldAt).toLocaleDateString()}

                                </div>

                              )}

                              {item.status === 'reserved' && item.reservedAt && (

                                <div className="text-xs text-yellow-400">

                                  Reserved: {new Date(item.reservedAt).toLocaleDateString()}

                                </div>

                              )}

                            </div>

                          </td>

                          <td className="px-6 py-4">

                            {item.orderId ? (

                              <div>

                                <div className="font-mono text-sm text-blue-400">

                                  {item.orderId}

                                </div>

                                {item.customerEmail && (

                                  <div className="text-xs text-gray-400 mt-1">

                                    {item.customerEmail}

                                  </div>

                                )}

                              </div>

                            ) : (

                              <span className="text-gray-500 text-sm">Not assigned</span>

                            )}

                          </td>

                          <td className="px-6 py-4">

                            <div className="space-y-1">

                              <div className="text-sm text-gray-400">

                                Added: {new Date(item.createdAt).toLocaleDateString()}

                              </div>

                              {item.updatedAt && item.updatedAt !== item.createdAt && (

                                <div className="text-xs text-gray-400">

                                  Updated: {new Date(item.updatedAt).toLocaleDateString()}

                                </div>

                              )}

                            </div>

                          </td>

                          <td className="px-6 py-4">

                            <div className="flex items-center gap-2">

                              <button

                                onClick={() => copyToClipboard(item.details)}

                                className="p-2 rounded-lg bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/50 transition-colors"

                                title="Copy Details"

                              >

                                <Copy className="w-4 h-4" />

                              </button>



                              {item.status === 'sold' && item.orderId && (

                                <button

                                  onClick={() => navigate(`/dashboard/orders?search=${item.orderId}`)}

                                  className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 transition-colors"

                                  title="View Order"

                                >

                                  <Eye className="w-4 h-4" />

                                </button>

                              )}



                              {item.status === 'available' && (

                                <button

                                  onClick={() => handleDeleteItem(item._id)}

                                  className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 transition-colors"

                                  title="Delete Item"

                                >

                                  <Trash2 className="w-4 h-4" />

                                </button>

                              )}

                            </div>

                          </td>

                        </tr>

                      );

                    })

                  ) : (

                    <tr>

                      <td colSpan="5" className="px-6 py-12 text-center text-gray-500">

                        <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />

                        <p>No inventory items found</p>

                        {filter !== 'all' && (

                          <button

                            onClick={() => setFilter('all')}

                            className="mt-2 text-sm text-purple-400 hover:text-purple-300"

                          >

                            Clear filter to show all items

                          </button>

                        )}

                        <button

                          onClick={() => setShowAddInventory(true)}

                          className="mt-4 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl hover:opacity-90 transition-opacity"

                        >

                          Add Your First Inventory Item

                        </button>

                      </td>

                    </tr>

                  )}

                </tbody>

              </table>

            </div>



            {filteredItems.length > 0 && (

              <div className="px-6 py-4 border-t border-gray-800/50 text-sm text-gray-400">

                Showing {filteredItems.length} items •

                Available: {inventoryStats.available} •

                Sold: {inventoryStats.sold} •

                Reserved: {inventoryStats.reserved}

              </div>

            )}

          </div>

        </>

      ) : (

        <div className="text-center py-16">

          <Package className="w-24 h-24 mx-auto mb-6 opacity-50" />

          <h3 className="text-xl font-bold mb-2">No Products with Inventory</h3>

          <p className="text-gray-500 mb-4">

            You need to create products with inventory system enabled first

          </p>

          <p className="text-sm text-gray-400 mb-6">

            When adding a product, select "manual" or "auto" inventory type

          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">

            <button

              onClick={() => navigate('/dashboard/products/add')}

              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold hover:opacity-90 transition-opacity"

            >

              Create Product with Inventory

            </button>

            <button

              onClick={() => navigate('/dashboard/products')}

              className="px-6 py-3 bg-gray-800/50 border border-gray-700/50 rounded-xl font-semibold hover:bg-gray-800 transition-colors"

            >

              View All Products

            </button>

          </div>

        </div>

      )}



      {/* Add Inventory Modal */}

      {showAddInventory && selectedProduct && (

        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">

          <motion.div

            initial={{ scale: 0.9, opacity: 0 }}

            animate={{ scale: 1, opacity: 1 }}

            exit={{ scale: 0.9, opacity: 0 }}

            className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"

          >

            <div className="flex items-center justify-between mb-6">

              <div>

                <h3 className="text-xl font-bold">Add Inventory Items</h3>

                <p className="text-gray-400 text-sm">

                  For: <span className="text-purple-400">{selectedProduct?.name}</span>

                </p>

              </div>

              <button

                onClick={() => setShowAddInventory(false)}

                className="p-2 rounded-lg hover:bg-gray-800 transition-colors"

              >

                ✕

              </button>

            </div>



            {/* Mode Switcher */}

            <div className="flex bg-gray-900/50 p-1 rounded-xl mb-6">

              <button

                onClick={() => setAddMode('bulk')}

                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${addMode === 'bulk' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-200'}`}

              >

                Bulk Add

              </button>

              <button

                onClick={() => setAddMode('single')}

                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${addMode === 'single' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-gray-200'}`}

              >

                Single Add (with Attachments)

              </button>

            </div>



            <div className="space-y-6">

              {addMode === 'bulk' ? (

                <div>

                  <label className="block text-sm font-medium mb-2">

                    Inventory Details (One item per line)

                  </label>

                  <textarea

                    value={newInventory}

                    onChange={(e) => setNewInventory(e.target.value)}

                    placeholder="email:user1@example.com|password:pass123&#10;email:user2@example.com|password:pass456"

                    className="w-full h-64 px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 font-mono text-sm resize-none"

                  />

                  <p className="mt-2 text-xs text-gray-500">• Each line becomes one inventory item</p>

                </div>

              ) : (

                <div className="space-y-4">

                  <div>

                    <div className="mb-2">
                      <label className="text-sm font-medium">Inventory Details & Credentials</label>
                    </div>
                    <RichTextEditor
                      content={singleItem.details}
                      onChange={(html) => setSingleItem({ ...singleItem, details: html })}
                      placeholder="Enter credentials or item details..."
                    />

                  </div>



                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                    <div>

                      <label className="block text-sm font-medium mb-2">Attached Photo (optional)</label>

                      <div className="relative group">

                        <input

                          type="file"

                          accept="image/*"

                          onChange={(e) => handleFileUpload(e, 'photo')}

                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"

                        />

                        <div className="px-4 py-3 bg-gray-900/50 border border-dashed border-gray-700 rounded-xl text-center group-hover:border-purple-500/50 transition-colors">

                          {singleItem.photoUrl ? (

                            <div className="flex items-center gap-2 text-green-400 text-sm">

                              <CheckCircle className="w-4 h-4" /> Photo Attached

                            </div>

                          ) : (

                            <div className="text-gray-400 text-sm flex items-center justify-center gap-2">

                              {uploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}

                              Upload Photo

                            </div>

                          )}

                        </div>

                      </div>

                      {singleItem.photoUrl && (

                        <img

                          src={singleItem.photoUrl.startsWith('http') ? singleItem.photoUrl : `https://revonex-backend.onrender.com${singleItem.photoUrl}`}

                          alt="Preview"

                          className="mt-2 w-full h-20 object-cover rounded-lg border border-gray-700"

                        />

                      )}

                    </div>



                    <div>

                      <label className="block text-sm font-medium mb-2">Attached File (optional)</label>

                      <div className="relative group">

                        <input

                          type="file"

                          onChange={(e) => handleFileUpload(e, 'file')}

                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"

                        />

                        <div className="px-4 py-3 bg-gray-900/50 border border-dashed border-gray-700 rounded-xl text-center group-hover:border-purple-500/50 transition-colors">

                          {singleItem.fileUrl ? (

                            <div className="flex items-center gap-2 text-blue-400 text-sm">

                              <Download className="w-4 h-4" /> File Attached

                            </div>

                          ) : (

                            <div className="text-gray-400 text-sm flex items-center justify-center gap-2">

                              {uploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}

                              Upload File

                            </div>

                          )}

                        </div>

                      </div>

                      {singleItem.fileUrl && (

                        <div className="mt-2 text-xs text-gray-400 truncate">

                          {singleItem.fileUrl.split('/').pop()}

                        </div>

                      )}

                    </div>

                  </div>



                  <div>

                    <label className="block text-sm font-medium mb-2">Notes (Internal only)</label>

                    <input

                      type="text"

                      value={singleItem.notes}

                      onChange={(e) => setSingleItem({ ...singleItem, notes: e.target.value })}

                      placeholder="e.g. Account valid for 30 days"

                      className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700/50 rounded-xl focus:outline-none focus:border-purple-500/50 text-sm"

                    />

                  </div>

                </div>

              )}



              <div className="flex gap-3 pt-4">

                <button

                  onClick={() => setShowAddInventory(false)}

                  className="flex-1 px-4 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 transition-colors"

                >

                  Cancel

                </button>

                <button

                  onClick={handleAddInventory}

                  disabled={uploading || (addMode === 'bulk' ? !newInventory.trim() : !singleItem.details.trim())}

                  className={`flex-1 px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-opacity ${(uploading || (addMode === 'bulk' ? !newInventory.trim() : !singleItem.details.trim()))

                    ? 'bg-gray-700/50 cursor-not-allowed'

                    : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90'

                    }`}

                >

                  {uploading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}

                  {addMode === 'bulk'

                    ? `Add All Items (${newInventory.split('\n').filter(l => l.trim()).length})`

                    : 'Add Inventory Item'

                  }

                </button>

              </div>

            </div>

          </motion.div>

        </div>

      )}

    </div>

  );

};



export default InventoryManagement;