import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const CartContext = createContext(null);

const normalizeProductType = (value, fallback = 'DIGITAL') => (
    (value || fallback).toString().toUpperCase()
);

/**
 * Derive the store slug from the current URL path.
 * Handles: /:slug/*, /:slug/cart, subdomain stores (no slug in path).
 * Falls back to getCurrentStoreSlug() for subdomain/custom domain support.
 */
function getStoreSlugFromUrl() {
    if (typeof window === 'undefined') return null;

    // 1. Try extracting from URL path (format: /storeSlug/... )
    const pathParts = window.location.pathname.split('/').filter(Boolean);
    if (pathParts.length > 0) {
        const firstSegment = pathParts[0];
        // Exclude known platform routes that are NOT store slugs
        const platformRoutes = [
            'login', 'register', 'signup', 'dashboard', 'admin', 'owner',
            'create-store', 'add-product', 'profile', 'plans', 'cart',
            'contact', 'terms', 'privacy', 'disclaimer', 'refunds-and-cancelletion',
            'account-delete', 'auth', 'order', 'orders', 'downloads',
            'preview', 'store-preview', 'subscription-checkout',
            'rich-text-editor', 'forgot-password', 'reset-password',
            'pages', 'api'
        ];
        if (!platformRoutes.includes(firstSegment)) {
            return firstSegment;
        }
    }

    // 2. Fallback: subdomain / custom domain detection
    try {
        const { getCurrentStoreSlug } = require('../utils/subdomain');
        const subdomainSlug = getCurrentStoreSlug();
        if (subdomainSlug) return subdomainSlug;
    } catch (e) {
        // subdomain util not available
    }

    return null;
}

export const CartProvider = ({ children }) => {
    // Derive slug once on mount, and update on navigation
    const [storeSlug, setStoreSlug] = useState(() => getStoreSlugFromUrl());
    const slugRef = useRef(storeSlug);

    // Keep slugRef in sync
    useEffect(() => {
        slugRef.current = storeSlug;
    }, [storeSlug]);

    // Listen for navigation events to re-derive slug
    useEffect(() => {
        const handleNavigation = () => {
            const newSlug = getStoreSlugFromUrl();
            if (newSlug !== slugRef.current) {
                setStoreSlug(newSlug);
            }
        };

        window.addEventListener('popstate', handleNavigation);
        return () => window.removeEventListener('popstate', handleNavigation);
    }, []);

    // Build the scoped localStorage key
    const getCartKey = useCallback(() => {
        return storeSlug ? `cart_${storeSlug}` : 'cart_global';
    }, [storeSlug]);

    const [cart, setCart] = useState(() => {
        try {
            const key = storeSlug ? `cart_${storeSlug}` : 'cart_global';
            const savedCart = localStorage.getItem(key);
            return savedCart ? JSON.parse(savedCart) : [];
        } catch (e) {
            return [];
        }
    });

    const [cartOpen, setCartOpen] = useState(false);

    // When storeSlug changes (navigating between stores), reload cart for that store
    useEffect(() => {
        try {
            const key = getCartKey();
            const savedCart = localStorage.getItem(key);
            setCart(savedCart ? JSON.parse(savedCart) : []);
        } catch (e) {
            setCart([]);
        }
    }, [storeSlug, getCartKey]);

    // Auto-save cart to scoped localStorage
    useEffect(() => {
        const key = getCartKey();
        localStorage.setItem(key, JSON.stringify(cart));
    }, [cart, getCartKey]);

    const addToCart = (product, quantity = 1, options = null) => {
        setCart(prev => {
            const existingItemIndex = prev.findIndex(item =>
                item.productId === product._id &&
                (JSON.stringify(item.options || null) === JSON.stringify(options || null) ||
                 (item.variantId && item.variantId === options))
            );

            if (existingItemIndex >= 0) {
                const newCart = [...prev];
                newCart[existingItemIndex].quantity += quantity;
                return newCart;
            }

            return [...prev, {
                productId: product._id,
                name: product.name,
                price: product.price,
                image: product.images?.[0] || product.image,
                quantity,
                options,
                variantId: typeof options === 'string' ? options : undefined,
                storeId: product.store || product.storeId || product.store_id || null,
                productType: normalizeProductType(product.type)
            }];
        });
        setCartOpen(true);
    };

    const removeFromCart = (productId, options = null) => {
        setCart(prev => prev.filter(item =>
            !(item.productId === productId && 
             (JSON.stringify(item.options || null) === JSON.stringify(options || null) || 
              (item.variantId && item.variantId === options)))
        ));
    };

    const updateQuantity = (productId, quantity, options = null) => {
        if (quantity <= 0) {
            removeFromCart(productId, options);
            return;
        }
        setCart(prev => prev.map(item =>
            (item.productId === productId && 
             (JSON.stringify(item.options || null) === JSON.stringify(options || null) || 
              (item.variantId && item.variantId === options)))
                ? { ...item, quantity }
                : item
        ));
    };

    const clearCart = () => setCart([]);

    const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const cartItemCount = cart.reduce((count, item) => count + item.quantity, 0);

    return (
        <CartContext.Provider value={{
            cart,
            setCart,
            cartOpen,
            setCartOpen,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartTotal,
            cartItemCount,
            storeSlug
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
