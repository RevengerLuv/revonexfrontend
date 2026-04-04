import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState(() => {
        try {
            const savedCart = localStorage.getItem('store_cart');
            return savedCart ? JSON.parse(savedCart) : [];
        } catch (e) {
            return [];
        }
    });

    const [cartOpen, setCartOpen] = useState(false);

    // Auto-save cart to localStorage
    useEffect(() => {
        localStorage.setItem('store_cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product, quantity = 1, options = null) => {
        setCart(prev => {
            const existingItemIndex = prev.findIndex(item =>
                item.productId === product._id &&
                JSON.stringify(item.options) === JSON.stringify(options)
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
                storeId: product.store || product.storeId || product.store_id || null,
                productType: product.type || 'DIGITAL'
            }];
        });
        setCartOpen(true);
    };

    const removeFromCart = (productId, options = null) => {
        setCart(prev => prev.filter(item =>
            !(item.productId === productId && JSON.stringify(item.options) === JSON.stringify(options))
        ));
    };

    const updateQuantity = (productId, quantity, options = null) => {
        if (quantity <= 0) {
            removeFromCart(productId, options);
            return;
        }
        setCart(prev => prev.map(item =>
            (item.productId === productId && JSON.stringify(item.options) === JSON.stringify(options))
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
            cartItemCount
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
