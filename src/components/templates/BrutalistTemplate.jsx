import React from 'react';
import { ArrowRight, Asterisk, Square } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const BrutalistTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'BRUTAL STORE';
  const visibleProducts = products.slice(0, 9);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'This template is intentionally loud, strict, and structurally wrong in the best way.',
    heroButtonText: 'Shop Now',
    productsTitle: 'Product Clippings'
  });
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
    <div className="min-h-screen bg-white text-black" style={{ fontFamily: 'Arial Black, Impact, sans-serif' }}>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} />

      <section className="grid min-h-[720px] border-b-4 border-black md:grid-cols-[1.3fr_.7fr]">
        <div className="relative flex flex-col justify-between border-black p-5 md:border-r-4 md:p-10">
          <div className="absolute right-4 top-4 rotate-12 border-4 border-black bg-[#f7ff00] px-5 py-3 text-xl uppercase">New</div>
          <div>
            <p className="mb-5 inline-flex items-center gap-2 border-4 border-black px-4 py-2 text-xs uppercase"><Asterisk className="h-4 w-4" /> Raw commerce block</p>
            <h1 className="max-w-5xl text-[5rem] uppercase leading-[.78] tracking-tighter sm:text-[8rem] lg:text-[11rem]">
              {builderSettings.heroTitle}
            </h1>
          </div>
          <div className="grid gap-4 md:grid-cols-[.8fr_1.2fr]">
            <a href="#products" className="flex items-center justify-between border-4 border-black bg-black p-5 text-xl uppercase text-white hover:bg-[#f7ff00] hover:text-black">{builderSettings.heroButtonText} <ArrowRight /></a>
            <p className="border-4 border-black p-5 text-lg uppercase leading-tight">{builderSettings.heroSubtitle}</p>
          </div>
        </div>
        <div className="grid grid-rows-3">
          <div className="border-b-4 border-black p-6 text-5xl uppercase leading-none">{products.length}<br />Items</div>
          <div className="border-b-4 border-black bg-[#f7ff00] p-6 text-3xl uppercase leading-none">{deliveryInfo || 'Delivery rules live here'}</div>
          <div className="p-6 text-5xl uppercase leading-none">No<br />Soft<br />Edges</div>
        </div>
      </section>

      <section id="products" className="p-4 md:p-8">
        <div className="mb-6 grid gap-4 md:grid-cols-[2fr_1fr]">
          <h2 className="border-4 border-black p-4 text-6xl uppercase leading-none md:text-8xl">{builderSettings.productsTitle}</h2>
          <p className="border-4 border-black bg-[#f7ff00] p-4 text-xl uppercase leading-tight">Asymmetric newspaper grid. No shadows. No polish. Full function.</p>
        </div>
        <div className="grid auto-rows-auto gap-4 md:grid-cols-6">
          {visibleProducts.map((product, index) => {
            const span = index % 5 === 0 ? 'md:col-span-3' : index % 3 === 0 ? 'md:col-span-2' : 'md:col-span-2';
            return (
              <article key={product._id || product.id || index} className={`${span} border-4 border-black bg-white p-3`}>
                <div className="grid gap-3 md:grid-cols-[1fr_.75fr]">
                  <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-72 w-full border-4 border-black object-cover grayscale" />
                  <div className="flex flex-col justify-between">
                    <div>
                      <p className="mb-2 inline-block bg-black px-2 py-1 text-xs uppercase text-white">{product.category || 'Object'}</p>
                      <h3 className="text-3xl uppercase leading-none">{product.name}</h3>
                    </div>
                    <div>
                      <p className="my-4 text-4xl">{getPrice(product)}</p>
                      <button onClick={() => handleAddToCart(product)} className="flex w-full items-center justify-between border-4 border-black p-3 text-left text-lg uppercase hover:bg-[#f7ff00]">Add <Square className="h-5 w-5 fill-black" /></button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <footer className="grid border-t-4 border-black md:grid-cols-3">
        <div className="border-black p-6 text-4xl uppercase md:border-r-4">{storeName}</div>
        <div className="border-black p-6 text-lg uppercase md:border-r-4">{deliveryInfo || store?.contactEmail || 'Contact and delivery terms'}</div>
        <div className="space-y-3 p-6 text-sm uppercase">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
      </footer>
    </div>
  );
};

export default BrutalistTemplate;
