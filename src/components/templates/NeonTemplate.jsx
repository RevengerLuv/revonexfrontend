import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Shield, Truck, Radio, Star } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const NeonTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Neon Store';
  const visibleProducts = products.slice(0, 8);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'High-voltage drops for digital shoppers, gamers, and night-market collectors.',
    heroButtonText: 'Enter Shop',
    productsTitle: 'Cyber Inventory'
  });
  const heroImage = getImageUrl(builderSettings.heroImageSource);
  const deliveryInfo = settings?.deliveryInfo || store?.deliveryTime || store?.settings?.deliveryInfo;
  const policies = [settings?.shippingPolicy, settings?.refundPolicy, store?.settings?.shippingPolicy, store?.settings?.refundPolicy].filter(Boolean);

  const getPrice = (product) => {
    const symbol = product?.currencyPreference === 'USD' ? '$' : '₹';
    return `${symbol}${Number(product?.currencyPreference === 'USD' ? product?.priceUSD || product?.price : product?.price || product?.priceUSD || 0).toFixed(2)}`;
  };

  const handleAddToCart = (product) => {
    if (props.addToCart) return props.addToCart(product);
    if (onAddToCart) return onAddToCart(product);
    const nextCart = [...cart, { ...product, quantity: 1 }];
    localStorage.setItem(cartKey, JSON.stringify(nextCart));
    if (props.setCart) props.setCart(nextCart);
  };

  return (
    <div className="min-h-screen bg-[#05010c] text-cyan-50 overflow-hidden font-mono">
      <style>{`
        @keyframes neonScan { 0% { transform: translateY(-100%); } 100% { transform: translateY(100%); } }
        @keyframes glitchShift { 0%,100% { transform: translate(0); } 20% { transform: translate(-2px,1px); } 40% { transform: translate(2px,-1px); } 60% { transform: translate(-1px,-1px); } 80% { transform: translate(1px,2px); } }
        .neon-grid { background-image: linear-gradient(rgba(0,245,255,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,43,214,.12) 1px, transparent 1px); background-size: 42px 42px; }
        .neon-scan:before { content: ""; position: absolute; inset: 0; background: linear-gradient(transparent, rgba(0,245,255,.18), transparent); animation: neonScan 6s linear infinite; pointer-events: none; }
        .glitch { animation: glitchShift 1.9s infinite; text-shadow: 0 0 18px #00f5ff, 3px 0 #ff2bd6, -3px 0 #00f5ff; }
      `}</style>

      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} variant="dark" />

      <section className="neon-grid neon-scan relative min-h-[720px] px-4 py-16 md:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,43,214,.28),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(0,245,255,.22),transparent_32%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_420px] md:items-end">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 border border-cyan-300/50 bg-cyan-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-cyan-200">
              <Radio className="h-4 w-4" /> Live Signal
            </div>
            <h1 className="glitch max-w-4xl text-5xl font-black uppercase leading-none text-white sm:text-7xl lg:text-8xl">
              {builderSettings.heroTitle}
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-cyan-100/80">
              {builderSettings.heroSubtitle}
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href="#products" className="bg-cyan-300 px-7 py-4 text-center text-sm font-black uppercase tracking-[0.22em] text-black shadow-[0_0_30px_rgba(0,245,255,.55)]">{builderSettings.heroButtonText}</a>
              <a href="#signal" className="border border-pink-400 px-7 py-4 text-center text-sm font-black uppercase tracking-[0.22em] text-pink-200">View Protocol</a>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative border border-cyan-300/40 bg-black/50 p-3 shadow-[0_0_40px_rgba(0,245,255,.22)]">
            <img src={heroImage} alt={storeName} className="h-[430px] w-full object-cover opacity-90 mix-blend-screen" />
            <div className="absolute -bottom-6 -left-6 border border-pink-400 bg-black px-5 py-4 text-pink-200 shadow-[0_0_24px_rgba(255,43,214,.45)]">
              <p className="text-xs uppercase tracking-[0.28em]">Featured File</p>
              <p className="mt-1 text-xl font-black">{store?.shortDescription || 'New Drop'}</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="signal" className="border-y border-cyan-300/20 bg-black px-4 py-6">
        <div className="mx-auto grid max-w-7xl gap-4 text-sm uppercase tracking-[0.2em] text-cyan-100 md:grid-cols-3">
          <div className="flex items-center gap-3"><Zap className="text-pink-300" /> Instant checkout routing</div>
          <div className="flex items-center gap-3"><Shield className="text-cyan-300" /> Tenant isolated storefront</div>
          <div className="flex items-center gap-3"><Truck className="text-lime-300" /> {deliveryInfo || 'Fast delivery window'}</div>
        </div>
      </section>

      <section id="products" className="neon-grid px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="text-4xl font-black uppercase text-white md:text-6xl">{builderSettings.productsTitle}</h2>
            <p className="max-w-sm text-cyan-100/70">Hover the cards to wake the border field. The product data is live from this tenant.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <motion.article key={product._id || product.id || index} whileHover={{ y: -8 }} className="group relative border border-cyan-300/30 bg-black/70 p-3 shadow-[0_0_0_rgba(0,245,255,0)] transition hover:border-pink-400 hover:shadow-[0_0_34px_rgba(255,43,214,.32)]">
                <div className="relative overflow-hidden">
                  <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-56 w-full object-cover grayscale-[.2] transition duration-300 group-hover:scale-105 group-hover:grayscale-0" />
                  <span className="absolute left-3 top-3 bg-cyan-300 px-2 py-1 text-xs font-black uppercase text-black">{product.category || 'Drop'}</span>
                </div>
                <div className="pt-4">
                  <div className="mb-2 flex items-center gap-1 text-yellow-300"><Star className="h-4 w-4 fill-current" /> {product.rating || '5.0'}</div>
                  <h3 className="min-h-[3.5rem] text-xl font-black uppercase text-white">{product.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-cyan-100/65">{product.shortDescription || product.description || 'Signal-ready product'}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-2xl font-black text-cyan-200">{getPrice(product)}</span>
                    <button onClick={() => handleAddToCart(product)} className="border border-pink-400 px-3 py-2 text-xs font-black uppercase text-pink-200 hover:bg-pink-500 hover:text-black">Add</button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-cyan-300/30 bg-black px-4 py-10">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="text-2xl font-black uppercase tracking-[0.2em] text-cyan-200">{storeName}</p>
            <p className="mt-3 max-w-md text-sm text-cyan-100/60">{store?.description || 'Cyber storefront powered by Revonex.'}</p>
          </div>
          <div className="grid gap-4 text-sm text-cyan-100/70 sm:grid-cols-2">
            {deliveryInfo && <div className="border border-cyan-300/20 p-4">{deliveryInfo}</div>}
            {policies.slice(0, 2).map((policy, index) => <div key={index} className="border border-pink-300/20 p-4">{policy}</div>)}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default NeonTemplate;
