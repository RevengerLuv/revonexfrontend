import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, ShoppingBasket, Sprout, SunMedium } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const NatureTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Nature Store';
  const visibleProducts = products.slice(0, 8);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'Earthy, calm, botanical commerce with natural forms and soft cards.',
    heroButtonText: 'Gather goods',
    productsTitle: 'Earth-Toned Goods'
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
    <div className="min-h-screen bg-[#f3ead8] text-[#17351f]" style={{ fontFamily: 'Georgia, serif' }}>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} />

      <section className="relative overflow-hidden px-4 py-14">
        <svg className="absolute -left-20 top-16 h-72 w-72 text-[#8fb339]/30" viewBox="0 0 200 200"><path fill="currentColor" d="M43,-63C56,-50,67,-37,72,-21C77,-5,76,14,67,28C58,42,41,51,24,60C7,70,-10,81,-27,78C-44,75,-61,58,-68,40C-75,22,-72,0,-64,-17C-57,-35,-45,-48,-30,-60C-15,-72,0,-84,16,-82C31,-80,30,-76,43,-63Z" transform="translate(100 100)" /></svg>
        <svg className="absolute -right-24 bottom-10 h-96 w-96 text-[#2f6f3e]/20" viewBox="0 0 200 200"><path fill="currentColor" d="M38,-57C52,-50,68,-44,74,-32C80,-20,77,-2,70,13C63,28,52,40,39,51C26,62,13,72,-3,76C-20,80,-40,78,-53,67C-66,56,-72,37,-76,19C-80,1,-81,-16,-74,-29C-67,-42,-53,-51,-39,-58C-26,-65,-13,-70,0,-70C13,-70,25,-64,38,-57Z" transform="translate(100 100)" /></svg>
        <div className="relative mx-auto grid max-w-7xl gap-10 md:grid-cols-[.85fr_1.15fr] md:items-center">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#2f6f3e] px-5 py-3 text-sm font-bold text-[#f3ead8]"><Sprout className="h-4 w-4" /> Organic storefront</p>
            <h1 className="text-5xl leading-tight text-[#17351f] sm:text-7xl">{builderSettings.heroTitle}</h1>
            <p className="mt-7 max-w-xl text-xl leading-9 text-[#536240]">{builderSettings.heroSubtitle}</p>
            <a href="#products" className="mt-9 inline-flex rounded-full bg-[#17351f] px-8 py-4 font-bold text-[#f3ead8]">{builderSettings.heroButtonText}</a>
          </div>
          <motion.div initial={{ borderRadius: '48% 52% 56% 44%' }} animate={{ borderRadius: ['48% 52% 56% 44%', '55% 45% 42% 58%', '48% 52% 56% 44%'] }} transition={{ repeat: Infinity, duration: 8 }} className="overflow-hidden bg-[#2f6f3e] p-4 shadow-2xl shadow-[#17351f]/20">
            <img src={heroImage} alt={storeName} className="h-[560px] w-full rounded-[inherit] object-cover" />
          </motion.div>
        </div>
      </section>

      <section className="bg-[#17351f] px-4 py-8 text-[#f3ead8]">
        <div className="mx-auto grid max-w-7xl gap-5 md:grid-cols-3">
          {[['Conscious selection', Leaf], [deliveryInfo || 'Grounded delivery', SunMedium], [`${products.length} natural picks`, ShoppingBasket]].map(([text, Icon]) => (
            <div key={text} className="flex items-center gap-4 rounded-[2rem] border border-[#f3ead8]/20 p-5"><Icon className="h-6 w-6 text-[#d8a15d]" /> <span>{text}</span></div>
          ))}
        </div>
      </section>

      <section id="products" className="px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-10 text-5xl text-[#17351f] md:text-7xl">{builderSettings.productsTitle}</h2>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <article key={product._id || product.id || index} className="rounded-[2rem] bg-[#fff8ea] p-4 shadow-[0_22px_50px_rgba(23,53,31,.13)]">
                <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-64 w-full rounded-[1.5rem] object-cover" />
                <div className="p-3">
                  <span className="rounded-full bg-[#e2d3b8] px-3 py-1 text-xs font-bold text-[#536240]">{product.category || 'Harvest'}</span>
                  <h3 className="mt-4 min-h-[4rem] text-2xl leading-tight">{product.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#536240]">{product.shortDescription || product.description || 'Naturally presented product.'}</p>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-2xl font-bold">{getPrice(product)}</span>
                    <button onClick={() => handleAddToCart(product)} className="rounded-full bg-[#2f6f3e] px-5 py-3 font-bold text-[#f3ead8]">Add</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[#17351f] px-4 py-12 text-[#f3ead8]">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          <div><p className="text-3xl">{storeName}</p><p className="mt-3 text-[#f3ead8]/65">{store?.contactEmail || 'hello@nature.store'}</p></div>
          <div>{deliveryInfo || 'Eco-conscious delivery details.'}</div>
          <div className="space-y-2 text-sm text-[#f3ead8]/65">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
        </div>
      </footer>
    </div>
  );
};

export default NatureTemplate;
