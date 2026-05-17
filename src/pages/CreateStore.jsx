import React, { useState, useEffect, useRef } from 'react';

import { useForm } from 'react-hook-form';

import { useNavigate } from 'react-router-dom';

import { motion, AnimatePresence } from 'framer-motion';

import { toast } from 'react-hot-toast';

import api from '../services/api';

import { useAuth } from '../contexts/AuthContext';

import {

  Store, Palette, Layout, Check, Upload, Eye,

  Sparkles, Zap, TrendingUp, ShoppingBag, Globe,

  Smartphone, CreditCard, Shield, Package, Users,

  BarChart, Settings, ArrowRight, Code, Droplets,

  Move, Grid, Type, Image as ImageIcon, Video,

  MapPin, Phone, Mail, Globe as GlobeIcon,

  Facebook, Instagram, Twitter, Linkedin,

  Bitcoin, Wallet, Key, Lock, ShieldCheck,

  ChevronDown, ChevronUp, X, Save, Camera,

  LayoutDashboard, ShoppingCart, Tag, DollarSign,

  Plus, Trash2, Edit, Maximize2, Minimize2,

  Columns, Rows, PanelLeft, PanelRight,

  AlertTriangle, Crown, Star, ArrowUpCircle,

  ImagePlus, XCircle, Wand2, Palette as PaletteIcon,

  EyeOff, EyeIcon, Globe2, Tag as TagIcon,

  UploadCloud, ExternalLink, Link2, Hash,

  MessageSquare, Star as StarIcon, Trophy,

  TrendingUp as TrendingUpIcon, Rocket,

  Target, Users as UsersIcon, Award,

  Clock, Calendar, Shield as ShieldIcon,

  Truck, Headphones, Gift, Heart, Info,

} from 'lucide-react';



// Import actual template components

import ModernTemplate from '../components/templates/ModernTemplate';

import ElegantTemplate from '../components/templates/ElegantTemplate';

import BoldTemplate from '../components/templates/BoldTemplate';

import DarkTemplate from '../components/templates/DarkTemplate';

import StorefrontTemplate from '../components/templates/StorefrontTemplate';

import PortfolioTemplate from '../components/templates/PortfolioTemplate';

import NeonTemplate from '../components/templates/NeonTemplate';

import LuxeTemplate from '../components/templates/LuxeTemplate';

import PastelTemplate from '../components/templates/PastelTemplate';

import BrutalistTemplate from '../components/templates/BrutalistTemplate';

import RetroTemplate from '../components/templates/RetroTemplate';

import MinimalTemplate from '../components/templates/MinimalTemplate';

import StreetTemplate from '../components/templates/StreetTemplate';

import NatureTemplate from '../components/templates/NatureTemplate';

import StudioTemplate from '../components/templates/StudioTemplate';

import CandyTemplate from '../components/templates/CandyTemplate';



// Import subdomain utilities

import { getStoreUrl } from '../utils/subdomain';



// Remove invalid Python imports that were mistakenly added



// Template Preview Component

const TemplatePreview = ({ template, isSelected, onClick, onPreview, storeData }) => {

  const [hovered, setHovered] = useState(false);



  const renderPreview = () => {

    const demoData = {

      storeName: storeData?.storeName || 'Your Store',

      shortDescription: storeData?.shortDescription || 'Premium digital products delivered instantly',

      contactEmail: storeData?.contactEmail || 'contact@example.com'

    };

    const existingPreviewIds = ['modern', 'elegant', 'bold', 'dark', 'portfolio', 'storefront'];
    if (template.previewGradient && !existingPreviewIds.includes(template.id)) {
      return (
        <div className="h-full p-4 relative overflow-hidden" style={{ background: template.previewGradient }}>
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,white,transparent_30%),radial-gradient(circle_at_80%_0%,white,transparent_24%)]" />
          <div className="relative h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-widest text-white drop-shadow">{template.name}</span>
              <div className="flex gap-1">
                {(template.swatch || ['#fff']).map((color) => (
                  <span key={color} className="w-4 h-4 rounded-full border border-white/70 shadow" style={{ backgroundColor: color }} />
                ))}
              </div>
            </div>
            <div className="bg-white/20 border border-white/30 backdrop-blur-sm rounded-xl p-4">
              <p className="text-sm font-bold text-white leading-tight drop-shadow">{demoData.storeName}</p>
              <p className="text-xs text-white/85 mt-2 leading-snug">{demoData.shortDescription}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(template.swatch || ['#fff', '#eee', '#ddd']).slice(0, 3).map((color, index) => (
                <div key={`${color}-${index}`} className="h-10 rounded-lg border border-white/30" style={{ backgroundColor: color }} />
              ))}
            </div>
          </div>
        </div>
      );
    }



    switch (template.id) {

      case 'modern':

        return (

          <div className="h-full bg-gradient-to-br from-gray-50 to-white p-4">

            <div className="h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg mb-4 flex items-center justify-center">

              <span className="text-xs font-bold text-white">{demoData.storeName}</span>

            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">

              <div className="h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">

                <span className="text-xs text-blue-600">eBooks</span>

              </div>

              <div className="h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center">

                <span className="text-xs text-purple-600">Courses</span>

              </div>

            </div>

            <div className="h-32 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center p-4">

              <span className="text-sm font-medium text-white text-center">

                {demoData.shortDescription}

              </span>

            </div>

          </div>

        );

      case 'elegant':

        return (

          <div className="h-full bg-gradient-to-br from-amber-50 to-rose-50 p-4">

            <div className="h-10 bg-gradient-to-r from-amber-600 to-rose-600 rounded-full mb-4 flex items-center justify-center">

              <span className="text-sm font-bold text-white">{demoData.storeName}</span>

            </div>

            <div className="h-40 bg-gradient-to-br from-amber-500/20 to-rose-500/20 rounded-xl border border-amber-200 flex items-center justify-center p-4">

              <span className="text-sm font-medium text-amber-800 text-center">

                {demoData.shortDescription}

              </span>

            </div>

          </div>

        );

      case 'bold':

        return (

          <div className="h-full bg-gradient-to-br from-pink-50 to-orange-50 p-4">

            <div className="h-6 bg-pink-600 rounded mb-3 flex items-center px-3">

              <span className="text-xs font-bold text-white">{demoData.storeName}</span>

            </div>

            <div className="h-6 bg-orange-500 rounded mb-3 w-3/4 flex items-center px-3">

              <span className="text-xs font-bold text-white">Digital Excellence</span>

            </div>

            <div className="h-32 bg-gradient-to-r from-pink-500 to-orange-500 rounded-lg flex items-center justify-center p-4">

              <span className="text-sm font-bold text-white text-center">

                {demoData.shortDescription}

              </span>

            </div>

          </div>

        );

      case 'dark':

        return (

          <div className="h-full bg-gradient-to-br from-gray-900 to-gray-800 p-4">

            <div className="h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg mb-4 flex items-center justify-center">

              <span className="text-xs font-bold text-white">{demoData.storeName}</span>

            </div>

            <div className="space-y-2 mb-4">

              <div className="h-3 bg-gray-700 rounded flex items-center px-2">

                <span className="text-xs text-gray-300">Premium Digital Assets</span>

              </div>

              <div className="h-3 bg-gray-700 rounded w-5/6 flex items-center px-2">

                <span className="text-xs text-gray-300">{demoData.shortDescription}</span>

              </div>

            </div>

            <div className="h-24 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center p-4">

              <span className="text-sm font-medium text-white text-center">

                Instant Access • Lifetime Updates

              </span>

            </div>

          </div>

        );

      case 'portfolio':

        return (

          <div className="h-full bg-gradient-to-br from-emerald-50 to-teal-50 p-4">

            <div className="h-8 bg-emerald-600 rounded-t-lg mb-4 flex items-center justify-center">

              <span className="text-xs font-bold text-white">{demoData.storeName}</span>

            </div>

            <div className="grid grid-cols-3 gap-2">

              <div className="h-16 bg-gradient-to-br from-emerald-200 to-teal-200 rounded flex items-center justify-center">

                <span className="text-xs text-emerald-800">Themes</span>

              </div>

              <div className="h-16 bg-gradient-to-br from-teal-200 to-cyan-200 rounded flex items-center justify-center">

                <span className="text-xs text-teal-800">Presets</span>

              </div>

              <div className="h-16 bg-gradient-to-br from-cyan-200 to-blue-200 rounded flex items-center justify-center">

                <span className="text-xs text-cyan-800">Courses</span>

              </div>

            </div>

          </div>

        );

      case 'storefront':

        return (

          <div className="h-full bg-gradient-to-br from-blue-50 to-indigo-50 p-4">

            <div className="h-8 bg-blue-600 rounded-lg mb-4 flex items-center justify-center">

              <span className="text-xs font-bold text-white">{demoData.storeName}</span>

            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">

              <div className="h-12 bg-blue-100 rounded flex items-center justify-center">

                <span className="text-xs text-blue-700">Shop Now</span>

              </div>

              <div className="h-12 bg-indigo-100 rounded flex items-center justify-center">

                <span className="text-xs text-indigo-700">Best Sellers</span>

              </div>

            </div>

            <div className="h-20 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-lg flex items-center justify-center p-3">

              <span className="text-xs font-medium text-white text-center">

                {demoData.shortDescription}

              </span>

            </div>

          </div>

        );

      default:

        return (

          <div className="h-full bg-gradient-to-br from-gray-50 to-white p-4">

            <div className="h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg mb-4 flex items-center justify-center">

              <span className="text-xs font-bold text-white">{demoData.storeName}</span>

            </div>

            <div className="h-32 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg flex items-center justify-center p-4">

              <span className="text-sm font-medium text-white text-center">

                {demoData.shortDescription}

              </span>

            </div>

          </div>

        );

    }

  };



  return (

    <div

      className={`relative border-2 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl ${isSelected

        ? 'border-blue-500 ring-4 ring-blue-200 scale-[1.02] shadow-xl shadow-blue-500/20'

        : 'border-gray-200 hover:border-blue-300'

        }`}

      onClick={onClick}

      onMouseEnter={() => setHovered(true)}

      onMouseLeave={() => setHovered(false)}

    >

      {/* Template Preview */}

      <div className="h-56 relative bg-white">

        {renderPreview()}



        {/* Live Preview Button */}

        {hovered && (

          <div className="absolute inset-0 bg-black/70 flex items-center justify-center backdrop-blur-sm">

            <button

              type="button"

              onClick={(e) => {

                e.stopPropagation();

                onPreview(template);

              }}

              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:opacity-90 transition-all flex items-center gap-2 shadow-lg transform hover:scale-105"

            >

              <Eye className="w-4 h-4" />

              Live Preview

            </button>

          </div>

        )}



        {/* Popular Badge */}

        {template.popular && (

          <div className="absolute top-3 left-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">

            <Star className="w-3 h-3" />

            Popular

          </div>

        )}



        {/* New Badge */}

        {template.new && (

          <div className="absolute top-3 right-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full">

            NEW

          </div>

        )}

      </div>



      {/* Template Info */}

      <div className="p-5 bg-white">

        <div className="flex justify-between items-start mb-3">

          <div className="flex-1">

            <div className="flex items-center gap-2 mb-1">

              <h3 className="font-bold text-lg text-gray-900">{template.name}</h3>

              {template.pro && (

                <span className="text-xs bg-gradient-to-r from-purple-600 to-pink-600 text-white px-2 py-0.5 rounded-full">

                  PRO

                </span>

              )}

            </div>

            <span className={`text-sm px-3 py-1 rounded-full ${template.category === 'Digital Products'

              ? 'bg-blue-100 text-blue-600'

              : 'bg-purple-100 text-purple-600'

              }`}>

              {template.category}

            </span>

          </div>

          {isSelected && (

            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white w-9 h-9 rounded-full flex items-center justify-center shadow-lg">

              <Check className="w-5 h-5" />

            </div>

          )}

        </div>



        <p className="text-gray-600 text-sm mb-4 leading-relaxed">{template.description}</p>



        <div className="flex flex-wrap gap-2 mb-3">

          {template.features.map((feature, idx) => (

            <span key={idx} className="text-xs px-2.5 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors">

              {feature}

            </span>

          ))}

        </div>



        <div className="flex items-center justify-between text-sm text-gray-500 pt-3 border-t border-gray-100">

          <div className="flex items-center gap-1">

            <TrendingUpIcon className="w-4 h-4 text-green-500" />

            <span>{template.installs}+ installs</span>

          </div>

          <div className="flex items-center gap-1">

            <StarIcon className="w-4 h-4 text-yellow-500" />

            <span>{template.rating}</span>

          </div>

        </div>

      </div>

    </div>

  );

};



