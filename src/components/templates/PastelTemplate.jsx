import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const PastelTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Pastel Shop';
  const visibleProducts = products.slice(0, 8);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'A soft, airy shopping experience for gentle rituals, pretty shelves, and everyday little luxuries.',
    heroButtonText: 'Shop the glow',
    productsTitle: 'Cloud-soft picks'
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
    <div className="min-h-screen bg-[#fff8fb] text-[#56465f]" style={{ fontFamily: '"Nunito", "Inter", sans-serif' }}>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} />

      <section className="relative overflow-hidden px-4 pb-24 pt-12">
        <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-[#c8f3e7] blur-3xl" />
        <div className="absolute -right-20 top-8 h-80 w-80 rounded-full bg-[#ffd7e8] blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-[1.05fr_.95fr]">
          <div className="relative z-10">
            <motion.div initial={{ scale: .94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#fff0bc] px-5 py-3 text-sm font-black text-[#806b32]">
              <Sparkles className="h-4 w-4" /> Soft launch collection
            </motion.div>
            <h1 className="max-w-3xl text-5xl font-black leading-[1.02] text-[#4d3d57] sm:text-7xl">
              {builderSettings.heroTitle}
            </h1>
            <p className="mt-7 max-w-2xl text-xl leading-9 text-[#78667e]">{builderSettings.heroSubtitle}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#products" className="rounded-full bg-[#e9adc9] px-7 py-4 font-black text-white shadow-[0_16px_36px_rgba(233,173,201,.34)]">{builderSettings.heroButtonText}</a>
              <a href="#care" className="rounded-full bg-white px-7 py-4 font-black text-[#7b6891]">Delivery care</a>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -left-6 -top-6 h-32 w-32 rounded-[45%_55%_60%_40%] bg-[#fff0bc]" />
            <div className="absolute -bottom-8 -right-6 h-36 w-36 rounded-[60%_40%_45%_55%] bg-[#c8f3e7]" />
            <motion.img initial={{ rotate: -3 }} animate={{ rotate: 2 }} transition={{ repeat: Infinity, repeatType: 'reverse', duration: 5 }} src={heroImage} alt={storeName} className="relative h-[520px] w-full rounded-[3rem] object-cover shadow-[0_28px_80px_rgba(168,136,170,.28)]" />
          </div>
        </div>
        <svg className="absolute bottom-0 left-0 w-full text-[#f4e8ff]" viewBox="0 0 1440 120" preserveAspectRatio="none"><path fill="currentColor" d="M0,80 C220,20 360,120 580,70 C820,20 980,120 1440,50 L1440,120 L0,120 Z" /></svg>
      </section>

      <section id="care" className="bg-[#f4e8ff] px-4 py-12">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          {['Soft packaging', deliveryInfo || 'Gentle delivery window', 'Secure checkout'].map((item) => (
            <div key={item} className="rounded-[2rem] bg-white/70 p-6 text-center font-black text-[#6d5a74] shadow-[0_14px_34px_rgba(168,136,170,.14)]">{item}</div>
          ))}
        </div>
      </section>

      <section id="products" className="bg-[#f4e8ff] px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="text-5xl font-black text-[#4d3d57]">{builderSettings.productsTitle}</h2>
            <p className="max-w-md text-[#78667e]">Oversized bubbly cards keep the storefront friendly while live product data stays untouched.</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <motion.article key={product._id || product.id || index} whileHover={{ y: -10, rotate: index % 2 ? 1 : -1 }} className="rounded-[2.5rem] bg-white p-4 shadow-[0_20px_50px_rgba(168,136,170,.18)]">
                <div className="relative">
                  <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-64 w-full rounded-[2rem] object-cover" />
                  <button className="absolute right-4 top-4 rounded-full bg-white/85 p-3 text-[#e9adc9]"><Heart className="h-4 w-4" /></button>
                </div>
                <div className="p-3">
                  <span className="rounded-full bg-[#c8f3e7] px-3 py-1 text-xs font-black text-[#557c71]">{product.category || 'Sweet find'}</span>
                  <h3 className="mt-4 min-h-[3.25rem] text-xl font-black text-[#4d3d57]">{product.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#78667e]">{product.shortDescription || product.description || 'Softly curated for your store.'}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-2xl font-black text-[#8b6a97]">{getPrice(product)}</span>
                    <button onClick={() => handleAddToCart(product)} className="rounded-full bg-[#e9adc9] px-5 py-3 text-sm font-black text-white">Add</button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#fff8fb] px-4 py-12">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          <div><p className="text-3xl font-black">{storeName}</p><p className="mt-3 text-[#78667e]">{store?.contactEmail || 'hello@pastel.store'}</p></div>
          {deliveryInfo && <div className="rounded-[2rem] bg-[#c8f3e7] p-6 font-bold">{deliveryInfo}</div>}
          <div className="space-y-2 text-sm text-[#78667e]">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
        </div>
      </footer>
    </div>
  );
};

export default PastelTemplate;
