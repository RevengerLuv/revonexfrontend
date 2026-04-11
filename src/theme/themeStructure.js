// themeStructure.js - Centralized source of truth for store themes

export const themeStructure = {
    modern: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'New Arrivals', columns: 4 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    elegant: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#1a1a1a' } },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'The Collection', columns: 3 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    bold: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Trending Now', columns: 4 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    dark: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff', backgroundColor: '#111827' } },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Elite Selection', columns: 4, backgroundColor: '#1f2937', textColor: '#ffffff' } },
        { id: 'footer', type: 'footer', defaultSettings: { backgroundColor: '#111827' } }
    ],
    gaming: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#00ff00' } },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Gear Up', columns: 4 } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    portfolio: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center' } },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Projects', columns: 3 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    storefront: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff' } },
        { id: 'about', type: 'text', defaultSettings: { content: 'About Our Store' } },
        { id: 'categories', type: 'categories', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Featured Products', columns: 4 } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ]
};

export const getDefaultSettings = (type) => {
    // Return universal defaults if specific theme defaults aren't found
    const defaults = {
        'hero': { title: '', subtitle: '', buttonText: 'Shop Now', alignment: 'center', textColor: '#ffffff' },
        'product-grid': { title: 'Products', columns: 4, showPrice: true, showRating: true },
        'features': { features: [] },
        'footer': { showSocial: true }
    };
    return defaults[type] || {};
};