// Color Palette Picker Component

const ColorPalettePicker = ({ onSelect }) => {

  const palettes = [

    { name: 'Ocean Blue', colors: ['#3B82F6', '#1D4ED8', '#60A5FA'], primary: '#3B82F6' },

    { name: 'Purple Haze', colors: ['#8B5CF6', '#7C3AED', '#A78BFA'], primary: '#8B5CF6' },

    { name: 'Emerald', colors: ['#10B981', '#059669', '#34D399'], primary: '#10B981' },

    { name: 'Sunset', colors: ['#F59E0B', '#D97706', '#FBBF24'], primary: '#F59E0B' },

    { name: 'Rose Gold', colors: ['#F472B6', '#DB2777', '#F9A8D4'], primary: '#F472B6' },

    { name: 'Midnight', colors: ['#1F2937', '#111827', '#374151'], primary: '#1F2937' },

    { name: 'Cyan', colors: ['#06B6D4', '#0891B2', '#22D3EE'], primary: '#06B6D4' },

    { name: 'Custom', colors: ['#FFFFFF', '#000000', '#CCCCCC'], primary: '#CCCCCC', custom: true },

  ];



  return (

    <div className="space-y-4">

      <h3 className="font-medium text-gray-300">Color Palette</h3>

      <div className="grid grid-cols-4 gap-3">

        {palettes.map((palette) => (

          <button

            key={palette.name}

            type="button"

            onClick={() => onSelect(palette)}

            className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-800/50 transition-all"

          >

            <div className="flex gap-1">

              {palette.colors.map((color, idx) => (

                <div

                  key={idx}

                  className="w-6 h-6 rounded-full border border-gray-700"

                  style={{ backgroundColor: color }}

                />

              ))}

            </div>

            <span className="text-xs text-gray-400">{palette.name}</span>

          </button>

        ))}

      </div>

    </div>

  );

};



