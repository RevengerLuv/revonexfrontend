import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Tag, ArrowRight } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const StreetTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Street Drop';
  const visibleProducts = products.slice(0, 8);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'Streetwear energy, loud drop mechanics, and product cards that feel pasted to a city wall.',
    heroButtonText: 'Shop Drop',
    productsTitle: 'Wall Picks'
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
    <div className="min-h-screen bg-[#101010] text-white" style={{ fontFamily: 'Impact, "Arial Black", sans-serif' }}>
      <style>{`.torn{clip-path:polygon(0 3%,8% 0,18% 4%,27% 0,42% 3%,53% 0,65% 4%,78% 0,90% 4%,100% 0,100% 96%,90% 100%,76% 95%,63% 100%,50% 96%,37% 100%,22% 95%,10% 100%,0 96%)}.spray{background-image:radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px);background-size:9px 9px}`}</style>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} variant="dark" />

      <section className="spray relative overflow-hidden px-4 py-16">
        <div className="absolute -left-12 top-16 rotate-[-12deg] bg-[#ff4d00] px-8 py-4 text-4xl uppercase text-black">Drop</div>
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.15fr_.85fr] md:items-center">
          <div className="relative z-10">
            <p className="mb-5 inline-flex items-center gap-2 bg-white px-4 py-2 text-sm uppercase text-black"><Flame className="h-4 w-4" /> Limited release</p>
            <h1 className="text-6xl uppercase italic leading-[.82] text-white sm:text-8xl lg:text-[10rem]">
              {builderSettings.heroTitle}
            </h1>
            <p className="mt-8 max-w-xl border-l-8 border-[#a3ff12] pl-5 text-xl uppercase leading-7 text-white/80">{builderSettings.heroSubtitle}</p>
            <a href="#products" className="mt-10 inline-flex items-center gap-3 bg-[#a3ff12] px-8 py-5 text-2xl uppercase text-black">{builderSettings.heroButtonText} <ArrowRight /></a>
          </div>
          <motion.div initial={{ rotate: 3 }} animate={{ rotate: -2 }} transition={{ repeat: Infinity, repeatType: 'reverse', duration: 3.5 }} className="torn bg-white p-4">
            <img src={heroImage} alt={storeName} className="h-[560px] w-full object-cover grayscale contrast-125" />
          </motion.div>
        </div>
      </section>

      <section className="bg-[#ff4d00] px-4 py-5 text-black">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 text-2xl uppercase">
          <span>New stock: {products.length}</span>
          <span>{deliveryInfo || 'Fast drop fulfillment'}</span>
          <span>Cart: {cart.length}</span>
        </div>
      </section>

      <section id="products" className="spray px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-10 text-6xl uppercase italic text-[#f6f000] md:text-8xl">{builderSettings.productsTitle}</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <motion.article key={product._id || product.id || index} whileHover={{ rotate: index % 2 ? 2 : -2, y: -8 }} className="torn bg-white p-4 text-black">
                <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-72 w-full object-cover grayscale transition group-hover:grayscale-0" />
                <div className="mt-4 flex items-center justify-between">
                  <span className="bg-black px-3 py-1 text-xs uppercase text-white">{product.category || 'Drop'}</span>
                  <Tag className="h-5 w-5" />
                </div>
                <h3 className="mt-4 min-h-[4rem] text-3xl uppercase leading-none">{product.name}</h3>
                <p className="mt-2 line-clamp-2 font-sans text-sm">{product.shortDescription || product.description || 'Fresh drop item.'}</p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-3xl">{getPrice(product)}</span>
                  <button onClick={() => handleAddToCart(product)} className="bg-[#f6f000] px-4 py-3 uppercase">Add</button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-white/20 bg-black px-4 py-12">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          <p className="text-5xl uppercase italic text-[#a3ff12]">{storeName}</p>
          <p className="uppercase text-white/70">{deliveryInfo || store?.contactEmail || 'Drop desk'}</p>
          <div className="space-y-2 font-sans text-sm text-white/60">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
        </div>
      </footer>
    </div>
  );
};

export default StreetTemplate;
