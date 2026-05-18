import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { getImageUrl, getProductImages } from '../../utils/imageHelpers';
import { getBuilderTemplateSettings } from '../../utils/templateHelpers';
import SharedStoreNavbar from './SharedStoreNavbar';

const MinimalTemplate = (props) => {
  const { store = {}, products = [], categories = [], settings = {}, onAddToCart, cartItems = [] } = props;
  const storeSlug = store?.storeSlug || store?.slug || props.storeSlug || 'store';
  const cartKey = `cart_${storeSlug}`;
  const cart = props.cart || cartItems || [];
  const storeName = store?.name || store?.storeName || 'Minimal Store';
  const visibleProducts = products.slice(0, 6);
  const builderSettings = getBuilderTemplateSettings(props, {
    heroTitle: storeName,
    heroSubtitle: 'Extreme whitespace, one accent, and only the product information that matters.',
    heroButtonText: 'View selection',
    productsTitle: 'Products'
  });
  const heroImage = getImageUrl(builderSettings.heroImageSource);
  const deliveryInfo = settings?.deliveryInfo || store?.deliveryTime || store?.settings?.deliveryInfo;
  const policies = [settings?.shippingPolicy, settings?.refundPolicy, store?.settings?.shippingPolicy, store?.settings?.refundPolicy].filter(Boolean);
  const accent = '#0f766e';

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
    <div className="min-h-screen bg-white text-[#111]" style={{ fontFamily: '"Helvetica Neue", Arial, sans-serif' }}>
      <SharedStoreNavbar {...props} store={store} categories={categories} cart={cart} />

      <section id="top" className="mx-auto max-w-7xl px-5 pb-28 pt-16 md:pt-28">
        <div className="grid gap-20 md:grid-cols-[.6fr_1.4fr] md:items-end">
          <div>
            <p className="mb-16 text-xs font-light uppercase tracking-[0.28em]" style={{ color: accent }}>Selected objects</p>
            <h1 className="text-5xl font-extralight leading-[1.05] tracking-tight sm:text-7xl">{builderSettings.heroTitle}</h1>
            <p className="mt-10 max-w-sm text-lg font-light leading-9 text-neutral-500">{builderSettings.heroSubtitle}</p>
            <a href="#products" className="mt-12 inline-flex items-center gap-3 border-b border-black pb-2 text-sm font-light">{builderSettings.heroButtonText} <ArrowRight className="h-4 w-4" /></a>
          </div>
          <img src={heroImage} alt={storeName} className="h-[650px] w-full object-cover" />
        </div>
      </section>

      <section className="border-y border-neutral-200 px-5 py-10">
        <div className="mx-auto grid max-w-7xl gap-8 text-sm font-light text-neutral-500 md:grid-cols-3">
          <p>{products.length} products</p>
          <p>{deliveryInfo || 'Delivery details available at checkout'}</p>
          <p>{store?.contactEmail || 'Support available through the storefront'}</p>
        </div>
      </section>

      <section id="products" className="mx-auto max-w-7xl px-5 py-28">
        <div className="mb-24 max-w-xl">
          <h2 className="text-4xl font-extralight md:text-6xl">{builderSettings.productsTitle}</h2>
          <p className="mt-6 font-light leading-8 text-neutral-500">Large imagery, thin type, and quiet actions keep the store calm and direct.</p>
        </div>
        <div className="space-y-24">
          {visibleProducts.map((product, index) => (
            <article key={product._id || product.id || index} className="grid gap-10 border-t border-neutral-200 pt-10 md:grid-cols-[1.2fr_.8fr] md:items-start">
              <img src={getImageUrl(getProductImages(product.images)[0])} alt={product.name} className="h-[560px] w-full object-cover" />
              <div className="md:pt-10">
                <p className="text-xs uppercase tracking-[0.28em]" style={{ color: accent }}>{product.category || 'Item'} / {String(index + 1).padStart(2, '0')}</p>
                <h3 className="mt-8 text-4xl font-extralight leading-tight">{product.name}</h3>
                <p className="mt-8 max-w-md font-light leading-8 text-neutral-500">{product.shortDescription || product.description || 'Product details are intentionally quiet.'}</p>
                <p className="mt-10 text-2xl font-light">{getPrice(product)}</p>
                <button onClick={() => handleAddToCart(product)} className="mt-10 inline-flex items-center gap-3 border border-black px-6 py-4 text-sm font-light hover:bg-black hover:text-white">
                  Add to cart <ShoppingBag className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-neutral-200 px-5 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 text-sm font-light text-neutral-500 md:grid-cols-3">
          <p className="text-black">{storeName}</p>
          <p>{deliveryInfo || 'Delivery information'}</p>
          <div className="space-y-3">{policies.slice(0, 2).map((policy, index) => <p key={index}>{policy}</p>)}</div>
        </div>
      </footer>
    </div>
  );
};

export default MinimalTemplate;
