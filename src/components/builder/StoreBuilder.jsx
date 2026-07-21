import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Eye, Monitor, Tablet, Smartphone, ArrowLeft, Loader, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import apiService from '../../services/api';
import { getStorePages } from '../../services/pageService';
import ElementsLibrary from './ElementsLibrary';
import PropertiesPanel from './PropertiesPanel';
import { themeStructure, getDefaultSettings } from '../../theme/themeStructure';

const StoreBuilder = ({ user, store, onExit }) => {
    const [design, setDesign] = useState({
        isCustomLayout: false,
        globalStyles: {},
        overrides: {} // Now tracking only modified sections
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [selectedBlockId, setSelectedBlockId] = useState(null);
    const [previewMode, setPreviewMode] = useState('desktop'); // desktop, tablet, mobile
    const [mobileSidebar, setMobileSidebar] = useState(null); // 'library', 'properties', null
    const [draggingBlockType, setDraggingBlockType] = useState(null);

    // Page state for multi-page builder support
    const [currentPage, setCurrentPage] = useState('home');
    const [pageSlug, setPageSlug] = useState(null);
    const [customPages, setCustomPages] = useState([]);

    const themePresetLayouts = {
        modern: [
            { id: 'h1', type: 'hero', settings: { title: 'Welcome to our Modern Store', subtitle: 'Experience the latest in tech and design' } },
            { id: 'f1', type: 'features', settings: {} },
            { id: 'p1', type: 'product-grid', settings: { title: 'New Arrivals' } },
            { id: 'ft1', type: 'footer', settings: {} }
        ],
        elegant: [
            { id: 'h1', type: 'hero', settings: { title: 'Timeless Elegance', subtitle: 'Curated for the refined taste' } },
            { id: 'p1', type: 'product-grid', settings: { title: 'The Collection' } },
            { id: 'ft1', type: 'footer', settings: {} }
        ],
        bold: [
            { id: 'h1', type: 'hero', settings: { title: 'Bold. Strong. Unique.', subtitle: 'Make a statement' } },
            { id: 'p1', type: 'product-grid', settings: { title: 'Trending Now' } },
            { id: 'ft1', type: 'footer', settings: {} }
        ],
        dark: [
            { id: 'h1', type: 'hero', settings: { title: 'Premium Dark Experience', subtitle: 'Sophistication in every detail' } },
            { id: 'p1', type: 'product-grid', settings: { title: 'Elite Products' } },
            { id: 'ft1', type: 'footer', settings: {} }
        ],
        gaming: [
            { id: 'h1', type: 'hero', settings: { title: 'Level Up Your Game', subtitle: 'The ultimate gaming gear' } },
            { id: 'p1', type: 'product-grid', settings: { title: 'Gear Up' } },
            { id: 'ft1', type: 'footer', settings: {} }
        ]
    };

    // Load initial design
    useEffect(() => {
        if (store) {
            const designData = store.storeDesign || {};

            // Note: designData might already have overrides if migrated or previously saved in new system
            setDesign({
                isCustomLayout: designData.isCustomLayout || false,
                globalStyles: designData.globalStyles || {
                    fontFamily: 'Inter',
                    primaryColor: '#3B82F6'
                },
                overrides: designData.overrides || {}
            });

            setLoading(false);

            // Load custom pages created for this store
            getStorePages(store._id)
                .then(pages => setCustomPages(pages || []))
                .catch(err => console.warn('[StoreBuilder] Failed to load custom pages:', err));
        }
    }, [store]);

    // Sync design changes to iframe
    useEffect(() => {
        const iframe = document.getElementById('store-preview-frame');
        if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({
                type: 'UPDATE_DESIGN',
                payload: design
            }, '*');
        }
    }, [design]);

    // Sync active page changes to iframe
    useEffect(() => {
        const iframe = document.getElementById('store-preview-frame');
        if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage({
                type: 'CHANGE_PAGE',
                page: currentPage,
                pageSlug: pageSlug
            }, '*');
        }
    }, [currentPage, pageSlug]);

    // Sync selected section back to iframe for visual highlighting
    useEffect(() => {
        const iframe = document.getElementById('store-preview-frame');
        if (iframe && iframe.contentWindow) {
            if (selectedBlockId) {
                iframe.contentWindow.postMessage({
                    type: 'HIGHLIGHT_SECTION',
                    payload: selectedBlockId
                }, '*');
                
                // On mobile, automatically switch to properties if something is selected
                if (window.innerWidth < 1024) {
                    setMobileSidebar('properties');
                }
            } else {
                iframe.contentWindow.postMessage({
                    type: 'DESELECT_SECTION'
                }, '*');
            }
        }
    }, [selectedBlockId]);

    // Listen for messages from iframe
    useEffect(() => {
        const handleMessage = (event) => {
            const { type, payload } = event.data;
            if (type === 'SELECT_SECTION') {
                setSelectedBlockId(payload);
            }
            if (type === 'ADD_SECTION') {
                handleAddSection(payload);
                if (window.innerWidth < 1024) {
                    setMobileSidebar(null);
                }
            }
            if (type === 'LAYOUT_UPDATED') {
                setDesign(prev => ({ ...prev, overrides: payload }));
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    const handleSave = async (publish = false) => {
        setSaving(true);
        try {
            const endpoint = `/api/stores/${store._id}/design`;

            const response = await apiService.put(endpoint, {
                overrides: design.overrides,
                globalStyles: design.globalStyles
            });

            if (response.data.success) {
                toast.success(publish ? 'Store design published live! 🚀' : 'Design draft saved.');
                if (publish) {
                    setDesign(prev => ({ ...prev, isCustomLayout: true }));
                }
            }
        } catch (error) {
            console.error('Failed to save:', error);
            toast.error(error.response?.data?.error || 'Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    const handleAddSection = (type) => {
        const id = `${type}-${Date.now()}`;
        setDesign(prev => ({
            ...prev,
            overrides: {
                ...prev.overrides,
                [id]: { type, settings: getDefaultSettings(type), isVisible: true }
            }
        }));
        setSelectedBlockId(id);
        return id;
    };

    const handlePreviewDrop = (event) => {
        event.preventDefault();
        event.stopPropagation();

        const type = event.dataTransfer.getData('application/react-dnd')
            || event.dataTransfer.getData('text/plain')
            || draggingBlockType;

        if (!type) return;

        handleAddSection(type);
        setDraggingBlockType(null);
        if (window.innerWidth < 1024) {
            setMobileSidebar('properties');
        }
    };

    const handlePreviewDragOver = (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
    };

    // Find the currently selected block, either from overrides or from the theme base
    const getSelectedBlock = () => {
        if (!selectedBlockId) return null;

        // 1. Check if it's an existing override
        if (design.overrides[selectedBlockId]) {
            return { id: selectedBlockId, ...design.overrides[selectedBlockId] };
        }

        // 2. Check if it's a theme section that hasn't been overridden yet
        const currentTheme = store.template || 'modern';
        const structure = themeStructure[currentTheme] || themeStructure.modern;
        const themeSection = structure.find(s => s.id === selectedBlockId);

        if (themeSection) {
            return {
                id: themeSection.id,
                type: themeSection.type,
                settings: themeSection.defaultSettings || {}
            };
        }

        // 3. Page section defaults (Navbar, Footer, Cart, Orders, Downloads, Custom Pages)
        const pageDefaults = {
            'navbar': { id: 'navbar', type: 'navbar', settings: { title: store?.storeName || 'Store Navbar' } },
            'footer': { id: 'footer', type: 'footer', settings: { copyright: `© ${store?.storeName || 'Store'}` } },
            'cart-section': { id: 'cart-section', type: 'cart', settings: { title: 'Shopping Cart', checkoutText: 'Proceed to Pay' } },
            'orders-section': { id: 'orders-section', type: 'orders', settings: { title: 'My Orders', subtitle: 'Track and manage your order history' } },
            'downloads-section': { id: 'downloads-section', type: 'downloads', settings: { title: 'My Downloads', subtitle: 'Access your purchased digital files' } },
            'custom-page-section': { id: 'custom-page-section', type: 'custom-page', settings: { title: 'Custom Page' } }
        };

        if (pageDefaults[selectedBlockId]) {
            return pageDefaults[selectedBlockId];
        }

        // 4. General fallback block definition
        return {
            id: selectedBlockId,
            type: selectedBlockId.replace('-section', ''),
            settings: {}
        };
    };

    const selectedBlock = getSelectedBlock();

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-gray-900 text-white">
                <div className="text-center">
                    <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-purple-500" />
                    <p>Loading Builder...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col text-white">
            {/* Top Bar */}
            <div className="h-16 border-b border-gray-800 bg-gray-900 px-4 flex items-center justify-between gap-2 overflow-x-auto overflow-y-hidden no-scrollbar">
                <div className="flex items-center gap-3 min-w-fit">
                    <button
                        onClick={onExit}
                        className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Exit Builder"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="hidden sm:block">
                        <h1 className="font-bold text-base leading-tight">Store Builder</h1>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">{store.storeName}</p>
                    </div>
                </div>

                {/* Page Selector */}
                <div className="flex items-center gap-2">
                    <select
                        value={currentPage === 'custom_page' ? `custom:${pageSlug}` : currentPage}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val.startsWith('custom:')) {
                                setCurrentPage('custom_page');
                                setPageSlug(val.replace('custom:', ''));
                            } else {
                                setCurrentPage(val);
                                setPageSlug(null);
                            }
                        }}
                        className="bg-gray-800 border border-gray-700 text-gray-200 text-xs font-medium rounded-lg px-3 py-2 outline-none focus:border-purple-500 transition-colors cursor-pointer"
                    >
                        <option value="home">🏠 Homepage</option>
                        <option value="cart">🛒 Cart</option>
                        <option value="orders">📦 Orders</option>
                        <option value="downloads">⬇️ Downloads</option>
                        {customPages.length > 0 && customPages.map(p => (
                            <option key={p._id} value={`custom:${p.slug}`}>
                                📄 {p.title}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Device & Sidebar Toggles for Mobile */}
                <div className="flex items-center gap-2">
                    <div className="flex items-center bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => { setPreviewMode('desktop'); setMobileSidebar(null); }}
                            className={`p-2 rounded-md transition-all ${previewMode === 'desktop' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Monitor className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setPreviewMode('tablet')}
                            className={`p-2 rounded-md transition-all ${previewMode === 'tablet' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Tablet className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => { setPreviewMode('mobile'); if(window.innerWidth < 1024) setMobileSidebar(null); }}
                            className={`p-2 rounded-md transition-all ${previewMode === 'mobile' ? 'bg-gray-700 text-white shadow' : 'text-gray-400 hover:text-white'}`}
                        >
                            <Smartphone className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Sidebar Toggles (Mobile Only) */}
                    <div className="lg:hidden flex items-center bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setMobileSidebar(mobileSidebar === 'library' ? null : 'library')}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${mobileSidebar === 'library' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}
                        >
                            Blocks
                        </button>
                        <button
                            onClick={() => setMobileSidebar(mobileSidebar === 'properties' ? null : 'properties')}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${mobileSidebar === 'properties' ? 'bg-purple-600 text-white' : 'text-gray-400'} ${!selectedBlockId ? 'opacity-50 cursor-not-allowed' : ''}`}
                            disabled={!selectedBlockId}
                        >
                            Edit
                        </button>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 min-w-fit">
                    <button
                        onClick={() => {
                            const origin = window.location.origin;
                            window.open(`${origin}/${store.storeSlug}`, '_blank');
                        }}
                        className="hidden md:flex px-4 py-2 text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors items-center gap-2"
                    >
                        <Eye className="w-4 h-4" /> Live
                    </button>
                    <button
                        onClick={() => handleSave(false)}
                        disabled={saving}
                        className="px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs sm:text-sm font-medium transition-colors border border-gray-700"
                    >
                        Draft
                    </button>
                    <button
                        onClick={() => handleSave(true)}
                        disabled={saving}
                        className="px-3 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1 sm:gap-2 shadow-lg shadow-purple-900/20"
                    >
                        {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span className="hidden xs:inline">Publish</span>
                        <span className="xs:hidden">Pub</span>
                    </button>
                </div>
            </div>

            {/* Main Builder Area */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Left Sidebar - Library */}
                <div className={`
                    lg:relative lg:translate-x-0 transition-transform duration-300 z-30
                    absolute inset-y-0 left-0 w-72 bg-gray-900 border-r border-gray-800
                    ${mobileSidebar === 'library' ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}>
                    <ElementsLibrary
                        onAddSection={handleAddSection}
                        onDragStart={setDraggingBlockType}
                        onDragEnd={() => setDraggingBlockType(null)}
                    />
                </div>

                {/* Center - Iframe Preview */}
                <div className="flex-1 overflow-hidden bg-gray-950 flex justify-center py-4 sm:py-8 relative">
                    <motion.div
                        layout
                        className={`bg-white h-full transition-all duration-300 shadow-2xl overflow-hidden flex flex-col relative ${
                            previewMode === 'mobile' ? 'w-[375px] rounded-[2rem] sm:rounded-[3rem] border-4 sm:border-8 border-gray-800 mx-4' :
                            previewMode === 'tablet' ? 'w-[768px] rounded-xl sm:rounded-2xl border-2 sm:border-4 border-gray-800 mx-4' :
                            'w-full max-w-[1400px]'
                        }`}
                        onDragOver={handlePreviewDragOver}
                        onDrop={handlePreviewDrop}
                    >
                        {loading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
                                <Loader className="animate-spin text-gray-500" />
                            </div>
                        )}
                        <iframe
                            id="store-preview-frame"
                            src={`/store-preview/${store._id}?builder=true&page=${currentPage}${pageSlug ? `&pageSlug=${pageSlug}` : ''}`}
                            title="Store Preview"
                            className="w-full h-full border-0 bg-white"
                            onLoad={() => {
                                // Send initial design when loaded
                                const iframe = document.getElementById('store-preview-frame');
                                iframe?.contentWindow?.postMessage({
                                    type: 'UPDATE_DESIGN',
                                    payload: design
                                }, '*');
                                setLoading(false);
                            }}
                        />
                        {draggingBlockType && (
                            <div
                                className="absolute inset-0 z-20 flex items-center justify-center bg-purple-950/25 border-4 border-dashed border-purple-500/70 text-purple-50"
                                onDragOver={handlePreviewDragOver}
                                onDrop={handlePreviewDrop}
                            >
                                <div className="rounded-xl bg-gray-950/90 border border-purple-400/40 px-5 py-4 text-center shadow-2xl">
                                    <p className="text-sm font-semibold">Drop to add section</p>
                                    <p className="mt-1 text-xs uppercase tracking-wider text-purple-200">{draggingBlockType}</p>
                                </div>
                            </div>
                        )}
                    </motion.div>
                    
                    {/* Click Overlay to close sidebar on mobile */}
                    {mobileSidebar && (
                        <div 
                            className="lg:hidden absolute inset-0 bg-black/50 z-20"
                            onClick={() => setMobileSidebar(null)}
                        />
                    )}
                </div>

                {/* Right Sidebar - Properties */}
                <div className={`
                    lg:relative lg:translate-x-0 transition-transform duration-300 z-30
                    absolute inset-y-0 right-0 w-80 bg-gray-900 border-l border-gray-800
                    ${mobileSidebar === 'properties' ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
                `}>
                    <PropertiesPanel
                        selectedBlock={selectedBlock}
                        onUpdate={(id, updates) => {
                            setDesign(prev => ({
                                ...prev,
                                overrides: {
                                    ...prev.overrides,
                                    [id]: {
                                        type: selectedBlock?.type, // CRITICAL: Always preserve the type
                                        ...prev.overrides[id],
                                        ...updates,
                                        settings: {
                                            ...(prev.overrides[id]?.settings || selectedBlock?.settings || {}),
                                            ...(updates.settings || {})
                                        }
                                    }
                                }
                            }));
                        }}
                        onClose={() => {
                            setSelectedBlockId(null);
                            setMobileSidebar(null);
                        }}
                    />
                </div>
            </div>
        </div>

    );
};

export default StoreBuilder;
