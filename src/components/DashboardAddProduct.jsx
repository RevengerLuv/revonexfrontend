// components/DashboardAddProduct.jsx - FIXED VERSION (Inlined Tabs)

import React, { useState, useEffect, useRef } from 'react';

import { motion } from 'framer-motion';

import {

  X, Upload, Package, DollarSign, Tag, FileText, Loader, Store,

  Plus, Trash2, Image as ImageIcon, Link as LinkIcon, Code, Type, Palette,

  ShoppingCart, Settings, Eye, EyeOff, Calendar, Users, CreditCard, Globe,

  ChevronDown, ChevronUp, Sparkles, Save, Box, Hash, Layers,

  FileCode, Bell, Shield, Zap, BarChart, TrendingUp, Download,

  CheckCircle, AlertCircle, Truck

} from 'lucide-react';

import api from '../services/api';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';

import RichTextEditor from './RichTextEditor';
import DropshippingInventorySelector from './dashboard/DropshippingInventorySelector';



const DashboardAddProduct = ({ store, onClose, onProductAdded, productToEdit }) => {

  const [activeTab, setActiveTab] = useState('basic');

  const [uploading, setUploading] = useState(false);

  const [inventoryType, setInventoryType] = useState('none');

  const [inventoryItems, setInventoryItems] = useState([]);

  const [productLimits, setProductLimits] = useState(null);



  // Use state for ALL inputs to ensure data is not lost when tabs switch

  const [formData, setFormData] = useState({

    name: '',

    price: '',

    priceUSD: '',

    comparePrice: '',

    cost: '',

    sku: '',

    barcode: '',

    shortDescription: '',

    description: '',

    stock: '',

    lowStock: '10',

    weight: '',

    seoTitle: '',

    seoDescription: '',

    seoKeywords: '',

    newCategory: '',

    newTag: ''

  });



  const handleInputChange = (e) => {

    const { name, value } = e.target;

    setFormData(prev => ({ ...prev, [name]: value }));

  };



  // State for selects and other components that need controlled values

  const [productType, setProductType] = useState('digital');

  const [status, setStatus] = useState('active');

  const [visibility, setVisibility] = useState('public');

  const [currencyPreference, setCurrencyPreference] = useState('INR');

  const [cryptoCoin, setCryptoCoin] = useState('BTC');



  // For arrays that trigger re-renders when updated

  const [categories, setCategories] = useState([]);

  const [tags, setTags] = useState([]);



  const [variants, setVariants] = useState([{

    variantId: 'default',

    name: 'Default',
    price: '',

    priceUSD: '',

    currencyPreference: 'INR',

    cryptoCoin: 'BTC',

    comparePrice: '',

    sku: '',

    stock: '',

    image: null,

    options: []

  }]);



  const [customFields, setCustomFields] = useState([]);

  const [images, setImages] = useState([]);

  // Phase 3: Dropshipping product linking
  const [dropshippingMeta, setDropshippingMeta] = useState(null);
  const [showDropshippingSelector, setShowDropshippingSelector] = useState(false);

  const handleDropshippingSelect = (data) => {
    setFormData(prev => ({
      ...prev,
      name: data.name,
      description: data.description,
      price: data.price.toString(),
      shortDescription: '',
    }));
    if (data.category) setCategories([data.category]);
    if (data.images && data.images.length > 0) {
      setImages(data.images);
      setFiles([]); // URL images, not File objects
    }
    setDropshippingMeta(data.dropshippingMeta);
  };

  const clearDropshippingSelection = () => {
    setDropshippingMeta(null);
    setFormData(prev => ({ ...prev, name: '', description: '', price: '', shortDescription: '' }));
    setCategories([]);
    setImages([]);
    setFiles([]);
  };

  const [dimensions, setDimensions] = useState({

    length: '',

    width: '',

    height: ''
  });



  const [files, setFiles] = useState([]);



  // Populate form if editing

  useEffect(() => {

    if (productToEdit) {

      setFormData({

        name: productToEdit.name || '',

        price: productToEdit.price || '',

        priceUSD: productToEdit.priceUSD || '',

        comparePrice: productToEdit.comparePrice || '',

        cost: productToEdit.cost || '',

        sku: productToEdit.sku || '',

        barcode: productToEdit.barcode || '',

        shortDescription: productToEdit.shortDescription || '',

        description: productToEdit.description || '',

        stock: productToEdit.stock || '',

        lowStock: productToEdit.lowStockThreshold || '10',

        weight: productToEdit.weight || '',

        seoTitle: productToEdit.seo?.title || '',

        seoDescription: productToEdit.seo?.description || '',

        seoKeywords: productToEdit.seo?.keywords?.join(', ') || '',

        newCategory: '',

        newTag: ''

      });



      setProductType(productToEdit.type || 'digital');

      setStatus(productToEdit.status || 'active');

      setVisibility(productToEdit.visibility || 'public');

      setCurrencyPreference(productToEdit.currencyPreference || 'INR');

      setCryptoCoin(productToEdit.cryptoCoin || 'BTC');

      setCategories(productToEdit.categories || (productToEdit.category ? [productToEdit.category] : []));

      setTags(productToEdit.tags || []);



      if (productToEdit.variants && productToEdit.variants.length > 0) {

        setVariants(productToEdit.variants);

      }



      if (productToEdit.images && productToEdit.images.length > 0) {
        const previewImages = productToEdit.images.map(img =>
          img.startsWith('http') ? img : `${api.defaults.baseURL}/uploads/${img}`
        );
        setImages(previewImages);
      }



      if (productToEdit.dimensions) {

        setDimensions(productToEdit.dimensions);

      }



      if (productToEdit.inventory) {

        setInventoryType(productToEdit.inventory.type || 'none');

        if (productToEdit.inventory.items && Array.isArray(productToEdit.inventory.items)) {

          setInventoryItems(productToEdit.inventory.items.map((item, idx) => ({

            id: item._id || `existing_${idx}`,

            details: item.details || '',

            color: item.color || '#000000',

            existingFile: item.fileName,

            existingFileUrl: item.fileUrl,

            existingPhoto: item.photoUrl,

            file: null,

            image: null

          })));

        } else {

          setInventoryItems([]);

        }

      }

    }

  }, [productToEdit]);



  useEffect(() => {
    const fetchProductLimits = async () => {
      try {
        const response = await api.get('/api/products/limits');
        if (response.data.success) {
          console.log('Fetched product limits:', response.data.data);
          setProductLimits(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching product limits:', error);
      }
    };

    fetchProductLimits();
  }, []);



  const isPhysicalStore = store?.storeType === 'physical';



  const tabs = [

    { id: 'basic', label: 'Basic Info', icon: <FileText className="w-4 h-4" /> },

    { id: 'variants', label: 'Variants', icon: <Package className="w-4 h-4" /> },

    { id: 'media', label: 'Media', icon: <ImageIcon className="w-4 h-4" /> },

    { id: 'inventory', label: 'Inventory', icon: <Box className="w-4 h-4" /> },

    ...(isPhysicalStore ? [{ id: 'shipping', label: 'Shipping', icon: <Truck className="w-4 h-4" /> }] : []),

    { id: 'seo', label: 'SEO', icon: <Globe className="w-4 h-4" /> },

  ];



  const productTypes = [

    ...(isPhysicalStore ? [{ id: 'physical', label: 'Physical', icon: <Package className="w-4 h-4" />, description: 'Physical items that require shipping' }] : []),

    { id: 'digital', label: 'Digital', icon: <FileCode className="w-4 h-4" />, description: 'Downloadable files, software, etc.' },

    { id: 'service', label: 'Service', icon: <Users className="w-4 h-4" />, description: 'Services or consultations' },

    { id: 'subscription', label: 'Subscription', icon: <Bell className="w-4 h-4" />, description: 'Recurring payments' }

  ];



  const statusOptions = [

    { value: 'draft', label: 'Draft', color: 'text-yellow-400' },

    { value: 'active', label: 'Active', color: 'text-green-400' },

    { value: 'inactive', label: 'Inactive', color: 'text-gray-400' },

    { value: 'archived', label: 'Archived', color: 'text-red-400' }

  ];



  const visibilityOptions = [

    { value: 'public', label: 'Public', description: 'Visible to everyone' },

    { value: 'private', label: 'Private', description: 'Only visible with link' },

    { value: 'unlisted', label: 'Unlisted', description: 'Not listed but accessible' }

  ];



  const handleVariantChange = (variantId, field, value) => {

    setVariants(prev => prev.map(v =>

      v.variantId === variantId ? { ...v, [field]: value } : v

    ));

  };



  const addVariant = () => {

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

  };



  const removeVariant = (variantId) => {

    if (variants.length > 1) {
      setVariants(prev => prev.filter(v => v.variantId !== variantId));
    }

  };



  const handleImageUpload = async (e) => {

    const newFiles = Array.from(e.target.files);



    // Check maximum number of images (2)

    if (images.length + newFiles.length > 2) {

      toast.error('Maximum 2 images allowed');

      return;

    }



    // Check file size (5MB each)

    const maxSize = 5 * 1024 * 1024; // 5MB in bytes

    const oversizedFiles = newFiles.filter(file => file.size > maxSize);

    if (oversizedFiles.length > 0) {

      toast.error('Each image must be 5MB or smaller');

      return;

    }



    const imageUrls = newFiles.map(file => URL.createObjectURL(file));

    setImages(prev => [...prev, ...imageUrls]);

    setFiles(prev => [...prev, ...newFiles]);

    toast.success(`${newFiles.length} image(s) added`);

  };



  const removeImage = (index) => {
    setImages(prev => {

      const newImages = [...prev];

      URL.revokeObjectURL(newImages[index]);

      newImages.splice(index, 1);

      return newImages;

    });

    setFiles(prev => {

      const newFiles = [...prev];

      newFiles.splice(index, 1);

      return newFiles;

    });

  };



  // Force update for React to re-render when categories/tags change

  const [, forceUpdate] = useState();



  const addCategory = (e) => {

    if (e) e.preventDefault();

    const category = formData.newCategory?.trim() || '';

    if (category && !categories.includes(category)) {

      setCategories(prev => [...prev, category]);

      setFormData(prev => ({ ...prev, newCategory: '' }));

    }

    return false;

  };



  const removeCategory = (category) => {

    setCategories(prev => prev.filter(c => c !== category));

  };



  const addTag = (e) => {

    if (e) e.preventDefault();

    const tag = formData.newTag?.trim() || '';

    if (tag && !tags.includes(tag)) {

      setTags(prev => [...prev, tag]);

      setFormData(prev => ({ ...prev, newTag: '' }));

    }

    return false;

  };



  const removeTag = (tag) => {

    setTags(prev => prev.filter(t => t !== tag));

  };



  const handleSubmit = async (e) => {

    e.preventDefault();



    if (!store) {

      toast.error('Please select a store first');

      return;

    }



    // Only check limits if NOT editing

    if (!productToEdit && productLimits && !productLimits.canCreate) {

      toast.error(`Product limit reached! Please Upgrade Your Plan To Starter Plan. Your ${productLimits.plan} plan allows only ${productLimits.maxProducts} products.`);

      return;

    }



    // Get values from state

    const {

      name, price, priceUSD, comparePrice, cost, sku, barcode,

      shortDescription, stock, lowStock: lowStockThreshold, weight,

      seoTitle, seoDescription, seoKeywords, description

    } = formData;



    // Validation

    if (!name || name.trim() === '') {

      toast.error('Product name is required');

      setActiveTab('basic');

      return;

    }



    if (currencyPreference === 'INR' && (!price || parseFloat(price) <= 0)) {

      toast.error('Valid price is required');

      setActiveTab('basic');

      return;

    }



    if (currencyPreference === 'USD' && (!priceUSD || parseFloat(priceUSD) <= 0)) {

      toast.error('Valid USD price is required');

      setActiveTab('basic');

      return;

    }



    setUploading(true);



    const timeoutId = setTimeout(() => {

      setUploading(false);

      toast.error('Request timed out. Please try again.');

    }, 30000);



    try {

      const token = localStorage.getItem('token');

      if (!token) {

        throw new Error('No authentication token found');

      }



      // Create FormData

      const formDataToSend = new FormData();



      // Add REQUIRED fields from error message

      formDataToSend.append('name', name.trim());

      formDataToSend.append('description', description || '');

      formDataToSend.append('shortDescription', shortDescription || '');



      if (currencyPreference === 'USD') {

        formDataToSend.append('price', 0); // Placeholder for INR field

        formDataToSend.append('priceUSD', parseFloat(priceUSD) || 0);

        formDataToSend.append('currencyPreference', 'USD');

        formDataToSend.append('cryptoCoin', cryptoCoin);

      } else {

        formDataToSend.append('price', parseFloat(price) || 0);

        formDataToSend.append('currencyPreference', 'INR');

      }



      formDataToSend.append('type', productType);

      formDataToSend.append('status', status);

      formDataToSend.append('visibility', visibility);

      formDataToSend.append('inventoryType', inventoryType);

      if (inventoryType === 'manual' && inventoryItems.length > 0) {

        // Prepare plain object for JSON (excluding file objects)

        const itemsToSubmit = inventoryItems.map(item => ({

          details: item.details,

          color: item.color,

          // Preserve existing file info if no new file uploaded

          fileUrl: item.existingFileUrl,

          fileName: item.existingFile,

          photoUrl: item.existingPhoto,

          status: 'available'

        }));



        formDataToSend.append('inventoryItems', JSON.stringify(itemsToSubmit));



        // Append files with specific fieldnames for mapping in backend

        inventoryItems.forEach((item, index) => {

          if (item.file) {

            formDataToSend.append(`inventory_file_${index}`, item.file);

          }

          if (item.image) {

            formDataToSend.append(`inventory_image_${index}`, item.image);

          }

        });

      }

      // ✅ CRITICAL FIX: Add all required fields

      formDataToSend.append('category', categories.length > 0 ? categories[0] : 'General');

      if (!productToEdit) {

        formDataToSend.append('slug', name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-6));

      }

      formDataToSend.append('storeId', store._id || store.id);



      // Add store field as well

      formDataToSend.append('store', store._id || store.id);



      // Add other optional fields

      if (comparePrice) {

        formDataToSend.append('comparePrice', parseFloat(comparePrice));

      }

      if (stock) {

        formDataToSend.append('stock', parseInt(stock));

      }

      if (sku) {

        formDataToSend.append('sku', sku);

      }

      if (categories && categories.length > 0) {

        formDataToSend.append('categories', JSON.stringify(categories));

      }

      if (tags && tags.length > 0) {

        formDataToSend.append('tags', JSON.stringify(tags));

      }

      if (lowStockThreshold) {

        formDataToSend.append('lowStockThreshold', lowStockThreshold);

      }

      if (weight) {

        formDataToSend.append('weight', weight);

      }

      if (seoTitle) {

        formDataToSend.append('seoTitle', seoTitle);

      }

      if (seoDescription) {

        formDataToSend.append('seoDescription', seoDescription);

      }

      if (seoKeywords) {

        formDataToSend.append('seoKeywords', seoKeywords);

      }



      // Add variants if any

      if (variants.length > 0) {

        formDataToSend.append('variants', JSON.stringify(variants));

      }



      // Add dimensions if physical product

      if (productType === 'physical') {

        formDataToSend.append('dimensions', JSON.stringify(dimensions));

      }



      // Add images

      files.forEach((file, index) => {

        formDataToSend.append('images', file);

      });

      // Phase 3: Add dropshipping meta if linked
      if (dropshippingMeta && dropshippingMeta.isDropshipped) {
        formDataToSend.append('dropshippingMeta', JSON.stringify(dropshippingMeta));
      }



      const resolvedStoreId = store._id || store.id;
      console.log('📤 Submitting form data...', { storeId: resolvedStoreId, storeName: store.storeName });

      if (!resolvedStoreId) {
        toast.error('Store ID is missing. Please re-select your store.');
        setUploading(false);
        clearTimeout(timeoutId);
        return;
      }

      const response = await api({
        url: productToEdit
          ? `/api/products/${productToEdit._id}?storeId=${resolvedStoreId}`
          : `/api/products/?storeId=${resolvedStoreId}`,
        method: productToEdit ? 'PUT' : 'POST',
        data: formDataToSend
      });



      const result = response.data;
      console.log('📩 Response:', result);
      clearTimeout(timeoutId);



      clearTimeout(timeoutId);



      if (result.success) {

        toast.success('🎉 Product created successfully!');



        // Dispatch event to refresh products

        const event = new CustomEvent('product:created', {

          detail: result.data

        });

        window.dispatchEvent(event);



        // Refresh product limits from server immediately after successful creation
        try {
          const limitsResponse = await api.get('/api/products/limits');
          if (limitsResponse.data.success) {
            setProductLimits(limitsResponse.data.data);
          }
        } catch (error) {
          console.error('Error refreshing product limits:', error);
        }



        // Close modal after successful creation

        onClose?.();



        // Reset form

        resetForm();



        // Call callbacks

        onProductAdded?.();

      } else {

        throw new Error(result.error || 'Failed to create product');

      }



    } catch (error) {
      clearTimeout(timeoutId);
      console.error('❌ Error creating product:', error);

      const errorData = error.response?.data || {};
      if (errorData.limitReached) {
        toast.error(`Product limit reached! Your ${errorData.plan} plan allows up to ${errorData.maxLimit} products. Please upgrade to create more products.`);
        
        // Refresh limits after error
        try {
          const limitsResponse = await api.get('/api/products/limits');
          if (limitsResponse.data.success) {
            setProductLimits(limitsResponse.data.data);
          }
        } catch (refreshError) {
          console.error('Error refreshing product limits:', refreshError);
        }
      } else {
        toast.error(error.message || errorData.error || 'Failed to create product. Check console for details.');
      }

    } finally {

      clearTimeout(timeoutId);

      setUploading(false);

    }

  };



  const resetForm = () => {

    // Reset state

    setFormData({

      name: '',

      price: '',

      priceUSD: '',

      comparePrice: '',

      cost: '',

      sku: '',

      barcode: '',

      shortDescription: '',

      description: '',

      stock: '',

      lowStock: '10',

      weight: '',

      seoTitle: '',

      seoDescription: '',

      seoKeywords: '',

      newCategory: '',

      newTag: ''

    });



    setCategories([]);

    setTags([]);

    setProductType('digital');

    setStatus('active');

    setVisibility('public');

    setVariants([{

      variantId: 'default',

      name: 'Default',

      price: '',

      comparePrice: '',

      sku: '',

      stock: '',

      image: null,

      options: []

    }]);

    setCustomFields([]);

    setImages([]);

    setFiles([]);

    setDimensions({

      length: '',

      width: '',

      height: ''

    });

    setInventoryType('none');

    setInventoryItems([]);

    setDropshippingMeta(null);

  };



  return (

    <div className="bg-gradient-to-br from-gray-900/30 via-gray-900/20 to-gray-900/10 border border-gray-800/50 rounded-2xl p-6 backdrop-blur-sm max-h-[90vh] overflow-y-auto">

      <div className="flex items-center justify-between mb-6">

        <div>

          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">

            {productToEdit ? 'Edit Product' : 'Add New Product'}

          </h2>

          <p className="text-gray-400 text-sm mt-1">

            {productToEdit ? 'Update your product details' : 'Add a new product to your empire'}

          </p>

        </div>

        <button

          onClick={onClose}

          className="p-2 rounded-lg hover:bg-gray-800/30 transition-colors"

        >

          <X className="w-5 h-5" />

        </button>

      </div>



      {!store ? (

        <div className="text-center py-8">

          <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />

          <h3 className="text-xl font-semibold text-gray-400 mb-2">No Store Selected</h3>

          <p className="text-gray-500 mb-4">Please select a store from the sidebar</p>

        </div>

      ) : (

        <>

          {/* Product Limits Display */}

          {productLimits && (

            <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-blue-900/20 to-purple-900/20 border border-blue-800/30">

              <div className="flex items-center justify-between mb-2">

                <div>

                  <div className="text-sm font-medium">Product Limit: {productLimits.currentCount}/{productLimits.maxLimit}</div>

                  <div className="text-xs text-gray-400">

                    {productLimits.plan.charAt(0).toUpperCase() + productLimits.plan.slice(1)} Plan

                  </div>

                </div>

                <div className={`px-2 py-1 rounded text-xs font-medium ${productLimits.canCreate

                  ? 'bg-green-500/20 text-green-400'

                  : 'bg-red-500/20 text-red-400'

                  }`}>

                  {productLimits.canCreate

                    ? `${productLimits.remaining} remaining`

                    : 'Limit Reached. Please Upgrade to Starter Plan.'

                  }

                </div>

              </div>



              {/* Progress bar */}

              <div className="mt-2">

                <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">

                  <div

                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"

                    style={{

                      width: `${Math.min((productLimits.currentCount / productLimits.maxLimit) * 100, 100)}%`

                    }}

                  />

                </div>

              </div>



              {/* Upgrade prompt when near limit */}

              {productLimits.currentCount >= productLimits.maxLimit * 0.8 && (

                <div className="mt-2 text-xs text-yellow-400">

                  {productLimits.currentCount >= productLimits.maxLimit

                    ? 'You have reached your product limit. Upgrade your plan to add more products.'

                    : `You've used ${Math.round((productLimits.currentCount / productLimits.maxLimit) * 100)}% of your limit.`

                  }

                </div>

              )}

            </div>

          )}



          <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-purple-900/20 to-pink-900/10 border border-purple-800/30">

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">

                <Store className="w-5 h-5" />

              </div>

              <div>

                <h3 className="font-medium">{store.storeName}</h3>

                <p className="text-sm text-gray-400">store/{store.storeSlug}</p>

              </div>

            </div>

          </div>



          {/* Tab Navigation */}

          <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-800 pb-4">

            {tabs.map(tab => (

              <button

                key={tab.id}

                type="button"

                onClick={() => setActiveTab(tab.id)}

                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${activeTab === tab.id

                  ? 'bg-purple-600 text-white'

                  : 'bg-gray-800/50 text-gray-300 hover:bg-gray-800'

                  }`}

              >

                {tab.icon}

                <span className="hidden sm:inline">{tab.label}</span>

              </button>

            ))}

          </div>



          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Tab Content - INLINED to prevent re-renders */}

            {activeTab === 'basic' && (

              <div className="space-y-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div className="md:col-span-2">

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Product Name *

                    </label>

                    <input

                      name="name"

                      value={formData.name}

                      onChange={handleInputChange}

                      type="text"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="Enter product name"

                      required

                    />

                  </div>

                  {/* Phase 3: Dropshipping Inventory Selector */}
                  {!productToEdit && (
                    <div className="md:col-span-2">
                      <div className="border border-dashed border-gray-700/60 rounded-xl p-4 bg-gray-800/20">
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="w-4 h-4 text-teal-400" />
                          <span className="text-sm font-medium text-gray-300">Source from Dropshipping Inventory</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-400 font-bold uppercase tracking-wider">Dropshipping</span>
                        </div>
                        {dropshippingMeta ? (
                          <div className="flex items-center gap-3 mt-2 bg-teal-500/10 border border-teal-500/30 rounded-lg px-3 py-2">
                            <CheckCircle className="w-4 h-4 text-teal-400 flex-shrink-0" />
                            <span className="text-sm text-teal-300 flex-1 truncate">Linked to dropshipping product</span>
                            <button type="button" onClick={clearDropshippingSelection} className="text-gray-400 hover:text-red-400 p-0.5"><X className="w-4 h-4" /></button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowDropshippingSelector(true)}
                            className="mt-1 w-full py-2.5 border border-gray-700 hover:border-teal-500/50 rounded-lg text-sm text-gray-400 hover:text-teal-400 transition-colors"
                          >
                            Select a Dropshipping Product
                          </button>
                        )}
                      </div>
                      {showDropshippingSelector && (
                        <DropshippingInventorySelector
                          storeId={store?._id || store?.id}
                          onSelect={handleDropshippingSelect}
                          onClose={() => setShowDropshippingSelector(false)}
                        />
                      )}
                    </div>
                  )}



                  <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">

                    <div>

                      <label className="block text-sm font-medium text-gray-300 mb-2">Pricing Mode</label>

                      <div className="flex gap-2">

                        <button

                          type="button"

                          onClick={() => setCurrencyPreference('INR')}

                          className={`flex-1 py-3 px-3 rounded-xl border transition-all text-sm font-medium flex items-center justify-center gap-2 ${currencyPreference === 'INR'

                            ? 'bg-purple-600/20 border-purple-500 text-purple-400'

                            : 'bg-gray-800/50 border-gray-800 text-gray-500 hover:border-gray-700'

                            }`}

                        >

                          <CreditCard className="w-4 h-4" />

                          INR (UPI)

                        </button>

                        <button

                          type="button"

                          onClick={() => setCurrencyPreference('USD')}

                          className={`flex-1 py-3 px-3 rounded-xl border transition-all text-sm font-medium flex items-center justify-center gap-2 ${currencyPreference === 'USD'

                            ? 'bg-orange-600/20 border-orange-500 text-orange-400'

                            : 'bg-gray-800/50 border-gray-800 text-gray-500 hover:border-gray-700'

                            }`}

                        >

                          <Sparkles className="w-4 h-4" />

                          USD (Crypto)

                        </button>

                      </div>

                    </div>



                    {currencyPreference === 'USD' ? (

                      <div className="grid grid-cols-2 gap-4">

                        <div>

                          <label className="block text-sm font-medium text-gray-300 mb-2">Price ($) *</label>

                          <div className="relative">

                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>

                            <input

                              name="priceUSD"

                              value={formData.priceUSD}

                              onChange={handleInputChange}

                              type="number"

                              step="0.01"

                              min="0"

                              className="w-full pl-8 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"

                              placeholder="0.00"

                              required

                            />

                          </div>

                        </div>

                        <div>

                          <label className="block text-sm font-medium text-gray-300 mb-2">Crypto Coin</label>

                          <select

                            value={cryptoCoin}

                            onChange={(e) => setCryptoCoin(e.target.value)}

                            className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"

                          >

                            <option value="BTC">Bitcoin (BTC)</option>

                            <option value="LTC">Litecoin (LTC)</option>

                          </select>

                        </div>

                      </div>

                    ) : (

                      <div>

                        <label className="block text-sm font-medium text-gray-300 mb-2">Price (₹) *</label>

                        <div className="relative">

                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₹</span>

                          <input

                            name="price"

                            value={formData.price}

                            onChange={handleInputChange}

                            type="number"

                            step="0.01"

                            min="0"

                            className="w-full pl-8 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                            placeholder="0.00"

                            required

                          />

                        </div>

                      </div>

                    )}

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Compare Price (₹)

                    </label>

                    <input

                      name="comparePrice"

                      value={formData.comparePrice}

                      onChange={handleInputChange}

                      type="number"

                      step="0.01"

                      min="0"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="0.00"

                    />

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">

                      Cost (₹)

                    </label>

                    <input

                      name="cost"

                      value={formData.cost}

                      onChange={handleInputChange}

                      type="number"

                      step="0.01"

                      min="0"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="0.00"

                    />

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">SKU</label>

                    <input

                      name="sku"

                      value={formData.sku}

                      onChange={handleInputChange}

                      type="text"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="SKU-001"

                    />

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">Barcode</label>

                    <input

                      name="barcode"

                      value={formData.barcode}

                      onChange={handleInputChange}

                      type="text"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="1234567890123"

                    />

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">Product Type</label>

                    <select

                      value={productType}

                      onChange={(e) => setProductType(e.target.value)}

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                    >

                      {productTypes.map(type => (

                        <option key={type.id} value={type.id}>{type.label}</option>

                      ))}

                    </select>

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>

                    <select

                      value={status}

                      onChange={(e) => setStatus(e.target.value)}

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                    >

                      {statusOptions.map(status => (

                        <option key={status.value} value={status.value}>{status.label}</option>

                      ))}

                    </select>

                  </div>



                  <div className="md:col-span-2">

                    <label className="block text-sm font-medium text-gray-300 mb-2">Short Description</label>

                    <input

                      name="shortDescription"

                      value={formData.shortDescription}

                      onChange={handleInputChange}

                      type="text"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="Brief description of your product"

                    />

                  </div>



                  <div className="md:col-span-2">

                    <label className="block text-sm font-medium text-gray-300 mb-2">Full Description</label>

                    <RichTextEditor

                      content={formData.description}

                      onChange={(newContent) => setFormData(prev => ({ ...prev, description: newContent }))}

                      placeholder="Describe your product in detail..."

                    />

                  </div>

                </div>

              </div>

            )}



            {activeTab === 'variants' && (

              <div className="space-y-6">

                <div className="flex justify-between items-center">

                  <h3 className="text-lg font-medium text-white">Product Variants</h3>

                  <button

                    type="button"

                    onClick={(e) => {

                      e.preventDefault();

                      e.stopPropagation();

                      addVariant();

                    }}

                    className="px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors"

                  >

                    <Plus className="w-4 h-4" />

                  </button>

                </div>



                <div className="p-4 bg-blue-900/10 border border-blue-800/30 rounded-xl flex items-start gap-3">

                  <Globe className="w-5 h-5 text-blue-400 mt-0.5" />

                  <div>

                    <h4 className="text-sm font-medium text-blue-400">Multi-Currency Support</h4>

                    <p className="text-xs text-gray-400 mt-1">

                      Choose <b>INR</b> for UPI/Inr payments or <b>USD</b> for direct Crypto payments (BTC/LTC).

                      Your customers will see the currency you choose here.

                    </p>

                  </div>

                </div>



                {variants.map((variant, index) => (

                  <div key={variant.variantId} className="p-4 bg-gray-900/30 rounded-xl border border-gray-800">

                    <div className="flex justify-between items-center mb-4">

                      <h4 className="font-medium text-white">Variant {index + 1}</h4>

                      {variants.length > 1 && (

                        <button

                          type="button"

                          onClick={() => removeVariant(variant.variantId)}

                          className="text-red-400 hover:text-red-300"

                        >

                          <Trash2 className="w-4 h-4" />

                        </button>

                      )}

                    </div>



                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                      <div>

                        <label className="block text-sm font-medium text-gray-300 mb-2">Variant Name</label>

                        <input

                          type="text"

                          value={variant.name}

                          onChange={(e) => handleVariantChange(variant.variantId, 'name', e.target.value)}

                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                          placeholder="e.g., Size, Color"

                        />

                      </div>



                      <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">

                        <div>

                          <label className="block text-sm font-medium text-gray-300 mb-2">Pricing Mode</label>

                          <div className="flex gap-2">

                            <button

                              type="button"

                              onClick={() => handleVariantChange(variant.variantId, 'currencyPreference', 'INR')}

                              className={`flex-1 py-3 px-3 rounded-xl border transition-all text-sm font-medium flex items-center justify-center gap-2 ${variant.currencyPreference === 'INR' || !variant.currencyPreference

                                ? 'bg-purple-600/20 border-purple-500 text-purple-400'

                                : 'bg-gray-800/50 border-gray-800 text-gray-500 hover:border-gray-700'

                                }`}

                            >

                              <CreditCard className="w-4 h-4" />

                              INR (UPI)

                            </button>

                            <button

                              type="button"

                              onClick={() => handleVariantChange(variant.variantId, 'currencyPreference', 'USD')}

                              className={`flex-1 py-3 px-3 rounded-xl border transition-all text-sm font-medium flex items-center justify-center gap-2 ${variant.currencyPreference === 'USD'

                                ? 'bg-orange-600/20 border-orange-500 text-orange-400'

                                : 'bg-gray-800/50 border-gray-800 text-gray-500 hover:border-gray-700'

                                }`}

                            >

                              <Sparkles className="w-4 h-4" />

                              USD (Crypto)

                            </button>

                          </div>

                        </div>



                        {variant.currencyPreference === 'USD' ? (

                          <div className="grid grid-cols-2 gap-4">

                            <div>

                              <label className="block text-sm font-medium text-gray-300 mb-2">Price ($)</label>

                              <div className="relative">

                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>

                                <input

                                  type="number"

                                  step="0.01"

                                  min="0"

                                  value={variant.priceUSD}

                                  onChange={(e) => handleVariantChange(variant.variantId, 'priceUSD', e.target.value)}

                                  className="w-full pl-8 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"

                                  placeholder="0.00"

                                />

                              </div>

                            </div>

                            <div>

                              <label className="block text-sm font-medium text-gray-300 mb-2">Coin</label>

                              <select

                                value={variant.cryptoCoin}

                                onChange={(e) => handleVariantChange(variant.variantId, 'cryptoCoin', e.target.value)}

                                className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-orange-500/50"

                              >

                                <option value="BTC">Bitcoin (BTC)</option>

                                <option value="LTC">Litecoin (LTC)</option>

                              </select>

                            </div>

                          </div>

                        ) : (

                          <div>

                            <label className="block text-sm font-medium text-gray-300 mb-2">Price (₹)</label>

                            <div className="relative">

                              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₹</span>

                              <input

                                type="number"

                                step="0.01"

                                min="0"

                                value={variant.price}

                                onChange={(e) => handleVariantChange(variant.variantId, 'price', e.target.value)}

                                className="w-full pl-8 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                                placeholder="0.00"

                              />

                            </div>

                          </div>

                        )}

                      </div>



                      <div>

                        <label className="block text-sm font-medium text-gray-300 mb-2">SKU</label>

                        <input

                          type="text"

                          value={variant.sku}

                          onChange={(e) => handleVariantChange(variant.variantId, 'sku', e.target.value)}

                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                          placeholder="SKU-VARIANT"

                        />

                      </div>



                      <div>

                        <label className="block text-sm font-medium text-gray-300 mb-2">Stock</label>

                        <input

                          type="number"

                          min="0"

                          value={variant.stock}

                          onChange={(e) => handleVariantChange(variant.variantId, 'stock', e.target.value)}

                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                          placeholder="0"

                        />

                      </div>

                    </div>

                  </div>

                ))}

              </div>

            )}



            {activeTab === 'media' && (

              <div className="space-y-6">

                <div>

                  <label className="block text-sm font-medium text-gray-300 mb-2">Product Images</label>

                  <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center hover:border-purple-500/50 transition-colors">

                    <ImageIcon className="w-12 h-12 text-gray-500 mx-auto mb-4" />

                    <input

                      type="file"

                      multiple

                      accept="image/*"

                      onChange={handleImageUpload}

                      className="hidden"

                      id="image-upload"

                    />

                    <label htmlFor="image-upload" className="cursor-pointer inline-block">

                      <span className="text-purple-400 font-medium">Click to upload images</span>

                      <p className="text-gray-500 text-sm mt-2">or drag and drop</p>

                      <p className="text-gray-400 text-xs mt-1">PNG, JPG, GIF up to 5MB each (Max 2 images)</p>

                    </label>

                  </div>



                  {images.length > 0 && (

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">

                      {images.map((image, index) => (

                        <div key={index} className="relative group">

                          <img

                            src={image}

                            alt={`Product ${index + 1}`}

                            className="w-full h-32 object-cover rounded-xl border border-gray-800"

                          />

                          <button

                            type="button"

                            onClick={() => removeImage(index)}

                            className="absolute top-2 right-2 p-1 bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"

                          >

                            <X className="w-4 h-4" />

                          </button>

                        </div>

                      ))}

                    </div>

                  )}

                </div>

              </div>

            )}



            {activeTab === 'inventory' && (

              <div className="space-y-6">

                <div>

                  <label className="block text-sm font-medium text-gray-300 mb-2">Inventory Type</label>

                  <div className="grid grid-cols-3 gap-2">

                    <button

                      type="button"

                      onClick={() => setInventoryType('none')}

                      className={`px-4 py-3 rounded-xl text-center ${inventoryType === 'none'

                        ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/50'

                        : 'bg-gray-800/30 border border-gray-700/50'

                        }`}

                    >

                      <div className="font-medium">No Inventory</div>

                      <div className="text-xs text-gray-400">Digital download only</div>

                    </button>



                    <button

                      type="button"

                      onClick={() => setInventoryType('manual')}

                      className={`px-4 py-3 rounded-xl text-center ${inventoryType === 'manual'

                        ? 'bg-gradient-to-r from-blue-600/20 to-cyan-600/20 border border-blue-500/50'

                        : 'bg-gray-800/30 border border-gray-700/50'

                        }`}

                    >

                      <div className="font-medium">Manual Inventory</div>

                      <div className="text-xs text-gray-400">Add accounts manually</div>

                    </button>



                    <button

                      type="button"

                      onClick={() => setInventoryType('auto')}

                      className={`px-4 py-3 rounded-xl text-center ${inventoryType === 'auto'

                        ? 'bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-500/50'

                        : 'bg-gray-800/30 border border-gray-700/50'

                        }`}

                    >

                      <div className="font-medium">Auto-Generated</div>

                      <div className="text-xs text-gray-400">API/auto generation</div>

                    </button>

                  </div>

                </div>



                {inventoryType === 'manual' && (

                  <div className="space-y-4">

                    <div className="flex justify-between items-center">

                      <label className="block text-sm font-medium text-gray-300">Inventory Items</label>

                      <button

                        type="button"

                        onClick={() => setInventoryItems(prev => [

                          ...prev,

                          { id: Date.now(), details: '', color: '#000000', file: null, image: null }

                        ])}

                        className="px-3 py-1.5 bg-blue-600/20 text-blue-400 rounded-lg text-sm hover:bg-blue-600/30 transition-colors flex items-center gap-1"

                      >

                        <Plus className="w-4 h-4" /> Add Item

                      </button>

                    </div>



                    <div className="space-y-3">

                      {inventoryItems.map((item, index) => (

                        <div key={item.id} className="p-4 bg-gray-900/50 border border-gray-800 rounded-xl space-y-3">

                          <div className="flex justify-between items-start gap-4">

                            <div className="flex-1 space-y-3">

                              {/* Details Input */}

                              <div>

                                <input

                                  type="text"

                                  value={item.details}

                                  onChange={(e) => {

                                    const newItems = [...inventoryItems];

                                    newItems[index].details = e.target.value;

                                    setInventoryItems(newItems);

                                  }}

                                  placeholder="Item details (e.g. Code, Account Credentials)"

                                  className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500/50 text-sm"

                                />

                              </div>



                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                                {/* Color Picker */}

                                <div className="flex items-center gap-2 bg-gray-900 p-2 rounded-lg border border-gray-700">

                                  <input

                                    type="color"

                                    value={item.color || '#000000'}

                                    onChange={(e) => {

                                      const newItems = [...inventoryItems];

                                      newItems[index].color = e.target.value;

                                      setInventoryItems(newItems);

                                    }}

                                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-none"

                                  />

                                  <span className="text-xs text-gray-400">Color Label</span>

                                </div>



                                {/* File Upload */}

                                <div className="relative">

                                  <input

                                    type="file"

                                    onChange={(e) => {

                                      const newItems = [...inventoryItems];

                                      newItems[index].file = e.target.files[0];

                                      setInventoryItems(newItems);

                                    }}

                                    className="hidden"

                                    id={`file-${item.id}`}

                                  />

                                  <label

                                    htmlFor={`file-${item.id}`}

                                    className={`flex items-center justify-center gap-2 w-full p-2 border border-dashed rounded-lg cursor-pointer text-xs ${item.file || item.existingFile ? 'border-green-500/50 text-green-400 bg-green-500/10' : 'border-gray-600 text-gray-400 hover:border-gray-500'}`}

                                  >

                                    <FileText className="w-4 h-4" />

                                    <span className="truncate max-w-[100px]">

                                      {item.file ? item.file.name : (item.existingFile || 'Attach File')}

                                    </span>

                                  </label>

                                </div>



                                {/* Image Upload */}

                                <div className="relative">

                                  <input

                                    type="file"

                                    accept="image/*"

                                    onChange={(e) => {

                                      const newItems = [...inventoryItems];

                                      newItems[index].image = e.target.files[0];

                                      setInventoryItems(newItems);

                                    }}

                                    className="hidden"

                                    id={`image-${item.id}`}

                                  />

                                  <label

                                    htmlFor={`image-${item.id}`}

                                    className={`flex items-center justify-center gap-2 w-full p-2 border border-dashed rounded-lg cursor-pointer text-xs ${item.image || item.existingPhoto ? 'border-purple-500/50 text-purple-400 bg-purple-500/10' : 'border-gray-600 text-gray-400 hover:border-gray-500'}`}

                                  >

                                    <ImageIcon className="w-4 h-4" />

                                    <span className="truncate max-w-[100px]">

                                      {item.image ? item.image.name : (item.existingPhoto ? 'Image Uploaded' : 'Attach Image')}

                                    </span>

                                  </label>

                                </div>

                              </div>

                            </div>



                            <button

                              type="button"

                              onClick={() => {

                                const newItems = inventoryItems.filter((_, i) => i !== index);

                                setInventoryItems(newItems);

                              }}

                              className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"

                            >

                              <Trash2 className="w-4 h-4" />

                            </button>

                          </div>

                        </div>

                      ))}



                      {inventoryItems.length === 0 && (

                        <div className="text-center py-8 border border-dashed border-gray-700 rounded-xl">

                          <p className="text-gray-500 text-sm">No items added yet</p>

                          <button

                            type="button"

                            onClick={() => setInventoryItems([{ id: Date.now(), details: '', color: '#000000' }])}

                            className="text-blue-400 text-sm mt-2 hover:underline"

                          >

                            Add your first item

                          </button>

                        </div>

                      )}

                    </div>

                  </div>

                )}



                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">Stock Quantity</label>

                    <input

                      name="stock"

                      value={formData.stock}

                      onChange={handleInputChange}

                      type="number"

                      min="0"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="0"

                    />

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">Low Stock Threshold</label>

                    <input

                      name="lowStock"

                      value={formData.lowStock}

                      onChange={handleInputChange}

                      type="number"

                      min="0"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="10"

                    />

                  </div>



                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">Visibility</label>

                    <select

                      value={visibility}

                      onChange={(e) => setVisibility(e.target.value)}

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                    >

                      {visibilityOptions.map(option => (

                        <option key={option.value} value={option.value}>{option.label}</option>

                      ))}

                    </select>

                  </div>

                </div>

              </div>

            )}



            {activeTab === 'seo' && (

              <div className="space-y-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div className="md:col-span-2">

                    <label className="block text-sm font-medium text-gray-300 mb-2">SEO Title</label>

                    <input

                      name="seoTitle"

                      value={formData.seoTitle}

                      onChange={handleInputChange}

                      type="text"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="SEO optimized title"

                    />

                  </div>



                  <div className="md:col-span-2">

                    <label className="block text-sm font-medium text-gray-300 mb-2">SEO Description</label>

                    <textarea

                      name="seoDescription"

                      value={formData.seoDescription}

                      onChange={handleInputChange}

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 h-24"

                      placeholder="SEO optimized description"

                    />

                  </div>



                  <div className="md:col-span-2">

                    <label className="block text-sm font-medium text-gray-300 mb-2">SEO Keywords</label>

                    <input

                      name="seoKeywords"

                      value={formData.seoKeywords}

                      onChange={handleInputChange}

                      type="text"

                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="keyword1, keyword2, keyword3"

                    />

                  </div>

                </div>

              </div>

            )}



            {activeTab === 'shipping' && (

              <div className="space-y-6">

                <div className="p-4 bg-blue-900/10 border border-blue-800/30 rounded-xl flex items-start gap-3 mb-6">

                  <Truck className="w-5 h-5 text-blue-400 mt-0.5" />

                  <div>

                    <h4 className="text-sm font-medium text-blue-400">Shipping Information</h4>

                    <p className="text-xs text-gray-400 mt-1">

                      Provide weight and dimensions for physical products to calculate shipping costs accurately.

                    </p>

                  </div>

                </div>



                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  <div>

                    <label className="block text-sm font-medium text-gray-300 mb-2">Weight (grams)</label>

                    <div className="relative">

                      <input

                        type="number"

                        name="weight"

                        value={formData.weight}

                        onChange={handleInputChange}

                        className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                        placeholder="0"

                        min="0"

                      />

                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-xs">g</span>

                    </div>

                  </div>



                  <div className="md:col-span-2">

                    <label className="block text-sm font-medium text-gray-300 mb-4">Dimensions (cm)</label>

                    <div className="grid grid-cols-3 gap-4">

                      <div>

                        <label className="block text-xs text-gray-500 mb-1">Length</label>

                        <input

                          type="number"

                          value={dimensions.length}

                          onChange={(e) => setDimensions(prev => ({ ...prev, length: e.target.value }))}

                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                          placeholder="L"

                        />

                      </div>

                      <div>

                        <label className="block text-xs text-gray-500 mb-1">Width</label>

                        <input

                          type="number"

                          value={dimensions.width}

                          onChange={(e) => setDimensions(prev => ({ ...prev, width: e.target.value }))}

                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                          placeholder="W"

                        />

                      </div>

                      <div>

                        <label className="block text-xs text-gray-500 mb-1">Height</label>

                        <input

                          type="number"

                          value={dimensions.height}

                          onChange={(e) => setDimensions(prev => ({ ...prev, height: e.target.value }))}

                          className="w-full px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                          placeholder="H"

                        />

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            )}



            {/* Categories (separate section) */}

            {(activeTab === 'basic' || activeTab === 'inventory') && (

              <div className="space-y-6">

                <div>

                  <label className="block text-sm font-medium text-gray-300 mb-2">Categories</label>

                  <div className="flex gap-2 mb-4">

                    <input

                      name="newCategory"

                      value={formData.newCategory}

                      onChange={handleInputChange}

                      type="text"

                      className="flex-1 px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="Add category"

                      onKeyDown={(e) => {

                        if (e.key === 'Enter') {

                          e.preventDefault();

                          e.stopPropagation();

                          addCategory();

                        }

                      }}

                    />

                    <button

                      type="button"

                      onClick={(e) => {

                        e.preventDefault();

                        e.stopPropagation();

                        addCategory();

                      }}

                      className="px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors"

                    >

                      <Plus className="w-4 h-4" />

                    </button>

                  </div>

                  <div className="flex flex-wrap gap-2">

                    {categories.map((category, index) => (

                      <span key={index} className="inline-flex items-center gap-2 px-3 py-1 bg-gray-800/50 rounded-lg text-sm">

                        {category}

                        <button

                          type="button"

                          onClick={() => removeCategory(category)}

                          className="text-red-400 hover:text-red-300"

                        >

                          <X className="w-3 h-3" />

                        </button>

                      </span>

                    ))}

                  </div>

                </div>



                <div>

                  <label className="block text-sm font-medium text-gray-300 mb-2">Tags</label>

                  <div className="flex gap-2 mb-4">

                    <input

                      name="newTag"

                      value={formData.newTag}

                      onChange={handleInputChange}

                      type="text"

                      className="flex-1 px-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"

                      placeholder="Add tag"

                      onKeyDown={(e) => {

                        if (e.key === 'Enter') {

                          e.preventDefault();

                          e.stopPropagation();

                          addTag();

                        }

                      }}

                    />

                    <button

                      type="button"

                      onClick={(e) => {

                        e.preventDefault();

                        e.stopPropagation();

                        addTag();

                      }}

                      className="px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors"

                    >

                      <Plus className="w-4 h-4" />

                    </button>

                  </div>

                  <div className="flex flex-wrap gap-2">

                    {tags.map((tag, index) => (

                      <span key={index} className="inline-flex items-center gap-2 px-3 py-1 bg-gray-800/50 rounded-lg text-sm">

                        {tag}

                        <button

                          type="button"

                          onClick={() => removeTag(tag)}

                          className="text-red-400 hover:text-red-300"

                        >

                          <X className="w-3 h-3" />

                        </button>

                      </span>

                    ))}

                  </div>

                </div>

              </div>

            )}



            {/* Submit Buttons */}

            <div className="flex flex-col sm:flex-row justify-between gap-4 pt-6 border-t border-gray-800/30">

              <div className="text-sm text-gray-400">

                <p>{productToEdit ? 'Updating' : 'Creating'} product for: <span className="text-white font-medium">{store.storeName}</span></p>

              </div>



              <div className="flex gap-4">

                <button

                  type="button"

                  onClick={onClose}

                  className="px-6 py-3 rounded-xl bg-gray-800/50 hover:bg-gray-800 transition-colors border border-gray-700"

                  disabled={uploading}

                >

                  Cancel

                </button>

                <button

                  type="submit"

                  disabled={uploading || (!productToEdit && productLimits && !productLimits.canCreate)}

                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"

                >

                  {uploading ? (

                    <>

                      <Loader className="w-4 h-4 animate-spin" />

                      {productToEdit ? 'Saving...' : 'Creating...'}

                    </>

                  ) : (

                    <>

                      <Package className="w-4 h-4" />

                      {productToEdit ? 'Save Changes' : 'Create Product'}

                    </>

                  )}

                </button>

              </div>

            </div>

          </form>

        </>

      )}

    </div>

  );

};



export default DashboardAddProduct;
