import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, BadgePercent, Disc3, Phone } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const RetroTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Retro Catalog';
  const visibleProducts = products.slice(0, 8);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'Warm catalog nostalgia with modern checkout hiding underneath the paper texture.',
    heroButtonText: 'Flip the catalog',
    productsTitle: 'Old-School Finds'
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
    <div className="min-h-screen bg-[#f7dfb3] text-[#4a2416]" style={{ fontFamily: 'Georgia, serif' }}>
      <style>{`.retro-grain{background-image:radial-gradient(rgba(74,36,22,.12) 1px, transparent 1px);background-size:5px 5px}.stamp{border:3px dashed #7c2d12}`}</style>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} />

      <section className="retro-grain relative overflow-hidden px-4 py-14">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[.9fr_1.1fr]">
          <div className="rounded-[2rem] border-4 border-[#7c2d12] bg-[#fff2cf] p-8 shadow-[12px_12px_0_#c46b2d]">
            <div className="stamp mb-8 inline-flex rotate-[-6deg] items-center gap-2 rounded-full bg-[#f97316] px-6 py-3 text-sm font-black uppercase text-[#fff2cf]">
              <BadgePercent className="h-5 w-5" /> Catalog Special
            </div>
            <h1 className="text-5xl font-black leading-none text-[#7c2d12] sm:text-7xl">{builderSettings.heroTitle}</h1>
            <p className="mt-7 text-xl leading-8">{builderSettings.heroSubtitle}</p>
            <a href="#products" className="mt-8 inline-flex rounded-full bg-[#8fb339] px-7 py-4 text-lg font-black uppercase text-[#fff2cf]">{builderSettings.heroButtonText}</a>
          </div>
          <motion.div initial={{ rotate: 2 }} animate={{ rotate: -2 }} transition={{ repeat: Infinity, repeatType: 'reverse', duration: 4 }} className="relative rounded-[1rem] border-8 border-[#fff2cf] bg-[#7c2d12] p-4 shadow-[18px_18px_0_#f97316]">
            <img src={heroImage} alt={storeName} className="h-[520px] w-full rounded-lg object-cover sepia" />
            <div className="absolute -bottom-8 left-8 rounded-full border-4 border-[#7c2d12] bg-[#f7c948] px-8 py-5 text-2xl font-black uppercase text-[#7c2d12]">New Arrival</div>
          </motion.div>
        </div>
      </section>

      <section className="border-y-4 border-[#7c2d12] bg-[#c46b2d] px-4 py-6 text-[#fff2cf]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-lg font-black uppercase">
          <span className="flex items-center gap-2"><Disc3 /> Analog feel</span>
          <span>{deliveryInfo || 'Fast fulfillment'}</span>
          <span>{products.length} catalog pages</span>
        </div>
      </section>

      <section id="products" className="retro-grain px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-10 text-center text-5xl font-black uppercase text-[#7c2d12] md:text-7xl">{builderSettings.productsTitle}</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <article key={product._id || product.id || index} className="rounded-[1.5rem] border-4 border-[#7c2d12] bg-[#fff2cf] p-4 shadow-[8px_8px_0_#c46b2d]">
                <div className="relative">
                  <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-64 w-full rounded-xl border-4 border-[#f1c16d] object-cover sepia" />
                  <span className="stamp absolute -right-3 -top-3 rotate-12 rounded-full bg-[#f97316] px-4 py-3 text-xs font-black uppercase text-[#fff2cf]">Page {index + 1}</span>
                </div>
                <h3 className="mt-5 min-h-[4rem] text-2xl font-black leading-tight text-[#7c2d12]">{product.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm">{product.shortDescription || product.description || 'Vintage styled product page.'}</p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-2xl font-black">{getPrice(product)}</span>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#7c2d12] px-4 py-3 font-black uppercase text-[#fff2cf]"
                    aria-label={`Add ${product.name || 'product'} to cart`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="retro-grain border-t-4 border-[#7c2d12] bg-[#f1c16d] px-4 py-12">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          <div><p className="text-4xl font-black uppercase">{storeName}</p><p className="mt-3 flex items-center gap-2"><Phone className="h-4 w-4" /> {store?.phone || store?.contactEmail || 'Vintage help desk'}</p></div>
          <div className="rounded-2xl bg-[#fff2cf] p-5 font-bold">{deliveryInfo || 'Delivery details will be confirmed at checkout.'}</div>
          <div className="space-y-2 text-sm font-bold">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
        </div>
      </footer>
    </div>
  );
};

export default RetroTemplate;
