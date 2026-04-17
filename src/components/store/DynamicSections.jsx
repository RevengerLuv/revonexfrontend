import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { getImageUrl } from '../../utils/imageHelpers';

// ==================== HERO SECTION ====================
export const HeroSection = memo(({ settings = {}, store }) => {
    const {
        title = store?.storeName || 'Welcome to our Store',
        subtitle = store?.description || 'Discover amazing products',
        buttonText = 'Shop Now',
        backgroundImage,
        alignment = 'center',
        textColor = '#ffffff',
        backgroundColor = '#000000',
        overlayOpacity = 0.5,
        paddingY = 120,
        fontWeight = 'normal'
    } = settings;

    const bgImage = backgroundImage || store?.banner;

    return (
        <div
            className="relative h-[600px] flex items-center justify-center overflow-hidden"
            style={{ backgroundColor }}
        >
            {/* Background */}
            {bgImage && (
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${bgImage})` }}
                />
            )}

            {/* Overlay */}
            {bgImage && (
                <div
                    className="absolute inset-0 bg-black"
                    style={{ opacity: overlayOpacity }}
                />
            )}

            {/* Content */}
            <div className={`relative z-10 container mx-auto px-6 text-${alignment}`}>
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        color: textColor,
                        fontWeight: fontWeight === 'extra-bold' ? 900 : (fontWeight === 'bold' ? 700 : (fontWeight === 'medium' ? 500 : 400))
                    }}
                    className="text-5xl md:text-7xl font-bold mb-6"
                >
                    {title}
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{ color: textColor }}
                    className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto opacity-90"
                >
                    {subtitle}
                </motion.p>

                <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white text-black px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 transition-colors"
                >
                    {buttonText}
                </motion.button>
            </div>
        </div>
    );
});

// ==================== PRODUCT GRID SECTION ====================
export const ProductGridSection = memo(({ settings = {}, products = [], addToCart }) => {
    const {
        title = 'Featured Products',
        columns = 4,
        showPrice = true,
        showRating = true,
        backgroundColor = '#f9fafb',
        textColor = '#111827',
        paddingY = 80,
        borderRadius = 16,
        fontWeight = 'bold'
    } = settings;

    const gridCols = {
        2: 'grid-cols-1 sm:grid-cols-2',
        3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
    }[columns] || 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

    return (
        <div className="py-20" style={{ backgroundColor, paddingTop: `${paddingY}px`, paddingBottom: `${paddingY}px` }}>
            <div className="container mx-auto px-6">
                <h2
                    className="text-3xl font-bold mb-12 text-center"
                    style={{
                        color: textColor,
                        fontWeight: fontWeight === 'extra-bold' ? 900 : (fontWeight === 'bold' ? 700 : (fontWeight === 'medium' ? 500 : 400))
                    }}
                >
                    {title}
                </h2>

                <div className={`grid ${gridCols} gap-8`}>
                    {products.map((product) => (
                        <motion.div
                            key={product._id}
                            whileHover={{ y: -10 }}
                            className="bg-white dark:bg-gray-800 shadow-lg overflow-hidden group"
                            style={{ borderRadius: `${borderRadius}px` }}
                        >
                            <div className="relative h-64 overflow-hidden">
                                <img
                                    src={getImageUrl(product.images?.[0])}
                                    alt={product.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <button
                                    onClick={() => addToCart(product)}
                                    className="absolute bottom-4 right-4 bg-white text-black p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity translate-y-4 group-hover:translate-y-0"
                                >
                                    <ShoppingCart className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-6">
                                <h3 className="font-bold text-lg mb-2 dark:text-white">{product.name}</h3>
                                <div className="flex items-center justify-between">
                                    {showPrice && (
                                        <span className="text-xl font-bold text-purple-600">
                                            {product.currencyPreference === 'USD' ? '$' : '₹'}{product.currencyPreference === 'USD' ? product.priceUSD : product.price}
                                        </span>
                                    )}
                                    {showRating && (
                                        <div className="flex items-center gap-1 text-yellow-400">
                                            <Star className="w-4 h-4 fill-current" />
                                            <span className="text-sm text-gray-600 dark:text-gray-400">{product.rating || 4.5}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
});

// ==================== FEATURES SECTION ====================
export const FeaturesSection = memo(({ settings = {} }) => {
    const {
        features = [
            { title: 'Secured Shipping', desc: 'On all orders over $50' },
            { title: 'Secure Payment', desc: '100% secure payment' },
            { title: '24/7 Support', desc: 'Dedicated support' }
        ],
        backgroundColor = '#ffffff',
        textColor = '#111827',
        paddingY = 64,
        borderRadius = 16,
        fontWeight = 'bold'
    } = settings;

    return (
        <div className="border-t border-gray-100 dark:border-gray-800" style={{ backgroundColor, paddingTop: `${paddingY}px`, paddingBottom: `${paddingY}px` }}>
            <div className="container mx-auto px-6">
                <div className={`grid grid-cols-1 md:grid-cols-${features.length} gap-8`}>
                    {features.map((feature, idx) => (
                        <div key={idx} className="text-center p-6 bg-black/5" style={{ borderRadius: `${borderRadius}px` }}>
                            <h3
                                className="font-bold text-xl mb-2"
                                style={{
                                    color: textColor,
                                    fontWeight: fontWeight === 'extra-bold' ? 900 : (fontWeight === 'bold' ? 700 : (fontWeight === 'medium' ? 500 : 400))
                                }}
                            >
                                {feature.title}
                            </h3>
                            <p style={{ color: textColor, opacity: 0.7 }}>{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
});

// ==================== FOOTER SECTION ====================
export const FooterSection = memo(({ settings = {}, store }) => {
    const {
        copyrightText = `© ${new Date().getFullYear()} ${store?.storeName || 'Store'}. All rights reserved.`,
        backgroundColor = '#111827',
        textColor = '#ffffff',
        paddingY = 48
    } = settings;

    return (
        <footer style={{ backgroundColor, color: textColor, paddingTop: `${paddingY}px`, paddingBottom: `${paddingY}px` }}>
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div>
                        <h3 className="text-2xl font-bold mb-6">{store?.storeName || 'Store'}</h3>
                        <p className="text-gray-400">
                            {store?.description || 'The best products for you.'}
                        </p>
                    </div>

                    <div>
                        <h4 className="font-bold mb-6">Quick Links</h4>
                        <ul className="space-y-3 text-gray-400">
                            <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Products</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold mb-6">Contact</h4>
                        <ul className="space-y-3 text-gray-400">
                            <li>{store?.contactEmail}</li>
                            <li>{store?.phone}</li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-bold mb-6">Newsletter</h4>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="bg-gray-800 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                            />
                            <button className="bg-purple-600 p-2 rounded-lg hover:bg-purple-700">
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-400">{copyrightText}</p>
                </div>
            </div>
        </footer>
    );
});