const CreateStore = () => {

  const [step, setStep] = useState(1);

  const [loading, setLoading] = useState(false);

  const [selectedTemplate, setSelectedTemplate] = useState('modern');

  const [showLivePreview, setShowLivePreview] = useState(false);

  const [previewTemplate, setPreviewTemplate] = useState(null);

  const [storeLogo, setStoreLogo] = useState(null);

  const [storeBanner, setStoreBanner] = useState(null);

  const [selectedColorPalette, setSelectedColorPalette] = useState(null);

  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);

  const [storeTheme, setStoreTheme] = useState('light');



  const { user } = useAuth();

  const navigate = useNavigate();

  const logoInputRef = useRef(null);

  const bannerInputRef = useRef(null);



  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({

    defaultValues: {
      phone: '',

      address: '',

      deliveryTime: 'Instant Download',

      shortDescription: '',
      socialLinks: {
        facebook: '',
        instagram: '',
        twitter: '',
        linkedin: ''
      }
    }
  });



  const storeName = watch('storeName');

  const shortDescription = watch('shortDescription');



  // Store limits state

  const [storeLimits, setStoreLimits] = useState({

    currentStores: 0,

    maxStores: 0,

    plan: 'free',

    canCreate: true

  });

  useEffect(() => {

    console.log('🔄 Store limits data:', storeLimits);

    console.log('👤 User info:', user);

    console.log('✅ Can create store?', storeLimits.canCreate);

    console.log('📊 Store count:', `${storeLimits.currentStores}/${storeLimits.maxStores}`);

  }, [storeLimits]);

  // Fetch store limits on component mount

  useEffect(() => {

    const token = localStorage.getItem('token');

    const user = JSON.parse(localStorage.getItem('user'));



    if (!token || !user) {

      toast.error('Please login or sign up to create a store');

      navigate('/signup');

      return;

    }



    const fetchStoreLimits = async () => {

      try {

        console.log('📡 Fetching store limits from API...');



        const response = await api.get('/api/stores/limits');



        if (response.status !== 200) {

          throw new Error(`https error! status: ${response.status}`);

        }



        console.log('API Status:', response.status);



        const apiData = response.data;

        console.log('API Data:', apiData);



        if (apiData?.success) {

          console.log('✅ API returned valid data');

          setStoreLimits({

            currentStores: apiData.data.currentStores || 0,

            maxStores: apiData.data.maxStores || 0,

            plan: apiData.data.plan || 'free',

            canCreate: apiData.data.canCreate || false

          });

        } else {

          console.error('❌ API returned error:', apiData?.error || 'Unknown error');



          // If we have stores but API failed, show error message

          if (apiData?.data?.currentStores > 0) {

            setStoreLimits({

              currentStores: apiData.data.currentStores,

              maxStores: apiData.data.maxStores || 5,

              plan: apiData.data.plan || 'free',

              canCreate: false,

              error: 'Unable to verify subscription status'

            });

          } else {

            // Fallback to localStorage data

            fallbackToLocalStorage();

          }

        }

      } catch (error) {

        console.error('❌ Network error:', error);



        if (error.name === 'TimeoutError') {

          toast.error('Store limits request timed out after 30 seconds');

        } else {

          toast.error('Failed to fetch store limits');

        }



        // Fallback to localStorage data

        fallbackToLocalStorage();

      }

    };



    // Fallback function

    const fallbackToLocalStorage = () => {

      console.log('🔄 Falling back to localStorage data...');



      try {

        const localUser = JSON.parse(localStorage.getItem('user') || '{}');

        const localStores = JSON.parse(localStorage.getItem('stores') || '[]');



        console.log('Local user:', localUser);

        console.log('Local stores:', localStores);



        if (localUser && localUser.subscription) {

          const planLimits = {

            free: 5,

            starter: 10,

            pro: 50,

            empire: 100

          };



          const userPlan = localUser.subscription.plan || 'free';

          const maxStores = planLimits[userPlan] || 5;

          const currentStores = localStores.length || 0;



          console.log('Setting from localStorage fallback:', {

            plan: userPlan,

            maxStores: maxStores,

            currentStores: currentStores

          });



          setStoreLimits({

            currentStores: currentStores,

            maxStores: maxStores,

            plan: userPlan,

            canCreate: currentStores < maxStores,

            error: currentStores > 0 ? 'Unable to verify subscription status' : undefined

          });

        } else if (localStores.length > 0) {

          // If we have stores but no user data

          setStoreLimits({

            currentStores: localStores.length,

            maxStores: 5,

            plan: 'free',

            canCreate: false,

            error: 'Unable to verify subscription status'

          });

        } else {

          // Default to free plan if nothing found

          console.log('No user data in localStorage, using default free plan');

          setStoreLimits({

            currentStores: 0,

            maxStores: 5,

            plan: 'free',

            canCreate: true

          });

        }

      } catch (error) {

        console.error('Fallback error:', error);

        // Ultimate fallback

        setStoreLimits({

          currentStores: 0,

          maxStores: 5,

          plan: 'free',

          canCreate: true,

          error: 'Failed to load store limits'

        });

      }

    };



    if (user) {

      fetchStoreLimits();

    }

  }, [user]);



  const templates = [

    {

      id: 'modern',

      name: 'Modern Minimal',

      description: 'Clean, minimal design with focus on products',

      category: 'Digital Products',

      component: ModernTemplate,

      features: ['Minimal navigation', 'Product-focused', 'Fast loading', 'Mobile first', 'Dark mode'],

      installs: 1250,

      rating: 4.9,

      popular: true,

      pro: false

    },

    {

      id: 'elegant',

      name: 'Elegant Luxury',

      description: 'Premium feel for high-end products',

      category: 'Digital Products',

      component: ElegantTemplate,

      features: ['Premium animations', 'Elegant typography', 'Video support', 'Parallax', 'Product zoom'],

      installs: 890,

      rating: 4.8,

      popular: false,

      pro: true

    },

    {

      id: 'bold',

      name: 'Bold & Vibrant',

      description: 'Eye-catching colors for maximum impact',

      category: 'Digital Products',

      component: BoldTemplate,

      features: ['Vibrant colors', 'Bold typography', 'Dynamic layouts', 'Animations', 'Countdown timer'],

      installs: 1560,

      rating: 4.7,

      popular: true,

      pro: false,

      new: true

    },

    {

      id: 'dark',

      name: 'Dark Professional',

      description: 'Dark theme for tech & SaaS products',

      category: 'Digital Products',

      component: DarkTemplate,

      features: ['Dark mode', 'Code highlighting', 'Tech-focused', 'Interactive', 'Documentation'],

      installs: 1040,

      rating: 4.6,

      popular: false,

      pro: true

    },

    {

      id: 'storefront',

      name: 'Digital Storefront',

      description: 'Traditional ecommerce layout for digital goods',

      category: 'Digital Products',

      component: StorefrontTemplate,

      features: ['Category filters', 'Cart system', 'Wishlist', 'Reviews', 'FAQ section'],

      installs: 2100,

      rating: 4.8,

      popular: true,

      pro: false

    },

    {

      id: 'portfolio',

      name: 'Portfolio Commerce',

      description: 'Creator-led storefront with strong visual storytelling',

      category: 'Digital Products',

      component: PortfolioTemplate,

      features: ['Portfolio sections', 'Project grid', 'Creator profile', 'Testimonials', 'Service-friendly'],

      installs: 760,

      rating: 4.7,

      popular: false,

      pro: true

    },

    {

      id: 'neon',

      name: 'Neon Cyber',

      description: 'High-energy futuristic storefront for drops and gaming brands',

      category: 'Physical & Digital',

      component: NeonTemplate,

      previewGradient: 'linear-gradient(135deg, #05010c 0%, #12204a 48%, #ff2bd6 100%)',

      swatch: ['#00f5ff', '#ff2bd6', '#05010c'],

      features: ['Shared cart navbar', 'Cyber product grid', 'Animated hero', 'Policy blocks', 'Mobile ready'],

      installs: 420,

      rating: 4.8,

      popular: false,

      pro: true,

      new: true

    },

    {

      id: 'luxe',

      name: 'Luxe Editorial',

      description: 'Luxury editorial layout for premium physical products',

      category: 'Physical Products',

      component: LuxeTemplate,

      previewGradient: 'linear-gradient(135deg, #000000 0%, #332407 55%, #d7bd73 100%)',

      swatch: ['#000000', '#d7bd73', '#fff7df'],

      features: ['Shared cart navbar', 'Editorial photography', 'Premium product grid', 'Delivery panels', 'Mobile ready'],

      installs: 390,

      rating: 4.9,

      popular: false,

      pro: true,

      new: true

    },

    {

      id: 'pastel',

      name: 'Pastel Air',

      description: 'Soft, friendly storefront for beauty, gifts, and lifestyle shops',

      category: 'Physical Products',

      component: PastelTemplate,

      previewGradient: 'linear-gradient(135deg, #fff8fb 0%, #ffd7e8 50%, #c8f3e7 100%)',

      swatch: ['#ffd7e8', '#c8f3e7', '#fff0bc'],

      features: ['Shared cart navbar', 'Rounded product cards', 'Friendly hero', 'Care section', 'Mobile ready'],

      installs: 510,

      rating: 4.8,

      popular: true,

      pro: false,

      new: true

    },

    {

      id: 'brutalist',

      name: 'Brutalist Grid',

      description: 'Hard-edged storefront for loud brands and raw launches',

      category: 'Physical Products',

      component: BrutalistTemplate,

      previewGradient: 'linear-gradient(135deg, #ffffff 0%, #f7ff00 52%, #000000 100%)',

      swatch: ['#000000', '#f7ff00', '#ffffff'],

      features: ['Shared cart navbar', 'Asymmetric grid', 'Bold typography', 'Fast product scanning', 'Mobile ready'],

      installs: 300,

      rating: 4.6,

      popular: false,

      pro: true,

      new: true

    },

    {

      id: 'retro',

      name: 'Retro Market',

      description: 'Vintage catalog styling for warm, nostalgic brands',

      category: 'Physical Products',

      component: RetroTemplate,

      previewGradient: 'linear-gradient(135deg, #f7dfb3 0%, #f97316 55%, #7c2d12 100%)',

      swatch: ['#f7dfb3', '#f97316', '#7c2d12'],

      features: ['Shared cart navbar', 'Catalog cards', 'Vintage texture', 'Delivery stripe', 'Mobile ready'],

      installs: 345,

      rating: 4.7,

      popular: false,

      pro: false,

      new: true

    },

    {

      id: 'minimal',

      name: 'Minimal Japan',

      description: 'Quiet whitespace-focused shop for refined catalogs',

      category: 'Physical & Digital',

      component: MinimalTemplate,

      previewGradient: 'linear-gradient(135deg, #ffffff 0%, #e5e7eb 55%, #0f766e 100%)',

      swatch: ['#ffffff', '#111111', '#0f766e'],

      features: ['Shared cart navbar', 'Large imagery', 'Calm product pages', 'Thin typography', 'Mobile ready'],

      installs: 460,

      rating: 4.8,

      popular: false,

      pro: false,

      new: true

    },

    {

      id: 'street',

      name: 'Street Drop',

      description: 'Drop-style storefront for apparel and streetwear launches',

      category: 'Physical Products',

      component: StreetTemplate,

      previewGradient: 'linear-gradient(135deg, #101010 0%, #ff4d00 50%, #a3ff12 100%)',

      swatch: ['#101010', '#ff4d00', '#a3ff12'],

      features: ['Shared cart navbar', 'Drop hero', 'Street product cards', 'Launch stats', 'Mobile ready'],

      installs: 580,

      rating: 4.9,

      popular: true,

      pro: true,

      new: true

    },

    {

      id: 'nature',

      name: 'Nature Goods',

      description: 'Earthy storefront for organic, handmade, and wellness brands',

      category: 'Physical Products',

      component: NatureTemplate,

      previewGradient: 'linear-gradient(135deg, #f3ead8 0%, #2f6f3e 55%, #17351f 100%)',

      swatch: ['#f3ead8', '#2f6f3e', '#d8a15d'],

      features: ['Shared cart navbar', 'Botanical hero', 'Warm product cards', 'Trust panels', 'Mobile ready'],

      installs: 430,

      rating: 4.8,

      popular: false,

      pro: false,

      new: true

    },

    {

      id: 'studio',

      name: 'Studio Bauhaus',

      description: 'Graphic poster-inspired storefront for design-led products',

      category: 'Physical & Digital',

      component: StudioTemplate,

      previewGradient: 'linear-gradient(135deg, #f7f5ef 0%, #0057ff 50%, #ff3d00 100%)',

      swatch: ['#0057ff', '#ffd500', '#ff3d00'],

      features: ['Shared cart navbar', 'Poster grid', 'Primary-color blocks', 'Design-led cards', 'Mobile ready'],

      installs: 355,

      rating: 4.7,

      popular: false,

      pro: true,

      new: true

    },

    {

      id: 'candy',

      name: 'Candy Pop',

      description: 'Bright playful storefront for gifts, treats, and youth brands',

      category: 'Physical Products',

      component: CandyTemplate,

      previewGradient: 'linear-gradient(135deg, #ff4fc3 0%, #8b5cf6 50%, #00d4ff 100%)',

      swatch: ['#ff4fc3', '#8b5cf6', '#00d4ff'],

      features: ['Shared cart navbar', 'Playful hero', 'Bubbly product cards', 'Color stats', 'Mobile ready'],

      installs: 490,

      rating: 4.8,

      popular: true,

      pro: false,

      new: true

    }

  ];



  const steps = [
    {
      number: 1,
      title: 'Store Type',
      icon: <Store className="w-5 h-5" />,
      description: 'Choose your store type'
    },
    {
      number: 2,
      title: 'Store Basics',
      icon: <Store className="w-5 h-5" />,
      description: 'Basic information & branding'
    },
    {
      number: 3,
      title: 'Design & Style',
      icon: <PaletteIcon className="w-5 h-5" />,
      description: 'Template & appearance'
    },
    {
      number: 4,
      title: 'Launch Store',
      icon: <Rocket className="w-5 h-5" />,
      description: 'Review & go live'
    }
  ];



  const generateSlug = (name) => {

    return name

      ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

      : '';

  };



  // Enhanced file upload handler with preview

  const handleFileUpload = (file, type) => {

    if (!file) return;



    const validTypes = ['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp'];

    const maxSize = 2 * 1024 * 1024; // 2MB



    if (!validTypes.includes(file.type)) {

      toast.error('Invalid file type. Please upload JPEG, PNG, SVG, or WebP.');

      return;

    }

    if (file.size > maxSize) {

      toast.error('File too large. Maximum size is 2MB.');

      return;

    }



    const reader = new FileReader();

    reader.onloadend = () => {

      if (type === 'logo') {

        setStoreLogo(reader.result);

      } else {

        setStoreBanner(reader.result);

      }

    };

    reader.readAsDataURL(file);

  };



  // Live Preview Modal with enhanced data

  const LivePreviewModal = ({ template, onClose, storeData }) => {

    const TemplateComponent = template.component;

    // Preview state
    const [previewCart, setPreviewCart] = useState([]);
    const [previewCartOpen, setPreviewCartOpen] = useState(false);
    const [previewCurrency, setPreviewCurrency] = useState('USD');



    const previewData = {

      storeName: storeData.storeName || 'Your Digital Store',

      shortDescription: storeData.shortDescription || 'Premium digital products delivered instantly',

      contactEmail: storeData.contactEmail || 'contact@example.com',

      phone: storeData.phone || '+1 (555) 123-4567',

      address: storeData.address || '123 Digital Ave, Cloud City',

      deliveryTime: storeData.deliveryTime || 'Instant Download',

      description: storeData.description || 'We provide high-quality digital products for your business and personal use.',

      storeLogo: storeLogo,

      storeBanner: storeBanner,

      theme: storeTheme,

      colorPalette: selectedColorPalette

    };



    return (

      <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4">

        <div className="bg-gray-900 rounded-2xl w-full max-w-6xl h-[95vh] overflow-hidden border border-gray-800 transform translate-x-0">

          <div className="flex items-center justify-between p-6 border-b border-gray-800 bg-gray-900/80 backdrop-blur-lg relative z-[110]">

            <div>

              <div className="flex items-center gap-3">

                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">

                  <Eye className="w-6 h-6" />

                </div>

                <div>

                  <h2 className="text-2xl font-bold text-white">{template.name} - Live Preview</h2>

                  <p className="text-gray-400">Real-time preview with your store data</p>

                </div>

              </div>

            </div>

            <div className="flex items-center gap-3">

              <button

                onClick={onClose}

                className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"

              >

                <X className="w-6 h-6" />

              </button>

            </div>

          </div>



          <div className="h-[calc(95vh-80px)] overflow-auto bg-gray-950">

            {/* Render actual template component with preview data */}

            <div className="p-4">

              <div className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden shadow-2xl">

                <TemplateComponent
                  store={previewData}
                  isPreview={true}
                  cart={previewCart}
                  setCart={setPreviewCart}
                  cartOpen={previewCartOpen}
                  setCartOpen={setPreviewCartOpen}
                  currency={previewCurrency}
                  setCurrency={setPreviewCurrency}
                />

              </div>



              {/* Preview Data Summary */}

              <div className="mt-6 bg-gray-900/50 backdrop-blur-lg rounded-xl p-6 border border-gray-800">

                <h3 className="text-lg font-semibold text-white mb-4">Preview Data Being Used:</h3>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

                  <div className="p-3 bg-gray-800/50 rounded-lg">

                    <div className="text-sm text-gray-400">Store Name</div>

                    <div className="font-medium text-white">{previewData.storeName}</div>

                  </div>

                  <div className="p-3 bg-gray-800/50 rounded-lg">

                    <div className="text-sm text-gray-400">Short Description</div>

                    <div className="font-medium text-white truncate">{previewData.shortDescription}</div>

                  </div>

                  <div className="p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-sm text-gray-400">Contact Email</div>
                    <div className="font-medium text-blue-400">{previewData.contactEmail}</div>
                  </div>
                  <div className="p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-sm text-gray-400">Phone</div>
                    <div className="font-medium text-green-400">{previewData.phone}</div>
                  </div>
                  <div className="p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-sm text-gray-400">Address</div>
                    <div className="font-medium text-white truncate" title={previewData.address}>{previewData.address}</div>
                  </div>
                  <div className="p-3 bg-gray-800/50 rounded-lg">
                    <div className="text-sm text-gray-400">Delivery Time</div>
                    <div className="font-medium text-purple-400">{previewData.deliveryTime}</div>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

    );

  };



  const onSubmit = async (data) => {

    const token = localStorage.getItem('token');

    const user = JSON.parse(localStorage.getItem('user'));



    if (!token || !user) {

      toast.error('Please login or sign up to create a store');

      navigate('/signup');

      return;

    }



    if (storeLimits.maxStores === 0) {

      toast.error('Unable to verify store limits. Please refresh the page.');

      return;

    }



    if (storeLimits.currentStores >= storeLimits.maxStores) {

      toast.error(`You've reached your store limit (${storeLimits.currentStores}/${storeLimits.maxStores}). Please upgrade your plan.`);

      return;

    }



    setLoading(true);

    try {

      const token = localStorage.getItem('token');

      const storeSlug = generateSlug(data.storeName);



      const formData = new FormData();



      // Add basic store data

      formData.append('storeName', data.storeName);

      formData.append('storeSlug', storeSlug);

      formData.append('owner', user.id);

      formData.append('description', data.description || '');

      formData.append('shortDescription', data.shortDescription || '');

      formData.append('contactEmail', data.contactEmail);

      formData.append('phone', data.phone || '');

      formData.append('address', data.address || '');

      formData.append('deliveryTime', data.deliveryTime || 'Instant Download');

      formData.append('storeType', data.storeType);

      formData.append('template', selectedTemplate);

      formData.append('theme', storeTheme);

      formData.append('colorPalette', JSON.stringify(selectedColorPalette || {}));

      formData.append('socialLinks', JSON.stringify(data.socialLinks || {}));



      // Add files if uploaded

      if (storeLogo && storeLogo.startsWith('data:')) {

        const response = await fetch(storeLogo);

        const blob = await response.blob();

        formData.append('logo', blob, 'logo.png');

      }



      if (storeBanner && storeBanner.startsWith('data:')) {

        const response = await fetch(storeBanner);

        const blob = await response.blob();

        formData.append('banner', blob, 'banner.png');

      }



      console.log('📤 Creating store with slug:', storeSlug);



      const response = await api.post('/api/stores', formData, {

        headers: {

          'Content-Type': 'multipart/form-data',

        },

      });



      const result = response.data;

      console.log('✅ Store creation response:', result);



      if (result.success) {

        toast.success('🎉 Store created successfully!');



        // Show success animation

        const successToast = document.querySelector('[data-success-toast]');

        if (successToast) {

          successToast.classList.add('animate-pulse');

        }



        // Refetch store limits to update the UI

        try {

          const limitsResponse = await api.get('/api/stores/limits');

          if (limitsResponse.status === 200) {

            setStoreLimits(limitsResponse.data);

          }

        } catch (limitsError) {

          console.error('Failed to refetch store limits:', limitsError);

        }



        // Navigate using simple window location for subdomain support

        setTimeout(() => {

          const storeSlugFromServer = result.data.store.storeSlug;

          console.log('Redirecting to:', getStoreUrl(storeSlugFromServer));

          window.location.href = getStoreUrl(storeSlugFromServer);

        }, 1500);

      } else {

        throw new Error(result.error || 'Failed to create store');

      }



    } catch (error) {

      console.error('❌ Create store error:', error);

      toast.error(error.message || 'Failed to create store');

    } finally {

      setLoading(false);

    }

  };



  const currentTemplate = templates.find(t => t.id === selectedTemplate);

  const formData = watch();



  return (

    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white">

      {/* Enhanced Navigation Header */}

      <div className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-xl border-b border-gray-800 shadow-2xl shadow-black/30">

        <div className="max-w-7xl mx-auto px-4 py-4">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-4">

              <motion.div

                whileHover={{ scale: 1.05 }}

                whileTap={{ scale: 0.95 }}

                onClick={() => navigate('/')}

                className="cursor-pointer group"

              >

                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-blue-500/20 animate-pulse-slow group-hover:shadow-xl group-hover:shadow-purple-500/30 transition-all duration-300">

                  <Store className="w-7 h-7" />

                </div>

              </motion.div>

              <div>

                <motion.h1

                  whileHover={{ scale: 1.02 }}

                  onClick={() => navigate('/')}

                  className="text-1xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent cursor-pointer hover:from-blue-300 hover:to-purple-300 transition-all duration-300"

                >

                  Create Your Digital Store

                </motion.h1>

              </div>

            </div>



            <div className="flex items-center gap-6">

              <div className="hidden md:flex flex-col items-end">

                <div className="text-sm font-medium text-gray-300">

                  Step {step} of {steps.length}

                </div>

                <div className="text-xs text-gray-500">

                  {steps[step - 1]?.description}

                </div>

              </div>

              <div className="w-64 h-3 bg-gray-800/50 rounded-full overflow-hidden shadow-inner">

                <div

                  className="h-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 transition-all duration-700 ease-out"

                  style={{ width: `${(step / steps.length) * 100}%` }}

                ></div>

              </div>

            </div>

          </div>

        </div>

      </div>



      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Enhanced Progress Steps */}

        <div className="flex justify-between mb-16 relative">

          <div className="absolute top-8 left-0 right-0 h-1 bg-gradient-to-r from-gray-800 via-gray-800 to-gray-800 -z-10"></div>

          {steps.map((s, idx) => (

            <div key={s.number} className="flex flex-col items-center z-10">

              <button

                onClick={() => setStep(s.number)}

                className={`w-20 h-20 rounded-2xl flex flex-col items-center justify-center border-2 transition-all duration-500 transform hover:scale-105 ${step >= s.number

                  ? 'bg-gradient-to-br from-blue-600 to-purple-600 border-transparent text-white shadow-xl shadow-blue-500/30'

                  : 'border-gray-700 bg-gray-900/50 text-gray-500 backdrop-blur-sm'

                  } ${step === s.number ? 'ring-4 ring-blue-500/40 scale-110 animate-pulse' : ''}`}

              >

                {step > s.number ? (

                  <Check className="w-8 h-8" />

                ) : (

                  <>

                    {s.icon}

                    <span className="mt-2 text-xs font-medium">{s.title}</span>

                  </>

                )}

              </button>

              <span className={`mt-3 text-sm font-medium transition-all ${step >= s.number ? 'text-white' : 'text-gray-500'}`}>

                {s.title}

              </span>

              <span className="text-xs text-gray-500 mt-1">Step {s.number}</span>

            </div>

          ))}

        </div>



        <div className="bg-gray-900/40 backdrop-blur-lg border border-gray-800/50 rounded-3xl p-8 shadow-2xl shadow-black/20">

          <form onSubmit={handleSubmit(onSubmit)}>

            {/* Step 1: Store Type Selection */}
            {step === 1 && (
              <div className="space-y-10 animate-fadeIn">
                <div className="text-center mb-10">
                  <div className="inline-block p-3 rounded-2xl bg-gradient-to-r from-blue-600/20 to-purple-600/20 mb-4">
                    <Store className="w-8 h-8 text-blue-400" />
                  </div>
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Choose Store Type
                  </h2>
                  <p className="text-gray-400 mt-3 max-w-2xl mx-auto">
                    Select the type of store you want to create. This cannot be changed later.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                  {/* Physical Store Option */}
                  <label className={`relative flex flex-col p-8 cursor-pointer rounded-3xl border-2 transition-all duration-300 ${watch('storeType') === 'physical' ? 'border-blue-500 bg-blue-500/10 shadow-[0_0_30px_rgba(59,130,246,0.2)]' : 'border-gray-800 bg-gray-900/40 hover:bg-gray-800/60 hover:border-gray-700'}`}>
                    <input
                      type="radio"
                      value="physical"
                      {...register('storeType', { required: 'Please select a store type' })}
                      className="peer sr-only"
                    />
                    <div className="mb-6 flex items-center justify-between">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                        <Package className="w-8 h-8 text-white" />
                      </div>
                      {watch('storeType') === 'physical' && (
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">Physical Store</h3>
                    <p className="text-gray-400 leading-relaxed mb-6">
                      For selling physical goods that require shipping. Includes dedicated cart page, order tracking, and shipping management.
                    </p>
                    <ul className="space-y-3 mt-auto">
                      <li className="flex items-center gap-3 text-gray-300">
                        <Truck className="w-5 h-5 text-blue-400" /> Ships physical products
                      </li>
                      <li className="flex items-center gap-3 text-gray-300">
                        <ShoppingCart className="w-5 h-5 text-blue-400" /> Dedicated cart page
                      </li>
                      <li className="flex items-center gap-3 text-gray-300">
                        <MapPin className="w-5 h-5 text-blue-400" /> Delivery & tracking
                      </li>
                    </ul>
                  </label>

                  {/* Digital Store Option */}
                  <label className={`relative flex flex-col p-8 cursor-pointer rounded-3xl border-2 transition-all duration-300 ${watch('storeType') === 'digital' ? 'border-purple-500 bg-purple-500/10 shadow-[0_0_30px_rgba(168,85,247,0.2)]' : 'border-gray-800 bg-gray-900/40 hover:bg-gray-800/60 hover:border-gray-700'}`}>
                    <input
                      type="radio"
                      value="digital"
                      {...register('storeType', { required: 'Please select a store type' })}
                      className="peer sr-only"
                    />
                    <div className="mb-6 flex items-center justify-between">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                        <UploadCloud className="w-8 h-8 text-white" />
                      </div>
                      {watch('storeType') === 'digital' && (
                        <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center shadow-lg">
                          <Check className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">Online Products Store</h3>
                    <p className="text-gray-400 leading-relaxed mb-6">
                      For selling digital goods and services. Includes instant delivery, inline cart drawers, and secure downloads.
                    </p>
                    <ul className="space-y-3 mt-auto">
                      <li className="flex items-center gap-3 text-gray-300">
                        <Zap className="w-5 h-5 text-purple-400" /> Instant digital delivery
                      </li>
                      <li className="flex items-center gap-3 text-gray-300">
                        <PanelRight className="w-5 h-5 text-purple-400" /> Quick inline cart
                      </li>
                      <li className="flex items-center gap-3 text-gray-300">
                        <Shield className="w-5 h-5 text-purple-400" /> Secure file downloads
                      </li>
                    </ul>
                  </label>
                </div>
                {errors.storeType && (
                  <div className="flex justify-center mt-4">
                    <div className="flex items-center gap-2 text-red-400 bg-red-900/20 px-4 py-3 rounded-xl border border-red-900/50">
                      <AlertTriangle className="w-5 h-5" />
                      <p className="font-medium">{errors.storeType.message}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Store Basics */}

            {step === 2 && (

              <div className="space-y-10 animate-fadeIn">

                <div className="text-center mb-10">

                  <div className="inline-block p-3 rounded-2xl bg-gradient-to-r from-blue-600/20 to-purple-600/20 mb-4">

                    <Store className="w-8 h-8 text-blue-400" />

                  </div>

                  <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">

                    Store Information

                  </h2>

                  <p className="text-gray-400 mt-3 max-w-2xl mx-auto">

                    Setup your digital products store with essential information and branding

                  </p>

                </div>



                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                  {/* Left Column */}

                  <div className="space-y-8">

                    {/* Store Name */}

                    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800/50">

                      <label className="block text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">

                        <Store className="w-5 h-5 text-blue-400" />

                        Store Name *

                      </label>

                      <input

                        type="text"

                        {...register('storeName', {

                          required: 'Store name is required',

                          minLength: { value: 3, message: 'Minimum 3 characters' },

                          maxLength: { value: 50, message: 'Maximum 50 characters' }

                        })}

                        className="w-full px-5 py-4 bg-gray-800/30 border border-gray-700/50 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all text-lg"

                        placeholder="e.g., Digital Mastery Pro"

                      />

                      {errors.storeName && (

                        <div className="mt-3 flex items-center gap-2 text-red-400 bg-red-900/20 p-3 rounded-lg">

                          <AlertTriangle className="w-4 h-4" />

                          <p className="text-sm">{errors.storeName.message}</p>

                        </div>

                      )}

                    </div>



                    {/* Short Description */}

                    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800/50">

                      <label className="block text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">

                        <MessageSquare className="w-5 h-5 text-purple-400" />

                        Short Description *

                        <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded-full">

                          Shown on banner

                        </span>

                      </label>

                      <textarea

                        {...register('shortDescription', {

                          required: 'Short description is required for the banner',

                          maxLength: { value: 200, message: 'Maximum 200 characters' }

                        })}

                        rows={2}

                        className="w-full px-5 py-4 bg-gray-800/30 border border-gray-700/50 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent transition-all"

                        placeholder="A catchy tagline that appears on your store banner"

                      />

                      {errors.shortDescription && (

                        <div className="mt-3 flex items-center gap-2 text-red-400 bg-red-900/20 p-3 rounded-lg">

                          <AlertTriangle className="w-4 h-4" />

                          <p className="text-sm">{errors.shortDescription.message}</p>

                        </div>

                      )}

                      <p className="mt-3 text-sm text-gray-500">

                        This will be prominently displayed on your store's banner

                      </p>

                    </div>



                    {/* Contact Information */}

                    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800/50">

                      <label className="block text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">

                        <Phone className="w-5 h-5 text-green-400" />

                        Contact Information

                      </label>



                      <div className="space-y-4">

                        <div>

                          <label className="block text-sm font-medium text-gray-400 mb-2">Email *</label>

                          <input

                            type="email"

                            {...register('contactEmail', {

                              required: 'Contact email is required',

                              pattern: {

                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,

                                message: 'Invalid email address'

                              }

                            })}

                            className="w-full px-4 py-3 bg-gray-800/30 border border-gray-700/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent"

                            placeholder="contact@yourstore.com"

                          />

                        </div>



                        <div>

                          <label className="block text-sm font-medium text-gray-400 mb-2">Phone Number</label>

                          <input

                            type="tel"

                            {...register('phone')}

                            className="w-full px-4 py-3 bg-gray-800/30 border border-gray-700/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent"

                            placeholder="+1 (555) 123-4567"

                          />

                        </div>



                        <div>

                          <label className="block text-sm font-medium text-gray-400 mb-2">Address</label>

                          <input

                            type="text"

                            {...register('address')}

                            className="w-full px-4 py-3 bg-gray-800/30 border border-gray-700/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent"

                            placeholder="123 Digital Ave, Cloud City"

                          />

                        </div>



                        <div>

                          <label className="block text-sm font-medium text-gray-400 mb-2">Delivery Time</label>

                          <input

                            type="text"

                            {...register('deliveryTime')}

                            defaultValue="Instant Download"

                            className="w-full px-4 py-3 bg-gray-800/30 border border-gray-700/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-transparent"

                            placeholder="Instant Download"

                          />

                        </div>

                      </div>

                    </div>

                  </div>



                  {/* Right Column */}

                  <div className="space-y-8">

                    {/* Branding Section */}

                    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800/50">

                      <h3 className="text-lg font-semibold text-gray-300 mb-6 flex items-center gap-2">

                        <ImageIcon className="w-5 h-5 text-pink-400" />

                        Store Branding

                      </h3>



                      <div className="space-y-8">

                        {/* Logo Upload */}

                        <div>

                          <h4 className="font-medium text-gray-300 mb-4">Store Logo</h4>

                          <div className="flex items-start gap-6">

                            <div className="relative">

                              <div className="w-32 h-32 border-2 border-dashed border-gray-600 rounded-2xl flex items-center justify-center overflow-hidden bg-gray-900/50 group hover:border-blue-500 transition-all">

                                {storeLogo ? (

                                  <>

                                    <img src={storeLogo} alt="Logo" className="w-full h-full object-contain p-4" />

                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">

                                      <Edit className="w-6 h-6 text-white" />

                                    </div>

                                  </>

                                ) : (

                                  <Camera className="w-12 h-12 text-gray-500" />

                                )}

                              </div>

                              {storeLogo && (

                                <button

                                  type="button"

                                  onClick={() => setStoreLogo(null)}

                                  className="absolute -top-2 -right-2 bg-red-600 text-white p-1.5 rounded-full hover:bg-red-700"

                                >

                                  <X className="w-3 h-3" />

                                </button>

                              )}

                            </div>

                            <div className="flex-1">

                              <input

                                type="file"

                                ref={logoInputRef}

                                accept="image/*"

                                onChange={(e) => handleFileUpload(e.target.files[0], 'logo')}

                                className="hidden"

                              />

                              <button

                                type="button"

                                onClick={() => logoInputRef.current?.click()}

                                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 rounded-xl font-medium transition-all shadow-lg mb-3"

                              >

                                <UploadCloud className="w-4 h-4 inline mr-2" />

                                Upload Logo

                              </button>

                              <p className="text-sm text-gray-400">

                                PNG, SVG, JPG, WebP • Max 2MB • Recommended: 400×400px

                              </p>

                              <p className="text-xs text-gray-500 mt-2">

                                Your logo appears in the header and on product pages

                              </p>

                            </div>

                          </div>

                        </div>



                        {/* Banner Upload */}

                        <div>

                          <h4 className="font-medium text-gray-300 mb-4">Store Banner</h4>

                          <div className="space-y-4">

                            <div className="relative">

                              <div className="h-48 border-2 border-dashed border-gray-600 rounded-2xl flex items-center justify-center overflow-hidden bg-gray-900/50 group hover:border-purple-500 transition-all">

                                {storeBanner ? (

                                  <>

                                    <img src={storeBanner} alt="Banner" className="w-full h-full object-cover" />

                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">

                                      <Edit className="w-8 h-8 text-white" />

                                    </div>

                                  </>

                                ) : (

                                  <div className="text-center p-8">

                                    <ImagePlus className="w-12 h-12 text-gray-500 mx-auto mb-3" />

                                    <p className="text-gray-400">Upload store banner</p>

                                    <p className="text-sm text-gray-500 mt-1">

                                      This will be displayed prominently at the top of your store

                                    </p>

                                  </div>

                                )}

                              </div>

                              {storeBanner && (

                                <button

                                  type="button"

                                  onClick={() => setStoreBanner(null)}

                                  className="absolute top-4 right-4 bg-red-600 text-white p-2 rounded-full hover:bg-red-700"

                                >

                                  <X className="w-4 h-4" />

                                </button>

                              )}

                            </div>

                            <div>

                              <input

                                type="file"

                                ref={bannerInputRef}

                                accept="image/*"

                                onChange={(e) => handleFileUpload(e.target.files[0], 'banner')}

                                className="hidden"

                              />

                              <button

                                type="button"

                                onClick={() => bannerInputRef.current?.click()}

                                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 rounded-xl font-medium transition-all shadow-lg"

                              >

                                <UploadCloud className="w-4 h-4 inline mr-2" />

                                Upload Banner

                              </button>

                              <p className="text-sm text-gray-400 mt-2">

                                PNG, JPG • Max 5MB • Recommended: 1920×600px

                              </p>

                              <p className="text-xs text-gray-500 mt-1">

                                Banner shows your short description and creates a strong first impression

                              </p>

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>



                    {/* Store Description */}

                    <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800/50">

                      <label className="block text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">

                        <Edit className="w-5 h-5 text-cyan-400" />

                        Store Description

                      </label>

                      <textarea

                        {...register('description')}

                        rows={6}

                        className="w-full px-5 py-4 bg-gray-800/30 border border-gray-700/50 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent"

                        placeholder="Describe your digital products, your mission, and what makes your store special..."

                      />

                      <div className="flex items-center justify-between mt-4 text-sm">

                        <p className="text-gray-500">

                          This will appear on your store's homepage and About page

                        </p>

                        <span className="text-gray-400">{watch('description')?.length || 0}/1000</span>

                      </div>

                    </div>



                    {/* Store URL Preview */}

                    <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 backdrop-blur-sm rounded-2xl p-6 border border-blue-800/30">

                      <label className="block text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">

                        <Link2 className="w-5 h-5 text-blue-400" />

                        Store URL Preview

                      </label>

                      <div className="bg-gray-900/70 rounded-xl p-5 border border-gray-700/50">

                        <div className="flex items-center text-lg">

                          <span className="text-gray-400">{getStoreUrl(generateSlug(storeName) || 'your-store-name')}</span>

                        </div>

                        <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">

                          <p className="text-sm text-gray-400">Preview:</p>

                          <p className="text-blue-300 font-medium">

                            {getStoreUrl(generateSlug(storeName) || 'your-store-name')}

                          </p>

                        </div>

                      </div>

                      <p className="mt-4 text-sm text-gray-400">

                        This will be your store's permanent web address

                      </p>

                    </div>

                  </div>

                </div>



                {/* Advanced Options Toggle */}

                <div className="pt-6 border-t border-gray-800/50">

                  <button

                    type="button"

                    onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}

                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"

                  >

                    {showAdvancedOptions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}

                    {showAdvancedOptions ? 'Hide' : 'Show'} Advanced Options

                  </button>



                  {showAdvancedOptions && (

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gray-900/30 rounded-2xl border border-gray-800/50">

                      <div>

                        <h4 className="font-medium text-gray-300 mb-4">Social Media Links</h4>

                        <div className="space-y-3">

                          <div className="flex items-center gap-3">

                            <Facebook className="w-5 h-5 text-blue-500" />

                            <input

                              type="text"

                              {...register('socialLinks.facebook')}

                              placeholder="Facebook profile URL"

                              className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50"

                            />

                          </div>

                          <div className="flex items-center gap-3">

                            <Instagram className="w-5 h-5 text-pink-500" />

                            <input

                              type="text"

                              {...register('socialLinks.instagram')}

                              placeholder="Instagram profile URL"

                              className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-pink-500/50"

                            />

                          </div>

                          <div className="flex items-center gap-3">

                            <Twitter className="w-5 h-5 text-blue-400" />

                            <input

                              type="text"

                              {...register('socialLinks.twitter')}

                              placeholder="Twitter profile URL"

                              className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-400/50"

                            />

                          </div>

                          <div className="flex items-center gap-3">

                            <Linkedin className="w-5 h-5 text-blue-600" />

                            <input

                              type="text"

                              {...register('socialLinks.linkedin')}

                              placeholder="LinkedIn profile URL"

                              className="flex-1 px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-600/50"

                            />

                          </div>

                        </div>

                      </div>



                      <div>

                        <h4 className="font-medium text-gray-300 mb-4">Store Settings</h4>

                        <div className="space-y-4">

                          <div>

                            <label className="block text-sm font-medium text-gray-400 mb-2">Default Currency</label>

                            <select className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-green-500/50">

                              <option value="USD">USD ($)</option>

                              <option value="EUR">EUR (€)</option>

                              <option value="GBP">GBP (£)</option>

                              <option value="INR">INR (₹)</option>

                              <option value="CAD">CAD ($)</option>

                            </select>

                          </div>



                          <div>

                            <label className="block text-sm font-medium text-gray-400 mb-2">Timezone</label>

                            <select className="w-full px-3 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-green-500/50">

                              <option value="UTC">UTC</option>

                              <option value="America/New_York">EST (America/New_York)</option>

                              <option value="America/Los_Angeles">PST (America/Los_Angeles)</option>

                              <option value="Europe/London">GMT (Europe/London)</option>

                              <option value="Asia/Kolkata">IST (Asia/Kolkata)</option>

                            </select>

                          </div>

                        </div>

                      </div>

                    </div>

                  )}

                </div>

              </div>

            )}



            {/* Step 3: Choose Template */}

            {step === 3 && (

              <div className="space-y-10 animate-fadeIn">

                <div className="text-center mb-10">

                  <div className="inline-block p-3 rounded-2xl bg-gradient-to-r from-cyan-600/20 to-blue-600/20 mb-4">

                    <PaletteIcon className="w-8 h-8 text-cyan-400" />

                  </div>

                  <h2 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">

                    Choose Your Theme

                  </h2>

                  <p className="text-gray-400 mt-3 max-w-2xl mx-auto">

                    Select a professional theme that matches your brand and showcases your digital products beautifully

                  </p>

                </div>



                {/* Template Filter */}

                <div className="flex flex-wrap gap-4 mb-8">

                  <button className="px-4 py-2 bg-blue-600 text-white rounded-xl font-medium">

                    All Themes

                  </button>

                </div>



                {/* Template Grid */}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

                  {templates.map((template) => (

                    <TemplatePreview

                      key={template.id}

                      template={template}

                      isSelected={selectedTemplate === template.id}

                      onClick={() => setSelectedTemplate(template.id)}

                      onPreview={(t) => {

                        setPreviewTemplate(t);

                        setShowLivePreview(true);

                      }}

                      storeData={formData}

                    />

                  ))}

                </div>



                {/* Design Customization */}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">

                  {/* Color Palette */}

                  <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800/50">

                    <h3 className="text-xl font-semibold text-gray-300 mb-6 flex items-center gap-2">

                      <PaletteIcon className="w-5 h-5 text-cyan-400" />

                      Design Customization

                    </h3>



                    <ColorPalettePicker onSelect={setSelectedColorPalette} />



                    {selectedColorPalette && (

                      <div className="mt-6 p-4 bg-gray-800/30 rounded-xl">

                        <h4 className="font-medium text-gray-300 mb-3">Selected Palette:</h4>

                        <div className="flex items-center gap-4">

                          <div className="flex gap-1">

                            {selectedColorPalette.colors.map((color, idx) => (

                              <div

                                key={idx}

                                className="w-8 h-8 rounded-full border border-gray-700"

                                style={{ backgroundColor: color }}

                              />

                            ))}

                          </div>

                          <span className="text-white">{selectedColorPalette.name}</span>

                        </div>

                      </div>

                    )}

                  </div>



                  {/* Theme Selection */}

                  <div className="bg-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-gray-800/50">

                    <h3 className="text-xl font-semibold text-gray-300 mb-6 flex items-center gap-2">

                      <Sun className="w-5 h-5 text-yellow-400" />

                      Theme Mode

                    </h3>



                    <div className="grid grid-cols-2 gap-4">

                      <button

                        type="button"

                        onClick={() => setStoreTheme('light')}

                        className={`p-6 rounded-xl border-2 transition-all ${storeTheme === 'light'

                          ? 'border-blue-500 bg-blue-900/20'

                          : 'border-gray-700 hover:border-gray-600'

                          }`}

                      >

                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mb-3 mx-auto">

                          <Sun className="w-6 h-6 text-yellow-600" />

                        </div>

                        <h4 className="font-medium text-white">Light Mode</h4>

                        <p className="text-sm text-gray-400 mt-1">Clean, bright interface</p>

                      </button>



                      <button

                        type="button"

                        onClick={() => setStoreTheme('dark')}

                        className={`p-6 rounded-xl border-2 transition-all ${storeTheme === 'dark'

                          ? 'border-blue-500 bg-blue-900/20'

                          : 'border-gray-700 hover:border-gray-600'

                          }`}

                      >

                        <div className="w-12 h-12 bg-gray-900 rounded-lg flex items-center justify-center mb-3 mx-auto">

                          <Moon className="w-6 h-6 text-blue-400" />

                        </div>

                        <h4 className="font-medium text-white">Dark Mode</h4>

                        <p className="text-sm text-gray-400 mt-1">Modern, sleek interface</p>

                      </button>

                    </div>



                    <div className="mt-6 p-4 bg-gray-800/30 rounded-xl">

                      <div className="flex items-center justify-between">

                        <div>

                          <h4 className="font-medium text-gray-300">Auto Theme</h4>

                          <p className="text-sm text-gray-400">Follows user's system preference</p>

                        </div>

                        <button

                          type="button"

                          onClick={() => setStoreTheme('auto')}

                          className={`px-4 py-2 rounded-lg ${storeTheme === 'auto'

                            ? 'bg-blue-600 text-white'

                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'

                            }`}

                        >

                          Enable

                        </button>

                      </div>

                    </div>

                  </div>

                </div>



                {/* Selected Template Info */}

                {currentTemplate && (

                  <div className="bg-gradient-to-r from-blue-900/30 via-purple-900/30 to-pink-900/30 backdrop-blur-sm rounded-2xl p-8 border border-blue-800/30 mt-8">

                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">

                      <div className="flex-1">

                        <div className="flex items-center gap-4 mb-4">

                          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">

                            <Layout className="w-8 h-8 text-white" />

                          </div>

                          <div>

                            <div className="flex items-center gap-3">

                              <h3 className="text-2xl font-bold text-white">Selected: {currentTemplate.name}</h3>

                              {currentTemplate.pro && (

                                <span className="text-xs bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1.5 rounded-full font-bold">

                                  PRO Theme

                                </span>

                              )}

                            </div>

                            <p className="text-gray-300 mt-2 text-lg">{currentTemplate.description}</p>

                            <div className="flex flex-wrap gap-2 mt-4">

                              {currentTemplate.features.map((feature, idx) => (

                                <span key={idx} className="text-sm px-3 py-1.5 bg-blue-500/20 text-blue-300 rounded-full hover:bg-blue-500/30 transition-colors">

                                  {feature}

                                </span>

                              ))}

                            </div>

                          </div>

                        </div>

                      </div>

                      <div className="flex gap-3">

                        <button

                          type="button"

                          onClick={() => {

                            setPreviewTemplate(currentTemplate);

                            setShowLivePreview(true);

                          }}

                          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 rounded-xl flex items-center gap-2 font-bold text-lg shadow-xl shadow-blue-500/20"

                        >

                          <Eye className="w-5 h-5" />

                          Live Preview

                        </button>

                      </div>

                    </div>

                  </div>

                )}

              </div>

            )}



            {/* Step 4: Launch Store */}

            {step === 4 && (

              <div className="space-y-10 animate-fadeIn">

                <div className="text-center mb-10">

                  <div className="inline-block p-3 rounded-2xl bg-gradient-to-r from-purple-600/20 to-pink-600/20 mb-4 animate-pulse">

                    <Rocket className="w-8 h-8 text-purple-400" />

                  </div>

                  <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-red-400 bg-clip-text text-transparent">

                    Launch Your Store

                  </h2>

                  <p className="text-gray-400 mt-3 max-w-2xl mx-auto">

                    Review everything and make your store live to the world!

                  </p>

                </div>



                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

                  {/* Store Summary */}

                  <div className="space-y-8">

                    <div className="bg-gradient-to-br from-gray-900/50 to-gray-900/30 backdrop-blur-sm rounded-2xl p-8 border border-gray-800/50">

                      <h3 className="font-bold text-2xl mb-8 flex items-center gap-3">

                        <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center">

                          <Check className="w-6 h-6" />

                        </div>

                        Store Summary

                      </h3>

                      <div className="space-y-6">

                        <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800/50 hover:border-blue-800/50 transition-all">

                          <div className="text-sm text-gray-400 mb-2">Store Name</div>

                          <div className="font-bold text-2xl text-white">{storeName || 'Not set'}</div>

                        </div>



                        <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800/50 hover:border-purple-800/50 transition-all">

                          <div className="text-sm text-gray-400 mb-2">Store URL</div>

                          <div className="font-bold text-xl text-blue-400 break-all">

                            {getStoreUrl(generateSlug(storeName) || 'your-store')}

                          </div>

                          <div className="flex items-center gap-2 mt-3">

                            <ExternalLink className="w-4 h-4 text-gray-500" />

                            <span className="text-sm text-gray-500">This will be your store's Link</span>

                          </div>

                        </div>



                        <div className="grid grid-cols-2 gap-4">

                          <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-800/50">

                            <div className="text-sm text-gray-400 mb-2">Theme</div>

                            <div className="font-semibold text-lg text-white">{storeTheme}</div>

                          </div>

                          <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-800/50">

                            <div className="text-sm text-gray-400 mb-2">Store Type</div>

                            <div className="font-semibold text-lg text-emerald-400">Digital Products</div>

                          </div>

                        </div>



                        <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-800/50">

                          <div className="text-sm text-gray-400 mb-3">Branding Preview</div>

                          <div className="flex items-center gap-4">

                            <div className="w-16 h-16 rounded-xl bg-gray-800 flex items-center justify-center overflow-hidden">

                              {storeLogo ? (

                                <img src={storeLogo} alt="Logo" className="w-full h-full object-contain p-2" />

                              ) : (

                                <Store className="w-8 h-8 text-gray-500" />

                              )}

                            </div>

                            <div className="flex-1">

                              <div className="h-10 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-lg flex items-center px-4">

                                <span className="text-sm font-medium text-gray-300">

                                  {shortDescription || 'No short description set'}

                                </span>

                              </div>

                              <p className="text-xs text-gray-500 mt-2">Banner preview</p>

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>



                    {/* Additional Features */}

                    <div className="bg-gradient-to-r from-emerald-900/20 to-teal-900/20 backdrop-blur-sm rounded-2xl p-8 border border-emerald-800/30">

                      <h4 className="font-bold text-xl mb-6 flex items-center gap-2">

                        <Sparkles className="w-5 h-5 text-emerald-400" />

                        Included Features

                      </h4>

                      <div className="grid grid-cols-2 gap-4">

                        <div className="bg-gray-900/30 p-4 rounded-xl">

                          <div className="flex items-center gap-3 mb-2">

                            <Shield className="w-5 h-5 text-green-400" />

                            <span className="font-medium text-white">Secure Payments</span>

                          </div>

                          <p className="text-xs text-gray-400">Multiple payment gateways</p>

                        </div>

                        <div className="bg-gray-900/30 p-4 rounded-xl">

                          <div className="flex items-center gap-3 mb-2">

                            <BarChart className="w-5 h-5 text-blue-400" />

                            <span className="font-medium text-white">Analytics Dashboard</span>

                          </div>

                          <p className="text-xs text-gray-400">Track sales & visitors</p>

                        </div>

                        <div className="bg-gray-900/30 p-4 rounded-xl">

                          <div className="flex items-center gap-3 mb-2">

                            <Smartphone className="w-5 h-5 text-purple-400" />

                            <span className="font-medium text-white">Mobile Responsive</span>

                          </div>

                          <p className="text-xs text-gray-400">Works on all devices</p>

                        </div>

                        <div className="bg-gray-900/30 p-4 rounded-xl">

                          <div className="flex items-center gap-3 mb-2">

                            <Users className="w-5 h-5 text-pink-400" />

                            <span className="font-medium text-white">Customer Support</span>

                          </div>

                          <p className="text-xs text-gray-400">Built-in ticket system</p>

                        </div>

                      </div>

                    </div>

                  </div>



                  {/* Launch Card */}

                  <div className="space-y-8">

                    <div className="bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white relative overflow-hidden shadow-2xl shadow-purple-500/30">

                      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32"></div>

                      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-24 -translate-x-24"></div>



                      <div className="relative z-10">

                        <div className="flex items-center gap-4 mb-6">

                          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">

                            <Rocket className="w-8 h-8" />

                          </div>

                          <div>

                            <h3 className="font-bold text-3xl">Ready to Launch! 𓆩⚝𓆪</h3>

                            <p className="text-white/80">Make your store live in seconds</p>

                          </div>

                        </div>



                        <ul className="space-y-4 mb-8">

                          <li className="flex items-center gap-3">

                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">

                              <Check className="w-4 h-4" />

                            </div>

                            <span>Store live at: <strong>{getStoreUrl(generateSlug(storeName))}</strong></span>

                          </li>

                          <li className="flex items-center gap-3">

                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">

                              <Check className="w-4 h-4" />

                            </div>

                            <span>Access to admin dashboard immediately</span>

                          </li>

                          <li className="flex items-center gap-3">

                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">

                              <Check className="w-4 h-4" />

                            </div>

                            <span>Start adding digital products right away</span>

                          </li>

                          <li className="flex items-center gap-3">

                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">

                              <Check className="w-4 h-4" />

                            </div>

                            <span>Built-in payment processing with Stripe</span>

                          </li>

                          <li className="flex items-center gap-3">

                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">

                              <Check className="w-4 h-4" />

                            </div>

                            <span>SEO optimized for search engines</span>

                          </li>

                        </ul>



                        <div className="text-center">

                          <button

                            type="submit"

                            disabled={loading || storeLimits.maxStores === 0 || storeLimits.currentStores >= storeLimits.maxStores}

                            className="w-full py-4 bg-white text-blue-600 font-bold rounded-xl hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-2xl text-lg transform hover:scale-[1.02] active:scale-[0.98]"

                          >

                            {loading ? (

                              <div className="flex items-center justify-center">

                                <div className="w-6 h-6 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mr-3"></div>

                                Creating Your Store...

                              </div>

                            ) : storeLimits.maxStores === 0 ? (

                              <div className="flex items-center justify-center">

                                <AlertTriangle className="w-6 h-6 mr-3 text-red-500" />

                                Unable to Verify Limits

                              </div>

                            ) : storeLimits.currentStores >= storeLimits.maxStores ? (

                              <div className="flex items-center justify-center">

                                <Lock className="w-6 h-6 mr-3" />

                                Store Limit Reached

                              </div>

                            ) : (

                              <div className="flex items-center justify-center">

                                <Rocket className="w-6 h-6 mr-3" />

                                Launch Store Now

                              </div>

                            )}

                          </button>

                          <p className="text-white/60 mt-4 text-sm">

                            No credit card required • Free plan includes basic features

                          </p>

                        </div>

                      </div>

                    </div>



                    {/* Quick Tips */}

                    <div className="bg-gradient-to-r from-yellow-900/20 to-orange-900/20 backdrop-blur-sm rounded-2xl p-8 border border-yellow-800/30">

                      <div className="flex items-center gap-3 mb-6">

                        <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center">

                          <Wand2 className="w-6 h-6 text-black" />

                        </div>

                        <div>

                          <h4 className="font-bold text-xl text-yellow-300">Pro Tips 💡</h4>

                          <p className="text-sm text-yellow-200/80">Maximize your store's success</p>

                        </div>

                      </div>



                      <ul className="space-y-4">

                        <li className="flex items-start gap-3">

                          <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">

                            <span className="text-yellow-300 text-sm">1</span>

                          </div>

                          <div>

                            <span className="font-medium text-yellow-200">Add 3-5 products</span>

                            <p className="text-sm text-yellow-200/60 mt-1">Launch with a strong product lineup</p>

                          </div>

                        </li>

                        <li className="flex items-start gap-3">

                          <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">

                            <span className="text-yellow-300 text-sm">2</span>

                          </div>

                          <div>

                            <span className="font-medium text-yellow-200">Write compelling descriptions</span>

                            <p className="text-sm text-yellow-200/60 mt-1">Highlight benefits, not just features</p>

                          </div>

                        </li>

                        <li className="flex items-start gap-3">

                          <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">

                            <span className="text-yellow-300 text-sm">3</span>

                          </div>

                          <div>

                            <span className="font-medium text-yellow-200">Setup payment methods</span>

                            <p className="text-sm text-yellow-200/60 mt-1">Connect Stripe in store settings</p>

                          </div>

                        </li>

                        <li className="flex items-start gap-3">

                          <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">

                            <span className="text-yellow-300 text-sm">4</span>

                          </div>

                          <div>

                            <span className="font-medium text-yellow-200">Customize SEO settings</span>

                            <p className="text-sm text-yellow-200/60 mt-1">Add meta titles and descriptions</p>

                          </div>

                        </li>

                        <li className="flex items-start gap-3">

                          <div className="w-6 h-6 rounded-full bg-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">

                            <span className="text-yellow-300 text-sm">5</span>

                          </div>

                          <div>

                            <span className="font-medium text-yellow-200">Share on social media</span>

                            <p className="text-sm text-yellow-200/60 mt-1">Announce your store launch</p>

                          </div>

                        </li>

                      </ul>



                      <div className="mt-8 pt-6 border-t border-yellow-800/30">

                        <button

                          type="button"

                          onClick={() => navigate('https://discord.gg/6rtYZ8HbKK')}

                          className="w-full py-3 bg-yellow-600/30 hover:bg-yellow-600/40 text-yellow-300 rounded-xl font-medium transition-all flex items-center justify-center gap-2"

                        >

                          <ExternalLink className="w-4 h-4" />

                          Want Guide From Our Team? Join Our Discord Server 🔥

                        </button>

                      </div>

                    </div>

                  </div>

                </div>

              </div>

            )}



            {/* Navigation Buttons */}

            <div className="flex justify-between mt-16 pt-8 border-t border-gray-800/50">

              {step > 1 ? (

                <button

                  type="button"

                  onClick={() => setStep(step - 1)}

                  className="px-10 py-4 border border-gray-700 rounded-xl text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all flex items-center gap-2 text-lg"

                >

                  ← Back

                </button>

              ) : (

                <button

                  type="button"

                  onClick={() => navigate('/dashboard')}

                  className="px-10 py-4 border border-gray-700 rounded-xl text-gray-300 hover:bg-gray-800/50 hover:text-white transition-all flex items-center gap-2 text-lg"

                >

                  ← Dashboard

                </button>

              )}



              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (step === 1 && !formData.storeType) {
                      toast.error('Please select a store type');
                      return;
                    }
                    setStep(step + 1);
                  }}
                  className="px-10 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:opacity-90 transition-all flex items-center gap-3 shadow-xl text-lg font-bold transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (

                <div></div>

              )}

            </div>

          </form>

        </div>

      </div>



      {/* Live Preview Modal */}

      {showLivePreview && previewTemplate && (

        <LivePreviewModal

          template={previewTemplate}

          storeData={formData}

          onClose={() => {

            setShowLivePreview(false);

            setPreviewTemplate(null);

          }}

        />

      )}



      {/* Add CSS animations */}

      <style>{`

        @keyframes pulse-slow {

          0%, 100% { opacity: 1; }

          50% { opacity: 0.8; }

        }

        .animate-pulse-slow {

          animation: pulse-slow 2s ease-in-out infinite;

        }

        @keyframes fadeIn {

          from { opacity: 0; transform: translateY(20px); }

          to { opacity: 1; transform: translateY(0); }

        }

        .animate-fadeIn {

          animation: fadeIn 0.5s ease-out;

        }

      `}</style>

    </div>

  );

};



// Add missing icons

const Sun = ({ className }) => (

  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="https://www.w3.org/2000/svg">

    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />

  </svg>

);



const Moon = ({ className }) => (

  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="https://www.w3.org/2000/svg">

    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />

  </svg>

);



export default CreateStore;
