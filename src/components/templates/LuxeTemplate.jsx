import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, ArrowUpRight, Gem, Clock } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const LuxeTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Maison Luxe';
  const visibleProducts = products.slice(0, 6);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'An austere black canvas for precise product desire, edited with gold type and restrained commerce.',
    heroButtonText: 'View collection',
    productsTitle: 'The Collection'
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
    <div className="min-h-screen bg-black text-[#f7e7bd]" style={{ fontFamily: 'Georgia, Cambria, serif' }}>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} variant="dark" />

      <section className="mx-auto grid max-w-[1500px] gap-10 px-5 py-12 md:grid-cols-[.72fr_1.28fr] md:py-20">
        <div className="flex flex-col justify-between border-y border-[#d7bd73]/30 py-10">
          <div>
            <p className="mb-8 flex items-center gap-3 text-xs uppercase tracking-[0.34em] text-[#d7bd73]"><Gem className="h-4 w-4" /> Private release</p>
            <h1 className="text-5xl font-normal leading-[0.98] text-[#fff7df] sm:text-7xl md:text-8xl">{builderSettings.heroTitle}</h1>
          </div>
          <div className="mt-12 max-w-md">
            <p className="text-xl leading-9 text-[#f7e7bd]/78">{builderSettings.heroSubtitle}</p>
            <a href="#products" className="mt-10 inline-flex items-center gap-4 border-b border-[#d7bd73] pb-2 text-xs uppercase tracking-[0.34em] text-[#d7bd73]">{builderSettings.heroButtonText} <ArrowUpRight className="h-4 w-4" /></a>
          </div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative">
          <img src={heroImage} alt={storeName} className="h-[680px] w-full object-cover grayscale contrast-110" />
          <div className="absolute bottom-0 left-0 right-0 grid grid-cols-3 border-y border-[#d7bd73]/30 bg-black/78 backdrop-blur">
            <div className="p-5 text-xs uppercase tracking-[0.24em] text-[#d7bd73]">Editorial 01</div>
            <div className="border-x border-[#d7bd73]/30 p-5 text-xs uppercase tracking-[0.24em] text-[#d7bd73]">{categories?.[1] || categories?.[0] || 'Collection'}</div>
            <div className="p-5 text-right text-xs uppercase tracking-[0.24em] text-[#d7bd73]">{visibleProducts.length ? `${visibleProducts.length} pieces` : 'New'}</div>
          </div>
        </motion.div>
      </section>

      <section id="atelier" className="border-y border-[#d7bd73]/25">
        <div className="mx-auto grid max-w-[1500px] gap-0 px-5 md:grid-cols-3">
          <div className="border-[#d7bd73]/25 py-8 md:border-r"><p className="text-xs uppercase tracking-[0.32em] text-[#d7bd73]">01 Objects</p><p className="mt-3 text-3xl">{products.length}</p></div>
          <div className="border-[#d7bd73]/25 py-8 md:border-r md:px-8"><p className="text-xs uppercase tracking-[0.32em] text-[#d7bd73]">02 Delivery</p><p className="mt-3 text-lg">{deliveryInfo || 'Concierge fulfillment'}</p></div>
          <div className="py-8 md:px-8"><p className="text-xs uppercase tracking-[0.32em] text-[#d7bd73]">03 Cart</p><p className="mt-3 text-lg">{cart.length} selected</p></div>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-[1500px] px-5 py-20">
        <div className="mb-12 grid gap-8 md:grid-cols-[1fr_2fr]">
          <h2 className="text-5xl font-normal leading-none md:text-7xl">{builderSettings.productsTitle}</h2>
          <p className="max-w-xl text-lg leading-8 text-[#f7e7bd]/65">Large product photography, hairline divisions, and no decorative softness. Every item is presented like an editorial object.</p>
        </div>
        <div className="grid border-t border-[#d7bd73]/25 md:grid-cols-3">
          {visibleProducts.map((product, index) => (
            <article key={product._id || product.id || index} className="group border-b border-[#d7bd73]/25 py-8 md:border-r md:px-8">
              <div className="overflow-hidden">
                <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-[420px] w-full object-cover grayscale transition duration-500 group-hover:grayscale-0" />
              </div>
              <div className="mt-6 flex items-start justify-between gap-6">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.32em] text-[#d7bd73]">{product.category || 'Item'} / {String(index + 1).padStart(2, '0')}</p>
                  <h3 className="mt-3 text-2xl leading-tight text-[#fff7df]">{product.name}</h3>
                </div>
                <p className="text-xl text-[#d7bd73]">{getPrice(product)}</p>
              </div>
              <button onClick={() => handleAddToCart(product)} className="mt-7 flex w-full items-center justify-between border-y border-[#d7bd73]/40 py-4 text-xs uppercase tracking-[0.32em] text-[#d7bd73] hover:bg-[#d7bd73] hover:px-4 hover:text-black">
                Add to bag <ShoppingBag className="h-4 w-4" />
              </button>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#d7bd73]/25 px-5 py-14">
        <div className="mx-auto grid max-w-[1500px] gap-8 md:grid-cols-[1.2fr_.8fr_.8fr]">
          <div>
            <p className="text-3xl uppercase tracking-[0.26em]">{storeName}</p>
            <p className="mt-5 max-w-md text-[#f7e7bd]/60">{store?.contactEmail || store?.email || 'concierge@revonex.store'}</p>
          </div>
          <div className="flex items-start gap-3 text-[#f7e7bd]/70"><Clock className="mt-1 h-4 w-4 text-[#d7bd73]" /> {deliveryInfo || 'Premium delivery terms shown at checkout.'}</div>
          <div className="space-y-3 text-sm text-[#f7e7bd]/55">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
        </div>
      </footer>
    </div>
  );
};

export default LuxeTemplate;
