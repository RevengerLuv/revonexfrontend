import React from 'react';
import { Circle, Triangle, Square, ArrowUpRight } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const StudioTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Studio Store';
  const visibleProducts = products.slice(0, 8);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'Primary-color commerce arranged like a design poster.',
    heroButtonText: 'Shop',
    productsTitle: 'Poster Grid'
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
    <div className="min-h-screen bg-[#f7f5ef] text-[#111827]" style={{ fontFamily: '"Space Grotesk", Arial, sans-serif' }}>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} />

      <section className="mx-auto grid max-w-7xl gap-0 px-4 py-10 md:grid-cols-12 md:py-16">
        <div className="bg-[#0057ff] p-8 text-white md:col-span-5">
          <p className="mb-8 flex items-center gap-3 text-sm font-black uppercase tracking-widest"><Circle className="h-4 w-4 fill-[#ffd500] text-[#ffd500]" /> Bauhaus issue</p>
          <h1 className="text-6xl font-black uppercase leading-[.88] md:text-8xl">{builderSettings.heroTitle}</h1>
        </div>
        <div className="bg-[#ffd500] p-8 md:col-span-3">
          <Triangle className="mb-10 h-20 w-20 fill-black" />
          <p className="text-2xl font-black leading-tight">{builderSettings.heroSubtitle}</p>
          <a href="#products" className="mt-8 inline-flex items-center gap-3 border-b-2 border-black pb-2 font-black uppercase">{builderSettings.heroButtonText} <ArrowUpRight className="h-4 w-4" /></a>
        </div>
        <div className="relative md:col-span-4">
          <img src={heroImage} alt={storeName} className="h-[560px] w-full object-cover grayscale contrast-125" />
          <div className="absolute bottom-0 right-0 bg-[#ff3d00] p-6 text-3xl font-black uppercase text-white">{products.length}<br />Works</div>
        </div>
      </section>

      <section className="border-y-2 border-black">
        <div className="mx-auto grid max-w-7xl md:grid-cols-3">
          <div className="border-black p-6 font-black uppercase md:border-r-2">Geometric grid</div>
          <div className="border-black bg-[#ff3d00] p-6 font-black uppercase text-white md:border-r-2">{deliveryInfo || 'Delivery module'}</div>
          <div className="bg-[#0057ff] p-6 font-black uppercase text-white">Tenant logic intact</div>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-4 py-16">
        <div className="mb-8 grid gap-4 md:grid-cols-[2fr_1fr]">
          <h2 className="text-6xl font-black uppercase leading-none md:text-8xl">{builderSettings.productsTitle}</h2>
          <p className="bg-[#ffd500] p-5 text-xl font-black leading-tight">Products become poster blocks: primary colors, hard geometry, and asymmetric rhythm.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product, index) => (
            <article key={product._id || product.id || index} className={`${index % 4 === 0 ? 'lg:col-span-2' : ''} border-2 border-black bg-white`}>
              <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-72 w-full border-b-2 border-black object-cover" />
              <div className="grid grid-cols-[1fr_auto]">
                <div className="p-4">
                  <p className="text-xs font-black uppercase">{product.category || 'Object'}</p>
                  <h3 className="mt-3 min-h-[3.5rem] text-2xl font-black leading-none">{product.name}</h3>
                  <p className="mt-4 text-2xl font-black">{getPrice(product)}</p>
                </div>
                <button onClick={() => handleAddToCart(product)} className={`${index % 3 === 0 ? 'bg-[#0057ff]' : index % 3 === 1 ? 'bg-[#ff3d00]' : 'bg-[#ffd500] text-black'} px-4 font-black uppercase text-white [writing-mode:vertical-rl]`}>Add</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t-2 border-black px-4 py-10">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-4">
          <div className="bg-[#0057ff] p-6 text-2xl font-black uppercase text-white md:col-span-2">{storeName}</div>
          <div className="bg-[#ffd500] p-6 font-bold">{deliveryInfo || store?.contactEmail || 'Studio support'}</div>
          <div className="bg-[#ff3d00] p-6 text-sm text-white">{policies.slice(0, 2).join(' ')}</div>
        </div>
      </footer>
    </div>
  );
};

export default StudioTemplate;
