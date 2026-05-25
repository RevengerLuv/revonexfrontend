import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle, Clipboard, Image, SearchCheck, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { getProductsByStore } from '../../../services/productService';

const copyText = async (text) => {
  await navigator.clipboard.writeText(text);
  toast.success('Copied');
};

const SeoBoosterPlugin = ({ store }) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let mounted = true;
    if (!store?._id) return undefined;
    getProductsByStore(store._id)
      .then((data) => mounted && setProducts(Array.isArray(data) ? data : []))
      .catch(() => toast.error('Could not load SEO audit data'));
    return () => {
      mounted = false;
    };
  }, [store?._id]);

  const audit = useMemo(() => {
    const storeName = store?.name || store?.storeName || 'Your store';
    const description = store?.description || store?.tagline || '';
    const slug = store?.slug || store?.subdomain || '';
    const productsWithImages = products.filter((product) => Array.isArray(product.images) && product.images.length > 0);
    const productsWithDescriptions = products.filter((product) => (product.description || '').replace(/<[^>]*>/g, '').trim().length >= 40);

    const checks = [
      { label: 'Store name is set', pass: Boolean(storeName && storeName !== 'Your store') },
      { label: 'Store URL slug exists', pass: Boolean(slug) },
      { label: 'Store description has 80+ characters', pass: description.length >= 80 },
      { label: 'At least one product exists', pass: products.length > 0 },
      { label: '80% products have images', pass: products.length === 0 ? false : productsWithImages.length / products.length >= 0.8 },
      { label: '80% products have useful descriptions', pass: products.length === 0 ? false : productsWithDescriptions.length / products.length >= 0.8 }
    ];

    const score = Math.round((checks.filter((check) => check.pass).length / checks.length) * 100);
    const title = `${storeName} | Buy ${products[0]?.category || 'products'} online`;
    const meta = description || `Shop ${storeName} online for quality products, smooth checkout, and fast order updates.`;
    const keywords = Array.from(new Set(products.map((product) => product.category || product.name).filter(Boolean))).slice(0, 10).join(', ');

    return { checks, score, title, meta, keywords, productsWithImages, productsWithDescriptions };
  }, [store, products]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-cyan-400">SEO Booster</p>
            <h1 className="mt-2 text-3xl font-black text-white">Make your store easier to find</h1>
            <p className="mt-2 max-w-2xl text-sm text-gray-400">
              Instant audit, meta copy, keywords, and product content checks for {store?.name || 'your store'}.
            </p>
          </div>
          <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-6 py-4 text-center">
            <p className="text-xs font-bold uppercase text-cyan-300">SEO Score</p>
            <p className="text-4xl font-black text-white">{audit.score}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-5">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-white">
            <SearchCheck className="h-5 w-5 text-cyan-300" />
            Store Audit
          </h2>
          <div className="space-y-3">
            {audit.checks.map((check) => (
              <div key={check.label} className="flex items-center gap-3 rounded-xl border border-gray-800 bg-gray-900/70 p-3">
                {check.pass ? <CheckCircle className="h-5 w-5 text-emerald-400" /> : <XCircle className="h-5 w-5 text-red-400" />}
                <span className="text-sm font-semibold text-gray-200">{check.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-5">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-white">
            <Image className="h-5 w-5 text-purple-300" />
            Product Content Health
          </h2>
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex justify-between text-sm text-gray-300">
                <span>Products with images</span>
                <span>{audit.productsWithImages.length}/{products.length}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-gray-800">
                <div className="h-full bg-purple-500" style={{ width: `${products.length ? (audit.productsWithImages.length / products.length) * 100 : 0}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm text-gray-300">
                <span>Useful descriptions</span>
                <span>{audit.productsWithDescriptions.length}/{products.length}</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-gray-800">
                <div className="h-full bg-emerald-500" style={{ width: `${products.length ? (audit.productsWithDescriptions.length / products.length) * 100 : 0}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-5">
        <h2 className="mb-4 text-xl font-black text-white">Copy-ready SEO Text</h2>
        {[
          ['Meta title', audit.title],
          ['Meta description', audit.meta],
          ['Keywords', audit.keywords || 'online store, ecommerce, shopping']
        ].map(([label, value]) => (
          <div key={label} className="mb-3 rounded-xl border border-gray-800 bg-gray-900/70 p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-gray-300">{label}</p>
              <button
                onClick={() => copyText(value)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-700 px-3 py-2 text-xs font-bold text-gray-200 hover:bg-gray-800"
              >
                <Clipboard className="h-3.5 w-3.5" />
                Copy
              </button>
            </div>
            <p className="text-sm leading-6 text-gray-400">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SeoBoosterPlugin;
