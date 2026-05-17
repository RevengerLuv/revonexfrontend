// themeStructure.js - Centralized source of truth for store themes

export const themeStructure = {
    modern: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'New Arrivals', columns: 4 } },
        { id: 'features-2', type: 'features', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    elegant: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#1a1a1a' } },
        { id: 'about', type: 'about', defaultSettings: {} },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'The Collection', columns: 3 } },
        { id: 'features-2', type: 'features', defaultSettings: {} },
        { id: 'sale', type: 'banner', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    bold: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff' } },
        { id: 'about', type: 'about', defaultSettings: {} },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Trending Now', columns: 4 } },
        { id: 'banner', type: 'banner', defaultSettings: {} },
        { id: 'trust-badges', type: 'features', defaultSettings: {} },
        { id: 'newsletter', type: 'newsletter', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    dark: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff', backgroundColor: '#111827' } },
        { id: 'banner', type: 'banner', defaultSettings: {} },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Elite Selection', columns: 4, backgroundColor: '#1f2937', textColor: '#ffffff' } },
        { id: 'trust-badges', type: 'features', defaultSettings: {} },
        { id: 'newsletter', type: 'newsletter', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: { backgroundColor: '#111827' } }
    ],
    portfolio: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Projects', columns: 3 } },
        { id: 'features-2', type: 'features', defaultSettings: {} },
        { id: 'cta', type: 'banner', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    storefront: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'center', textColor: '#ffffff' } },
        { id: 'about', type: 'text', defaultSettings: { content: 'About Our Store' } },
        { id: 'categories', type: 'categories', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Featured Products', columns: 4 } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    neon: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#ffffff', backgroundColor: '#05010c' } },
        { id: 'signal', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Cyber Inventory', columns: 4, backgroundColor: '#05010c', textColor: '#ffffff' } },
        { id: 'footer', type: 'footer', defaultSettings: { backgroundColor: '#000000' } }
    ],
    luxe: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#f7e7bd', backgroundColor: '#000000' } },
        { id: 'atelier', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'The Collection', columns: 3, backgroundColor: '#000000', textColor: '#f7e7bd' } },
        { id: 'footer', type: 'footer', defaultSettings: { backgroundColor: '#000000' } }
    ],
    pastel: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#4d3d57', backgroundColor: '#fff8fb' } },
        { id: 'care', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Cloud-soft picks', columns: 4, backgroundColor: '#f4e8ff' } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    brutalist: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#000000', backgroundColor: '#ffffff' } },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Product Clippings', columns: 3 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    retro: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#4a2416', backgroundColor: '#f7dfb3' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Old-School Finds', columns: 4 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    minimal: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#111111', backgroundColor: '#ffffff' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Products', columns: 1 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    street: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#ffffff', backgroundColor: '#101010' } },
        { id: 'drop-info', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Wall Picks', columns: 4, backgroundColor: '#101010', textColor: '#ffffff' } },
        { id: 'footer', type: 'footer', defaultSettings: { backgroundColor: '#000000' } }
    ],
    nature: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#17351f', backgroundColor: '#f3ead8' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Earth-Toned Goods', columns: 4 } },
        { id: 'footer', type: 'footer', defaultSettings: { backgroundColor: '#17351f' } }
    ],
    studio: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#111827', backgroundColor: '#f7f5ef' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Poster Grid', columns: 4 } },
        { id: 'footer', type: 'footer', defaultSettings: {} }
    ],
    candy: [
        { id: 'hero', type: 'hero', defaultSettings: { alignment: 'left', textColor: '#421054', backgroundColor: '#fff7fb' } },
        { id: 'features', type: 'features', defaultSettings: {} },
        { id: 'products', type: 'product-grid', defaultSettings: { title: 'Pop Picks', columns: 4 } },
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
