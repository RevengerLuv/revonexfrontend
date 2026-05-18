import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Sparkles, Candy, SmilePlus } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const CandyTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Candy Shop';
  const visibleProducts = products.slice(0, 8);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'Bright gradients, bubbly actions, pill cards, and product energy made for quick joyful shopping.',
    heroButtonText: 'Start popping',
    productsTitle: 'Pop Picks'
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
    <div className="min-h-screen bg-[#fff7fb] text-[#421054]" style={{ fontFamily: '"Baloo 2", "Nunito", sans-serif' }}>
      <style>{`@keyframes candyBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}.candy-bounce{animation:candyBounce 2.4s infinite}.shine{box-shadow:inset 0 3px 0 rgba(255,255,255,.55),0 16px 35px rgba(255,79,195,.28)}`}</style>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} />

      <section className="relative overflow-hidden px-4 py-12">
        <div className="absolute left-10 top-20 h-24 w-24 rounded-full bg-[#ccff00]" />
        <div className="absolute right-12 top-28 h-32 w-32 rounded-full bg-[#00d4ff]" />
        <div className="absolute bottom-16 left-1/3 h-20 w-20 rounded-full bg-[#ff4fc3]" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-[1fr_.9fr]">
          <div className="relative z-10">
            <motion.div className="candy-bounce mb-6 inline-flex items-center gap-2 rounded-full bg-[#ccff00] px-6 py-3 text-lg font-black"><Candy className="h-5 w-5" /> Dopamine drop</motion.div>
            <h1 className="max-w-4xl text-6xl font-black leading-[.9] text-[#421054] sm:text-8xl">
              {builderSettings.heroTitle}
            </h1>
            <p className="mt-7 max-w-2xl text-2xl leading-9 text-[#7b2e91]">{builderSettings.heroSubtitle}</p>
            <a href="#products" className="shine mt-9 inline-flex rounded-full bg-[#ff4fc3] px-9 py-5 text-2xl font-black text-white">{builderSettings.heroButtonText}</a>
          </div>
          <motion.div animate={{ rotate: [0, 3, -3, 0] }} transition={{ repeat: Infinity, duration: 5 }} className="rounded-[4rem] bg-gradient-to-br from-[#ff4fc3] via-[#8b5cf6] to-[#00d4ff] p-5">
            <img src={heroImage} alt={storeName} className="h-[540px] w-full rounded-[3.2rem] object-cover" />
          </motion.div>
        </div>
      </section>

      <section className="px-4 py-8">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
          {[[`Products ${products.length}`, Sparkles], [deliveryInfo || 'Super sweet delivery', SmilePlus], [`Cart bubbles ${cart.length}`, ShoppingCart]].map(([text, Icon], index) => (
            <div key={text} className={`${index === 0 ? 'bg-[#ccff00]' : index === 1 ? 'bg-[#00d4ff]' : 'bg-[#ff4fc3] text-white'} rounded-full px-7 py-5 text-center text-xl font-black shine`}><Icon className="mx-auto mb-2 h-6 w-6" /> {text}</div>
          ))}
        </div>
      </section>

      <section id="products" className="px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-10 text-center text-6xl font-black md:text-8xl">{builderSettings.productsTitle}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <motion.article key={product._id || product.id || index} whileHover={{ y: -10, scale: 1.02 }} className="rounded-[999px] bg-white p-5 text-center shine">
                <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="mx-auto h-64 w-full rounded-[999px] object-cover" />
                <span className="mt-5 inline-block rounded-full bg-[#ccff00] px-4 py-1 text-sm font-black">{product.category || 'Treat'}</span>
                <h3 className="mx-auto mt-4 min-h-[4rem] max-w-[220px] text-2xl font-black leading-tight">{product.name}</h3>
                <p className="mx-auto mt-2 line-clamp-2 max-w-[220px] text-sm text-[#7b2e91]">{product.shortDescription || product.description || 'Playful product card.'}</p>
                <p className="mt-5 text-3xl font-black text-[#ff4fc3]">{getPrice(product)}</p>
                <button onClick={() => handleAddToCart(product)} className="shine mt-4 rounded-full bg-gradient-to-r from-[#ff4fc3] to-[#00d4ff] px-7 py-4 font-black text-white">Add</button>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-gradient-to-r from-[#ff4fc3] via-[#8b5cf6] to-[#00d4ff] px-4 py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          <p className="text-4xl font-black">{storeName}</p>
          <p className="rounded-[2rem] bg-white/20 p-5 font-black">{deliveryInfo || store?.contactEmail || 'Sweet support'}</p>
          <div className="space-y-2 text-sm">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
        </div>
      </footer>
    </div>
  );
};

export default CandyTemplate;
