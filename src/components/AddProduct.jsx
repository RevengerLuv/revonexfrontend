import React, { useState, useEffect, useCallback, useMemo } from 'react';

import { motion } from 'framer-motion';

import { toast } from 'react-hot-toast';

import { useAuth } from '../contexts/AuthContext';

import RichTextEditor from './RichTextEditor';

import { Link } from 'react-router-dom';

import {

  Plus, Trash2, Image as ImageIcon, FileText,

  Tag, DollarSign, Package,

  Link as LinkIcon, Code, Type, Palette,

  ShoppingCart, Settings,

  Upload, Eye, EyeOff, Calendar,

  Users, CreditCard, Globe,

  ChevronDown, ChevronUp, Sparkles,

  X, Save, Box, Hash, Layers,

  FileCode, Bell, Shield, Zap,

  BarChart, TrendingUp, Download,

  CheckCircle, AlertCircle, Store

} from 'lucide-react';



const AddProduct = ({ onClose }) => {

  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('basic');

  const [loading, setLoading] = useState(false);

  const [previewMode, setPreviewMode] = useState(false);



  // Form state

  const initialFormData = useMemo(() => ({

    name: '',

    description: '',

    shortDescription: '',

    price: '',

    comparePrice: '',

    cost: '',

    sku: '',

    barcode: '',

    type: 'digital',

    status: 'active',

    visibility: 'public',

    stock: '',

    lowStockThreshold: '10',

    weight: '',

    categories: [],

    tags: [],

    seoTitle: '',

    seoDescription: '',

    seoKeywords: '',

    replaceImages: 'false'

  }), []);



  const [formData, setFormData] = useState(initialFormData);



  const initialVariants = useMemo(() => [{

    variantId: 'default',

    name: 'Default',

    price: '',

    comparePrice: '',

    sku: '',

    stock: '',

    image: null,

    options: []

  }], []);



  const [variants, setVariants] = useState(initialVariants);



  const [customFields, setCustomFields] = useState([]);

  const [images, setImages] = useState([]);

  const [stores, setStores] = useState([]);

  const [selectedStoreId, setSelectedStoreId] = useState('');

  const [dimensions, setDimensions] = useState({

    length: '',

    width: '',

    height: ''

  });

  const [newCategory, setNewCategory] = useState('');

  const [newTag, setNewTag] = useState('');



  // Memoize static data

  const tabs = useMemo(() => [

    { id: 'basic', label: 'Basic Info', icon: <FileText className="w-4 h-4" /> },

    { id: 'variants', label: 'Variants', icon: <Package className="w-4 h-4" /> },

    { id: 'media', label: 'Media', icon: <ImageIcon className="w-4 h-4" /> },

    { id: 'inventory', label: 'Inventory', icon: <Box className="w-4 h-4" /> },

    { id: 'shipping', label: 'Shipping', icon: <Layers className="w-4 h-4" /> },

    { id: 'seo', label: 'SEO', icon: <Globe className="w-4 h-4" /> },

    { id: 'advanced', label: 'Advanced', icon: <Settings className="w-4 h-4" /> },

  ], []);



  const productTypes = useMemo(() => [

    { id: 'digital', label: 'Digital', icon: <FileCode className="w-4 h-4" />, description: 'Downloadable files, software, etc.' },

    { id: 'service', label: 'Service', icon: <Users className="w-4 h-4" />, description: 'Services or consultations' },

    { id: 'subscription', label: 'Subscription', icon: <Bell className="w-4 h-4" />, description: 'Recurring payments' }

  ], []);



  const statusOptions = useMemo(() => [

    { value: 'draft', label: 'Draft', color: 'text-yellow-400' },

    { value: 'active', label: 'Active', color: 'text-green-400' },

    { value: 'inactive', label: 'Inactive', color: 'text-gray-400' },

    { value: 'archived', label: 'Archived', color: 'text-red-400' }

  ], []);



  const visibilityOptions = useMemo(() => [

    { value: 'public', label: 'Public', description: 'Visible to everyone' },

    { value: 'private', label: 'Private', description: 'Only visible with link' },

    { value: 'unlisted', label: 'Unlisted', description: 'Not listed but accessible' }

  ], []);



  // Event handlers with useCallback

  const handleInputChange = useCallback((e) => {

    const { name, value } = e.target;

    setFormData(prev => ({

      ...prev,

      [name]: value

    }));

  }, []);



  const handleVariantChange = useCallback((variantId, field, value) => {

    setVariants(prev => prev.map(v =>

      v.variantId === variantId ? { ...v, [field]: value } : v

    ));

  }, []);



  const addVariant = useCallback(() => {

    const newVariantId = `variant_${Date.now()}`;

    setVariants(prev => [...prev, {

      variantId: newVariantId,

      name: `Variant ${prev.length + 1}`,

      price: '',

      comparePrice: '',

      sku: '',

      stock: '',

      image: null,

      options: []

    }]);

  }, []);



  const removeVariant = useCallback((variantId) => {

    if (variants.length > 1) {

      setVariants(prev => prev.filter(v => v.variantId !== variantId));

    }

  }, [variants.length]);



  const addCustomField = useCallback(() => {

    setCustomFields(prev => [...prev, {

      id: Date.now(),

      label: '',

      type: 'text',

      value: '',

      required: false

    }]);

  }, []);



  const removeCustomField = useCallback((id) => {

    setCustomFields(prev => prev.filter(f => f.id !== id));

  }, []);



  const handleImageUpload = useCallback(async (e) => {

    const files = Array.from(e.target.files);

    if (files.length > 10) {

      toast.error('Maximum 10 images allowed');

      return;

    }



    const imageUrls = files.map(file => URL.createObjectURL(file));

    setImages(prev => [...prev, ...imageUrls]);

    toast.success(`${files.length} image(s) added`);

  }, []);



  const removeImage = useCallback((index) => {

    setImages(prev => {

      const newImages = [...prev];

      URL.revokeObjectURL(newImages[index]);

      newImages.splice(index, 1);

      return newImages;

    });

  }, []);



  const addCategory = useCallback(() => {

    if (newCategory.trim() && !formData.categories.includes(newCategory.trim())) {

      setFormData(prev => ({

        ...prev,

        categories: [...prev.categories, newCategory.trim()]

      }));

      setNewCategory('');

    }

  }, [newCategory, formData.categories]);



  const removeCategory = useCallback((category) => {

    setFormData(prev => ({

      ...prev,

      categories: prev.categories.filter(c => c !== category)

    }));

  }, []);



  const addTag = useCallback(() => {

    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {

      setFormData(prev => ({

        ...prev,

        tags: [...prev.tags, newTag.trim()]

      }));

      setNewTag('');

    }

  }, [newTag, formData.tags]);



  const removeTag = useCallback((tag) => {

    setFormData(prev => ({

      ...prev,

      tags: prev.tags.filter(t => t !== tag)

    }));

  }, []);



  const handleDescriptionChange = useCallback((content) => {

    setFormData(prev => ({ ...prev, description: content }));

  }, []);



  const validateForm = useCallback(() => {

    if (!formData.name || formData.name.trim() === '') {

      toast.error('Product name is required');

      return false;

    }



    if (!formData.price || parseFloat(formData.price) <= 0) {

      toast.error('Valid price is required');

      return false;

    }



    return true;

  }, [formData.name, formData.price]);



  // Fetch user's stores

  useEffect(() => {

    const fetchStores = async () => {

      try {

        const token = localStorage.getItem('token');

        const response = await fetch('https://revonex-backend.onrender.com/user/stores', {

          headers: { Authorization: `Bearer ${token}` }

        });



        if (response.ok) {

          const data = await response.json();

          if (data.success && data.data.length > 0) {

            setStores(data.data);

            setSelectedStoreId(data.data[0]._id);

            setFormData(prev => ({ ...prev, storeId: data.data[0]._id }));

          }

        }

      } catch (error) {

        console.error('Error fetching stores:', error);

      }

    };



    fetchStores();

  }, []);



  const handleSubmit = useCallback(async (e) => {

    e.preventDefault();



    if (!formData.name || formData.name.trim() === '') {

      toast.error('Product name is required');

      return;

    }



    if (!formData.price || parseFloat(formData.price) <= 0) {

      toast.error('Valid price is required');

      return;

    }



    if (!selectedStoreId) {

      toast.error('Please select a store');

      return;

    }



    const selectedStore = stores.find(store => store._id === selectedStoreId);

    if (!selectedStore) {

      toast.error('Selected store not found');

      return;

    }



    setLoading(true);



    const timeoutId = setTimeout(() => {

      setLoading(false);

      toast.error('Request timed out. Please try again.');

    }, 30000);



    try {

      const token = localStorage.getItem('token');

      if (!token) {

        throw new Error('No authentication token found');

      }



      const productData = {

        name: formData.name.trim(),

        description: formData.description || '',

        shortDescription: formData.shortDescription || '',

        price: parseFloat(formData.price) || 0,

        type: formData.type,

        status: formData.status,

        visibility: formData.visibility,

        stock: parseInt(formData.stock) || 0,

        storeId: selectedStoreId,

        comparePrice: formData.comparePrice ? parseFloat(formData.comparePrice) : null,

        cost: formData.cost ? parseFloat(formData.cost) : null,

        sku: formData.sku || '',

        barcode: formData.barcode || '',

        weight: formData.weight ? parseFloat(formData.weight) : null,

        categories: formData.categories || [],

        tags: formData.tags || [],

        dimensions: dimensions,

        variants: variants.map(v => ({

          variantId: v.variantId,

          name: v.name || 'Default',

          price: v.price ? parseFloat(v.price) : null,

          comparePrice: v.comparePrice ? parseFloat(v.comparePrice) : null,

          sku: v.sku || '',

          stock: v.stock ? parseInt(v.stock) : 0,

          options: v.options || []

        })).filter(v => v.name && v.name !== ''),

        customFields: customFields,

        seoTitle: formData.seoTitle || '',

        seoDescription: formData.seoDescription || '',

        seoKeywords: formData.seoKeywords || ''

      };



      let response;

      let endpoint;



      try {

        endpoint = `https://revonex-backend.onrender.com/products`;

        response = await fetch(endpoint, {

          method: 'POST',

          headers: {

            'Content-Type': 'application/json',

            'Authorization': `Bearer ${token}`

          },

          body: JSON.stringify(productData)

        });

      } catch (err1) {

        console.log('Endpoint 1 failed:', err1);



        try {

          endpoint = `https://revonex-backend.onrender.com/api/stores/${selectedStoreId}/products`;

          response = await fetch(endpoint, {

            method: 'POST',

            headers: {

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${token}`

            },

            body: JSON.stringify(productData)

          });

        } catch (err2) {

          console.log('Endpoint 2 failed:', err2);



          endpoint = `https://revonex-backend.onrender.com/api/stores/${selectedStore.storeSlug}/products`;

          response = await fetch(endpoint, {

            method: 'POST',

            headers: {

              'Content-Type': 'application/json',

              'Authorization': `Bearer ${token}`

            },

            body: JSON.stringify(productData)

          });

        }

      }



      const result = await response.json();



      if (response.ok && result.success) {

        clearTimeout(timeoutId);

        toast.success('🎉 Product created successfully!');



        const event = new CustomEvent('product:created', {

          detail: result.data

        });

        window.dispatchEvent(event);



        window.dispatchEvent(new CustomEvent('dashboard:refresh'));



        resetForm();



        if (onClose) {

          onClose();

        }

      } else {

        throw new Error(result.message || result.error || `Failed to create product (Status: ${response.status})`);

      }



    } catch (error) {

      clearTimeout(timeoutId);

      console.error('❌ Error:', error);

      toast.error(error.message || 'Failed to create product. Check console for details.');

    } finally {

      clearTimeout(timeoutId);

      setLoading(false);

    }

  }, [formData, selectedStoreId, stores, variants, customFields, dimensions, onClose]);



  const resetForm = useCallback(() => {

    setFormData(initialFormData);

    setVariants(initialVariants);

    setCustomFields([]);

    setImages([]);

    setDimensions({ length: '', width: '', height: '' });

    setNewCategory('');

    setNewTag('');

  }, [initialFormData, initialVariants]);



  const calculateProfit = useCallback(() => {

    const price = parseFloat(formData.price) || 0;

    const cost = parseFloat(formData.cost) || 0;

    return price - cost;

  }, [formData.price, formData.cost]);



  const calculateMargin = useCallback(() => {

    const price = parseFloat(formData.price) || 0;

    const cost = parseFloat(formData.cost) || 0;

    if (price === 0) return 0;

    return ((price - cost) / price * 100).toFixed(1);

  }, [formData.price, formData.cost]);



  const handleStoreChange = useCallback((e) => {

    const value = e.target.value;

    setSelectedStoreId(value);

    setFormData(prev => ({ ...prev, storeId: value }));

  }, []);



  const handleTypeChange = useCallback((typeId) => {

    setFormData(prev => ({ ...prev, type: typeId }));

  }, []);



  const handleStatusChange = useCallback((e) => {

    setFormData(prev => ({ ...prev, status: e.target.value }));

  }, []);



  const handleVisibilityChange = useCallback((visibility) => {

    setFormData(prev => ({ ...prev, visibility }));

  }, []);



  const handleDimensionChange = useCallback((field, value) => {

    setDimensions(prev => ({ ...prev, [field]: value }));

  }, []);



  const handleCustomFieldChange = useCallback((id, field, value) => {

    setCustomFields(prev => prev.map(f =>

      f.id === id ? { ...f, [field]: value } : f

    ));

  }, []);



  const handleNewCategoryKeyPress = useCallback((e) => {

    if (e.key === 'Enter') {

      e.preventDefault();

      addCategory();

    }

  }, [addCategory]);



  const handleNewTagKeyPress = useCallback((e) => {

    if (e.key === 'Enter') {

      e.preventDefault();

      addTag();

    }

  }, [addTag]);



  // Calculate memoized values

  const profit = useMemo(() => calculateProfit(), [calculateProfit]);

  const margin = useMemo(() => calculateMargin(), [calculateMargin]);



  return (

    <div className="fixed inset-0 bg-black/80 backdrop-blur-lg z-50 flex items-center justify-center p-4 overflow-y-auto">

      <motion.div

        initial={{ opacity: 0, scale: 0.95 }}

        animate={{ opacity: 1, scale: 1 }}

        exit={{ opacity: 0, scale: 0.95 }}

        transition={{ duration: 0.2 }}

        className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden"

      >

        {/* Header */}

        <div className="border-b border-gray-800 p-6 sticky top-0 bg-gray-900/90 backdrop-blur-lg z-10">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-2xl font-bold flex items-center gap-3">

                <Sparkles className="w-6 h-6 text-purple-400" />

                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">

                  Create New Product

                </span>

              </h2>

              <p className="text-gray-400 text-sm mt-1">Configure your product with advanced options</p>

            </div>

            <div className="flex items-center gap-3">

              <button

                type="button"

                onClick={() => setPreviewMode(!previewMode)}

                className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors flex items-center gap-2"

              >

                {previewMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}

                {previewMode ? 'Edit' : 'Preview'}

              </button>

              <button

                type="button"

                onClick={onClose}

                className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"

              >

                <X className="w-5 h-5" />

              </button>

            </div>

          </div>



          {/* Tabs */}

          <div className="flex gap-1 mt-6 overflow-x-auto pb-2">

            {tabs.map(tab => (

              <motion.button

                key={tab.id}

                type="button"

                whileHover={{ scale: 1.05 }}

                whileTap={{ scale: 0.95 }}

                onClick={() => setActiveTab(tab.id)}

                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab.id

                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'

                  : 'text-gray-400 hover:text-white hover:bg-gray-800'

                  }`}

              >

                {tab.icon}

                {tab.label}

              </motion.button>

            ))}

          </div>

        </div>



        {/* Form Content */}

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">

          {previewMode ? (

            <div className="space-y-6">

              <div className="bg-gray-800/30 border border-gray-800 rounded-2xl p-8">

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                  <div className="space-y-4">

                    {images.length > 0 ? (

                      <div className="aspect-square rounded-xl overflow-hidden">

                        <img

                          src={images[0]}

                          alt="Product preview"

                          className="w-full h-full object-cover"

                        />

                      </div>

                    ) : (

                      <div className="aspect-square rounded-xl bg-gray-800/50 border-2 border-dashed border-gray-700 flex items-center justify-center">

                        <ImageIcon className="w-12 h-12 text-gray-600" />

                      </div>

                    )}

                  </div>

                  <div className="space-y-4">

                    <h1 className="text-3xl font-bold">{formData.name || 'Product Name'}</h1>

                    <div className="flex items-center gap-4">

                      <span className="text-2xl font-bold text-green-400">

                        ${formData.price || '0.00'}

                      </span>

                      {formData.comparePrice && (

                        <span className="text-lg text-gray-400 line-through">

                          ${formData.comparePrice}

                        </span>

                      )}

                    </div>

                    <div className="flex items-center gap-2">

                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${formData.status === 'active'

                        ? 'bg-green-500/20 text-green-400'

                        : 'bg-yellow-500/20 text-yellow-400'

                        }`}>

                        {statusOptions.find(s => s.value === formData.status)?.label || 'Draft'}

                      </span>

                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400">

                        {productTypes.find(t => t.id === formData.type)?.label || 'Digital'}

                      </span>

                    </div>

                    <div className="pt-4 border-t border-gray-800">

                      <h3 className="font-semibold mb-2">Description</h3>

                      <div

                        className="text-gray-300 prose prose-invert max-w-none"

                        dangerouslySetInnerHTML={{ __html: formData.description || 'No description provided' }}

                      />

                    </div>

                  </div>

                </div>

              </div>

            </div>

          ) : (

            <form onSubmit={handleSubmit} className="space-y-8">

              {/* Basic Info Tab */}

              {activeTab === 'basic' && (

                <div className="space-y-6">

                  {/* Store Selection */}

                  {stores.length > 0 ? (

                    <div key="store-selection" className="mb-6">

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Select Store *

                      </label>

                      <select

                        value={selectedStoreId}

                        onChange={handleStoreChange}

                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"

                        required

                      >

                        <option value="">-- Select a store --</option>

                        {stores.map(store => (

                          <option key={store._id} value={store._id}>

                            {store.storeName} ({store.storeSlug})

                          </option>

                        ))}

                      </select>

                      {!selectedStoreId && (

                        <p className="text-red-400 text-sm mt-1">Please select a store</p>

                      )}

                    </div>

                  ) : (

                    <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-800/30 rounded-xl p-6 text-center mb-6">

                      <Store className="w-12 h-12 text-blue-400 mx-auto mb-3" />

                      <h3 className="text-lg font-semibold mb-2">No Store Found</h3>

                      <p className="text-gray-400 mb-4">You need to create a store first before adding products.</p>

                      <Link

                        to="/create-store"

                        className="inline-block px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:opacity-90"

                      >

                        Create Store

                      </Link>

                    </div>

                  )}



                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Product Name *

                      </label>

                      <input

                        type="text"

                        name="name"

                        value={formData.name}

                        onChange={handleInputChange}

                        required

                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"

                        placeholder="Enter product name"

                        key="product-name-input"

                      />

                    </div>

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Product Type

                      </label>

                      <div className="grid grid-cols-2 gap-2">

                        {productTypes.map(type => (

                          <button

                            key={type.id}

                            type="button"

                            onClick={() => handleTypeChange(type.id)}

                            className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${formData.type === type.id

                              ? 'border-purple-500 bg-purple-500/10'

                              : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'

                              }`}

                          >

                            {type.icon}

                            <span className="text-sm font-medium">{type.label}</span>

                            <span className="text-xs text-gray-400 text-center">{type.description}</span>

                          </button>

                        ))}

                      </div>

                    </div>

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Short Description

                    </label>

                    <textarea

                      name="shortDescription"

                      value={formData.shortDescription}

                      onChange={handleInputChange}

                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all h-24"

                      placeholder="Brief description for product listings..."

                      maxLength={200}

                      key="short-description-input"

                    />

                    <div className="text-right text-xs text-gray-500 mt-1">

                      {formData.shortDescription.length}/200 characters

                    </div>

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Full Description *

                    </label>

                    <RichTextEditor

                      content={formData.description}

                      onChange={handleDescriptionChange}

                      placeholder="Detailed product description..."

                    />

                  </div>



                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        SKU (Stock Keeping Unit)

                      </label>

                      <input

                        type="text"

                        name="sku"

                        value={formData.sku}

                        onChange={handleInputChange}

                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"

                        placeholder="SKU-001"

                        key="sku-input"

                      />

                    </div>

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Barcode (ISBN, UPC, etc.)

                      </label>

                      <input

                        type="text"

                        name="barcode"

                        value={formData.barcode}

                        onChange={handleInputChange}

                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"

                        placeholder="1234567890"

                        key="barcode-input"

                      />

                    </div>

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Status

                      </label>

                      <select

                        name="status"

                        value={formData.status}

                        onChange={handleStatusChange}

                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"

                        key="status-select"

                      >

                        {statusOptions.map(option => (

                          <option key={option.value} value={option.value} className={option.color}>

                            {option.label}

                          </option>

                        ))}

                      </select>

                    </div>

                  </div>

                </div>

              )}



              {/* Pricing & Variants Tab */}

              {activeTab === 'variants' && (

                <div className="space-y-6">

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Price *

                      </label>

                      <div className="relative">

                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                          $

                        </span>

                        <input

                          type="number"

                          name="price"

                          value={formData.price}

                          onChange={handleInputChange}

                          required

                          min="0"

                          step="0.01"

                          className="w-full pl-8 pr-3 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"

                          placeholder="0.00"

                          key="price-input"

                        />

                      </div>

                    </div>

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Compare Price (Optional)

                      </label>

                      <div className="relative">

                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                          $

                        </span>

                        <input

                          type="number"

                          name="comparePrice"

                          value={formData.comparePrice}

                          onChange={handleInputChange}

                          min="0"

                          step="0.01"

                          className="w-full pl-8 pr-3 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"

                          placeholder="0.00"

                          key="compare-price-input"

                        />

                      </div>

                    </div>

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Cost (Optional)

                      </label>

                      <div className="relative">

                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                          $

                        </span>

                        <input

                          type="number"

                          name="cost"

                          value={formData.cost}

                          onChange={handleInputChange}

                          min="0"

                          step="0.01"

                          className="w-full pl-8 pr-3 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"

                          placeholder="0.00"

                          key="cost-input"

                        />

                      </div>

                    </div>

                  </div>



                  {/* Profit Calculator */}

                  <div className="bg-gray-800/30 border border-gray-800 rounded-xl p-4">

                    <h4 className="font-semibold mb-3 flex items-center gap-2">

                      <TrendingUp className="w-4 h-4" />

                      Profit Calculator

                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                      <div className="p-3 bg-gray-900/50 rounded-lg">

                        <div className="text-sm text-gray-400">Profit</div>

                        <div className="text-xl font-bold text-green-400">

                          ${profit.toFixed(2)}

                        </div>

                      </div>

                      <div className="p-3 bg-gray-900/50 rounded-lg">

                        <div className="text-sm text-gray-400">Margin</div>

                        <div className="text-xl font-bold text-blue-400">

                          {margin}%

                        </div>

                      </div>

                      <div className="p-3 bg-gray-900/50 rounded-lg">

                        <div className="text-sm text-gray-400">Markup</div>

                        <div className="text-xl font-bold text-purple-400">

                          {formData.cost ? ((profit / parseFloat(formData.cost)) * 100).toFixed(1) : 0}%

                        </div>

                      </div>

                    </div>

                  </div>



                  {/* Variants */}

                  <div className="border border-gray-800 rounded-2xl p-6">

                    <div className="flex items-center justify-between mb-6">

                      <div>

                        <h3 className="text-lg font-semibold">Product Variants</h3>

                        <p className="text-sm text-gray-400">Create different versions of your product</p>

                      </div>

                      <button

                        type="button"

                        onClick={addVariant}

                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-90 transition-opacity"

                      >

                        <Plus className="w-4 h-4 inline mr-2" />

                        Add Variant

                      </button>

                    </div>

                    {variants.map((variant) => (

                      <div key={`variant-${variant.variantId}`} className="border border-gray-800 rounded-xl p-4 space-y-4 mb-4">

                        <div className="flex items-center justify-between">

                          <div className="flex items-center gap-3">

                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-sm">

                              {variants.findIndex(v => v.variantId === variant.variantId) + 1}

                            </div>

                            <h4 className="font-medium">{variant.name}</h4>

                          </div>

                          {variants.length > 1 && (

                            <button

                              type="button"

                              onClick={() => removeVariant(variant.variantId)}

                              className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"

                            >

                              <Trash2 className="w-4 h-4 text-red-400" />

                            </button>

                          )}

                        </div>



                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                          <div>

                            <label className="block text-sm font-medium text-gray-300 mb-2">

                              Variant Name

                            </label>

                            <input

                              type="text"

                              value={variant.name}

                              onChange={(e) => handleVariantChange(variant.variantId, 'name', e.target.value)}

                              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                              placeholder="e.g., Large, Blue, Pro"

                              key={`variant-name-${variant.variantId}`}

                            />

                          </div>

                          <div>

                            <label className="block text-sm font-medium text-gray-300 mb-2">

                              Price

                            </label>

                            <div className="relative">

                              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">

                                $

                              </span>

                              <input

                                type="number"

                                value={variant.price}

                                onChange={(e) => handleVariantChange(variant.variantId, 'price', e.target.value)}

                                min="0"

                                step="0.01"

                                className="w-full pl-8 pr-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                                key={`variant-price-${variant.variantId}`}

                              />

                            </div>

                          </div>

                          <div>

                            <label className="block text-sm font-medium text-gray-300 mb-2">

                              SKU

                            </label>

                            <input

                              type="text"

                              value={variant.sku}

                              onChange={(e) => handleVariantChange(variant.variantId, 'sku', e.target.value)}

                              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                              placeholder="Variant-SKU"

                              key={`variant-sku-${variant.variantId}`}

                            />

                          </div>

                          <div>

                            <label className="block text-sm font-medium text-gray-300 mb-2">

                              Stock

                            </label>

                            <input

                              type="number"

                              value={variant.stock}

                              onChange={(e) => handleVariantChange(variant.variantId, 'stock', e.target.value)}

                              min="0"

                              className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                              key={`variant-stock-${variant.variantId}`}

                            />

                          </div>

                        </div>

                      </div>

                    ))}

                  </div>

                </div>

              )}



              {/* Media Tab */}

              {activeTab === 'media' && (

                <div className="space-y-6">

                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Product Images

                    </label>

                    <div className="border-2 border-dashed border-gray-700 rounded-2xl p-8 text-center hover:border-gray-600 transition-colors">

                      <input

                        type="file"

                        id="image-upload"

                        multiple

                        accept="image/*"

                        onChange={handleImageUpload}

                        className="hidden"

                      />

                      <label htmlFor="image-upload" className="cursor-pointer">

                        <ImageIcon className="w-12 h-12 text-gray-600 mx-auto mb-4" />

                        <p className="text-gray-400 mb-2">Drag & drop images here, or click to browse</p>

                        <p className="text-sm text-gray-500 mb-4">Maximum 10 images • PNG, JPG, GIF, WebP • Max 5MB each</p>

                        <div className="px-6 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors inline-flex items-center gap-2">

                          <Upload className="w-4 h-4" />

                          Upload Images

                        </div>

                      </label>

                    </div>



                    {images.length > 0 && (

                      <div className="mt-6">

                        <div className="flex items-center justify-between mb-4">

                          <h4 className="font-medium">Uploaded Images ({images.length}/10)</h4>

                          <div className="flex items-center gap-2">

                            <input

                              type="checkbox"

                              id="replace-images"

                              checked={formData.replaceImages === 'true'}

                              onChange={(e) => setFormData(prev => ({

                                ...prev,

                                replaceImages: e.target.checked ? 'true' : 'false'

                              }))}

                              className="rounded"

                            />

                            <label htmlFor="replace-images" className="text-sm text-gray-300">

                              Replace existing images

                            </label>

                          </div>

                        </div>



                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">

                          {images.map((image, index) => (

                            <div key={`image-${index}`} className="relative group">

                              <div className="aspect-square rounded-lg overflow-hidden bg-gray-800">

                                <img

                                  src={image}

                                  alt={`Product ${index + 1}`}

                                  className="w-full h-full object-cover"

                                />

                              </div>

                              <button

                                type="button"

                                onClick={() => removeImage(index)}

                                className="absolute top-2 right-2 p-1.5 bg-red-500/90 hover:bg-red-500 rounded-lg transition-colors opacity-0 group-hover:opacity-100"

                              >

                                <Trash2 className="w-3 h-3 text-white" />

                              </button>

                              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">

                                <p className="text-xs text-white truncate">Image {index + 1}</p>

                              </div>

                            </div>

                          ))}

                        </div>

                      </div>

                    )}

                  </div>

                </div>

              )}



              {/* Inventory Tab */}

              {activeTab === 'inventory' && (

                <div className="space-y-6">

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Stock Quantity *

                      </label>

                      <input

                        type="number"

                        name="stock"

                        value={formData.stock}

                        onChange={handleInputChange}

                        min="0"

                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"

                        placeholder="0"

                        key="stock-input"

                      />

                    </div>

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Low Stock Threshold

                      </label>

                      <input

                        type="number"

                        name="lowStockThreshold"

                        value={formData.lowStockThreshold}

                        onChange={handleInputChange}

                        min="0"

                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500"

                        placeholder="10"

                        key="low-stock-input"

                      />

                      <p className="text-xs text-gray-400 mt-1">

                        Get notified when stock falls below this number

                      </p>

                    </div>

                  </div>



                  <div className="bg-gray-800/30 border border-gray-800 rounded-xl p-6">

                    <h4 className="font-semibold mb-4 flex items-center gap-2">

                      <Bell className="w-4 h-4" />

                      Stock Notifications

                    </h4>

                    <div className="space-y-3">

                      <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">

                        <div>

                          <div className="font-medium">Low Stock Alert</div>

                          <div className="text-sm text-gray-400">Get notified when stock is low</div>

                        </div>

                        <label className="relative inline-flex items-center cursor-pointer">

                          <input type="checkbox" className="sr-only peer" defaultChecked />

                          <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>

                        </label>

                      </div>

                      <div className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg">

                        <div>

                          <div className="font-medium">Out of Stock Alert</div>

                          <div className="text-sm text-gray-400">Get notified when stock runs out</div>

                        </div>

                        <label className="relative inline-flex items-center cursor-pointer">

                          <input type="checkbox" className="sr-only peer" defaultChecked />

                          <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>

                        </label>

                      </div>

                    </div>

                  </div>



                  {/* Categories & Tags */}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Categories

                      </label>

                      <div className="space-y-2">

                        <div className="flex gap-2">

                          <input

                            type="text"

                            value={newCategory}

                            onChange={(e) => setNewCategory(e.target.value)}

                            onKeyPress={handleNewCategoryKeyPress}

                            className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                            placeholder="Add a category"

                            key="new-category-input"

                          />

                          <button

                            type="button"

                            onClick={addCategory}

                            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg hover:opacity-90 transition-opacity"

                          >

                            Add

                          </button>

                        </div>

                        <div className="flex flex-wrap gap-2">

                          {formData.categories.map((category, index) => (

                            <span

                              key={`category-${index}`}

                              className="px-3 py-1 bg-gray-800 rounded-full text-sm flex items-center gap-1"

                            >

                              {category}

                              <button

                                type="button"

                                onClick={() => removeCategory(category)}

                                className="text-gray-400 hover:text-white"

                              >

                                ×

                              </button>

                            </span>

                          ))}

                        </div>

                      </div>

                    </div>



                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">

                        Tags

                      </label>

                      <div className="space-y-2">

                        <div className="flex gap-2">

                          <input

                            type="text"

                            value={newTag}

                            onChange={(e) => setNewTag(e.target.value)}

                            onKeyPress={handleNewTagKeyPress}

                            className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                            placeholder="Add a tag"

                            key="new-tag-input"

                          />

                          <button

                            type="button"

                            onClick={addTag}

                            className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg hover:opacity-90 transition-opacity"

                          >

                            Add

                          </button>

                        </div>

                        <div className="flex flex-wrap gap-2">

                          {formData.tags.map((tag, index) => (

                            <span

                              key={`tag-${index}`}

                              className="px-3 py-1 bg-gray-800 rounded-full text-sm flex items-center gap-1"

                            >

                              {tag}

                              <button

                                type="button"

                                onClick={() => removeTag(tag)}

                                className="text-gray-400 hover:text-white"

                              >

                                ×

                              </button>

                            </span>

                          ))}

                        </div>

                      </div>

                    </div>

                  </div>

                </div>

              )}



              {/* SEO Tab */}

              {activeTab === 'seo' && (

                <div className="space-y-6">

                  <div className="bg-gradient-to-r from-cyan-900/20 to-blue-900/20 border border-cyan-800/30 rounded-xl p-6">

                    <h4 className="font-semibold mb-2 flex items-center gap-2">

                      <Globe className="w-4 h-4" />

                      SEO Optimization

                    </h4>

                    <p className="text-sm text-gray-400 mb-4">

                      Optimize your product for search engines. Leave empty to use product title and description.

                    </p>



                    <div className="space-y-4">

                      <div>

                        <label className="block text-sm font-medium text-gray-300 mb-2">

                          SEO Title

                        </label>

                        <input

                          type="text"

                          name="seoTitle"

                          value={formData.seoTitle}

                          onChange={handleInputChange}

                          className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"

                          placeholder="If empty, product name will be used"

                          maxLength={60}

                          key="seo-title-input"

                        />

                        <div className="flex justify-between mt-1">

                          <span className="text-xs text-gray-400">Recommended: 50-60 characters</span>

                          <span className="text-xs text-gray-500">{formData.seoTitle.length}/60</span>

                        </div>

                      </div>



                      <div>

                        <label className="block text-sm font-medium text-gray-300 mb-2">

                          SEO Description

                        </label>

                        <textarea

                          name="seoDescription"

                          value={formData.seoDescription}

                          onChange={handleInputChange}

                          className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 h-32"

                          placeholder="If empty, product description will be used"

                          maxLength={160}

                          key="seo-description-input"

                        />

                        <div className="flex justify-between mt-1">

                          <span className="text-xs text-gray-400">Recommended: 150-160 characters</span>

                          <span className="text-xs text-gray-500">{formData.seoDescription.length}/160</span>

                        </div>

                      </div>



                      <div>

                        <label className="block text-sm font-medium text-gray-300 mb-2">

                          SEO Keywords

                        </label>

                        <input

                          type="text"

                          name="seoKeywords"

                          value={formData.seoKeywords}

                          onChange={handleInputChange}

                          className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"

                          placeholder="keyword1, keyword2, keyword3"

                          key="seo-keywords-input"

                        />

                        <p className="text-xs text-gray-400 mt-1">

                          Separate keywords with commas

                        </p>

                      </div>

                    </div>

                  </div>



                  <div className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border border-green-800/30 rounded-xl p-6">

                    <h4 className="font-semibold mb-2 flex items-center gap-2">

                      <BarChart className="w-4 h-4" />

                      SEO Preview

                    </h4>

                    <p className="text-sm text-gray-400 mb-4">How your product will appear in search results</p>



                    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">

                      <div className="text-blue-600 font-medium text-lg mb-1">

                        {formData.seoTitle || formData.name || 'Product Title'}

                      </div>

                      <div className="text-green-700 text-sm mb-2">

                        https://yourstore.com/products/{formData.name?.toLowerCase().replace(/\s+/g, '-') || 'product-name'}

                      </div>

                      <div className="text-gray-700 text-sm">

                        {formData.seoDescription || formData.shortDescription || 'Product description will appear here...'}

                      </div>

                    </div>

                  </div>

                </div>

              )}



              {/* Advanced Tab */}

              {activeTab === 'advanced' && (

                <div className="space-y-6">

                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Visibility

                    </label>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                      {visibilityOptions.map(option => (

                        <button

                          key={`visibility-${option.value}`}

                          type="button"

                          onClick={() => handleVisibilityChange(option.value)}

                          className={`p-4 rounded-xl border text-left transition-all ${formData.visibility === option.value

                            ? 'border-purple-500 bg-purple-500/10'

                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'

                            }`}

                        >

                          <div className="font-medium mb-1">{option.label}</div>

                          <div className="text-sm text-gray-400">{option.description}</div>

                        </button>

                      ))}

                    </div>

                  </div>



                  {/* Custom Fields */}

                  <div className="border border-gray-800 rounded-xl p-6">

                    <div className="flex items-center justify-between mb-6">

                      <div>

                        <h3 className="text-lg font-semibold">Custom Fields</h3>

                        <p className="text-sm text-gray-400">Add additional information fields for this product</p>

                      </div>

                      <button

                        type="button"

                        onClick={addCustomField}

                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-90 transition-opacity"

                      >

                        <Plus className="w-4 h-4 inline mr-2" />

                        Add Field

                      </button>

                    </div>



                    {customFields.length > 0 ? (

                      <div className="space-y-4">

                        {customFields.map(field => (

                          <div key={`custom-field-${field.id}`} className="border border-gray-800 rounded-lg p-4">

                            <div className="flex items-center justify-between mb-4">

                              <div className="font-medium">Custom Field #{field.id}</div>

                              <button

                                type="button"

                                onClick={() => removeCustomField(field.id)}

                                className="p-1 hover:bg-red-500/10 rounded-lg transition-colors"

                              >

                                <Trash2 className="w-4 h-4 text-red-400" />

                              </button>

                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                              <input

                                type="text"

                                placeholder="Field Label"

                                value={field.label}

                                onChange={(e) => handleCustomFieldChange(field.id, 'label', e.target.value)}

                                className="px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                              />

                              <select

                                value={field.type}

                                onChange={(e) => handleCustomFieldChange(field.id, 'type', e.target.value)}

                                className="px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                              >

                                <option value="text">Text</option>

                                <option value="number">Number</option>

                                <option value="textarea">Textarea</option>

                                <option value="select">Dropdown</option>

                                <option value="checkbox">Checkbox</option>

                                <option value="file">File Upload</option>

                              </select>

                              <label className="flex items-center gap-2">

                                <input

                                  type="checkbox"

                                  checked={field.required}

                                  onChange={(e) => handleCustomFieldChange(field.id, 'required', e.target.checked)}

                                  className="rounded"

                                />

                                <span className="text-sm text-gray-300">Required</span>

                              </label>

                            </div>

                          </div>

                        ))}

                      </div>

                    ) : (

                      <div className="text-center py-8 text-gray-500">

                        <Hash className="w-12 h-12 mx-auto mb-3 opacity-50" />

                        <p>No custom fields added yet</p>

                        <p className="text-sm mt-1">Add custom fields to collect additional information from customers</p>

                      </div>

                    )}

                  </div>



                  {/* Shipping Dimensions */}

                  {formData.type === 'physical' && (

                    <div className="border border-gray-800 rounded-xl p-6">

                      <h3 className="text-lg font-semibold mb-4">Shipping Dimensions</h3>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        <div>

                          <label className="block text-sm font-medium text-gray-300 mb-2">

                            Length (cm)

                          </label>

                          <input

                            type="number"

                            value={dimensions.length}

                            onChange={(e) => handleDimensionChange('length', e.target.value)}

                            min="0"

                            step="0.1"

                            className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                            key="dimension-length"

                          />

                        </div>

                        <div>

                          <label className="block text-sm font-medium text-gray-300 mb-2">

                            Width (cm)

                          </label>

                          <input

                            type="number"

                            value={dimensions.width}

                            onChange={(e) => handleDimensionChange('width', e.target.value)}

                            min="0"

                            step="0.1"

                            className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                            key="dimension-width"

                          />

                        </div>

                        <div>

                          <label className="block text-sm font-medium text-gray-300 mb-2">

                            Height (cm)

                          </label>

                          <input

                            type="number"

                            value={dimensions.height}

                            onChange={(e) => handleDimensionChange('height', e.target.value)}

                            min="0"

                            step="0.1"

                            className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                            key="dimension-height"

                          />

                        </div>

                      </div>

                      <div className="mt-4">

                        <label className="block text-sm font-medium text-gray-300 mb-2">

                          Weight (kg)

                        </label>

                        <input

                          type="number"

                          name="weight"

                          value={formData.weight}

                          onChange={handleInputChange}

                          min="0"

                          step="0.01"

                          className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white"

                          key="weight-input"

                        />

                      </div>

                    </div>

                  )}

                </div>

              )}

            </form>

          )}

        </div>



        {/* Footer Actions */}

        <div className="border-t border-gray-800 p-6 bg-gray-900/90 backdrop-blur-lg sticky bottom-0">

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

            <div className="text-sm text-gray-400">

              Creating as: <span className="text-white font-medium">{user?.name || 'Admin'}</span>

            </div>



            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">

              <button

                type="button"

                onClick={onClose}

                className="px-6 py-2 rounded-lg border border-gray-700 text-gray-400 hover:bg-gray-800 transition-colors"

                disabled={loading}

              >

                Cancel

              </button>



              <button

                type="button"

                className="px-6 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"

                disabled={loading}

              >

                <Save className="w-4 h-4" />

                Save as Draft

              </button>



              <button

                type="submit"

                onClick={handleSubmit}

                disabled={loading}

                className="px-8 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"

              >

                {loading ? (

                  <>

                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />

                    Creating...

                  </>

                ) : (

                  <>

                    <Sparkles className="w-4 h-4" />

                    Create Product

                  </>

                )}

              </button>

            </div>

          </div>

        </div>

      </motion.div>

    </div>

  );

};



export default React.memo(AddProduct);
