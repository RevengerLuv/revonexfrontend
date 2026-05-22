import React, { useMemo, useState } from 'react';
import { Menu, X, User, LogOut, Store, ShoppingCart } from 'lucide-react';
import AuthModal from '../AuthModal';
import CartNavbarItem from '../store/CartNavbarItem';
import OrdersNavbarItem from '../store/OrdersNavbarItem';
import { getImageUrl } from '../../utils/imageHelpers';
import { isSubdomainRequest } from '../../utils/subdomain';

const baseLink = 'px-3 py-2 text-sm font-semibold transition-colors hover:text-blue-600';
const menuItem = 'flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50';

export default function SharedStoreNavbar({
  store = {},
  categories = [],
  cart = [],
  user,
  handleLogout,
  variant = 'light',
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const storeSlug = store?.storeSlug || store?.slug || 'store';
  const storeType = store?.storeType || 'physical';
  const isDigital = storeType === 'digital';
  const storeName = store?.storeName || store?.name || 'Store';
  const categoryNames = useMemo(
    () => categories.map((cat) => (typeof cat === 'string' ? cat : cat?.name)).filter(Boolean).slice(0, 5),
    [categories]
  );

  const isDark = variant === 'dark';
  const shellClass = isDark
    ? 'border-white/10 bg-black/80 text-white'
    : 'border-gray-200 bg-white/90 text-gray-950';
  const linkClass = isDark ? `${baseLink} text-white/75 hover:text-white` : `${baseLink} text-gray-600`;
  const isSubdomain = typeof window !== 'undefined' && isSubdomainRequest();
  const storeHomeUrl = isSubdomain ? '/' : `/${storeSlug}`;
  const cartUrl = isSubdomain ? '/cart' : `/${storeSlug}/cart`;

  const closeMobile = () => setMobileOpen(false);
  const onLogout = () => {
    closeMobile();
    if (handleLogout) handleLogout();
  };
  const onLoginSuccess = () => {
    if (typeof window !== 'undefined') window.location.reload();
  };

  return (
    <>
      <nav className={`sticky top-0 z-50 border-b backdrop-blur-xl ${shellClass}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <a href={storeHomeUrl} className="flex min-w-0 items-center gap-3">
            {store?.logo ? (
              <img src={getImageUrl(store.logo)} alt={storeName} className="h-10 w-10 rounded-md object-cover" />
            ) : (
              <span className={`flex h-10 w-10 items-center justify-center rounded-md ${isDark ? 'bg-white/10' : 'bg-gray-100'}`}>
                <Store className="h-5 w-5" />
              </span>
            )}
            <span className="truncate text-base font-black">{storeName}</span>
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            <a href="#top" className={linkClass}>Home</a>
            <a href="#products" className={linkClass}>Products</a>
            {categoryNames.map((cat) => (
              <a key={cat} href="#products" className={linkClass}>{cat}</a>
            ))}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {!isDigital && (
              <a href={cartUrl} className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${isDark ? 'bg-white/10 text-white hover:bg-white/15' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}>
                <ShoppingCart className="h-4 w-4" />
                Cart
                {cart.length > 0 && <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">{cart.length}</span>}
              </a>
            )}

            {user ? (
              <div className="group relative">
                <button className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${isDark ? 'bg-white/10 hover:bg-white/15' : 'bg-gray-100 hover:bg-gray-200'}`}>
                  <User className="h-4 w-4" />
                  <span className="max-w-[120px] truncate">{user.name || 'Account'}</span>
                </button>
                <div className="invisible absolute right-0 top-full w-64 pt-2 opacity-0 transition-all group-hover:visible group-hover:opacity-100">
                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-950 shadow-2xl">
                    <div className="border-b border-gray-100 px-4 py-3">
                      <p className="truncate font-bold">{user.name || 'Customer'}</p>
                      <p className="truncate text-xs text-gray-500">{user.email || 'Signed in'}</p>
                    </div>
                    {!isDigital && <CartNavbarItem storeSlug={storeSlug} storeType={storeType} variant="modern" />}
                    <OrdersNavbarItem user={user} storeSlug={storeSlug} storeType={storeType} variant="modern" />
                    <button onClick={onLogout} className={`${menuItem} text-red-600`}>
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button onClick={() => setAuthOpen(true)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700">
                Sign in
              </button>
            )}
          </div>

          <button onClick={() => setMobileOpen((open) => !open)} className={`rounded-lg p-2 md:hidden ${isDark ? 'bg-white/10' : 'bg-gray-100'}`} aria-label="Toggle menu">
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className={`border-t px-4 py-3 md:hidden ${isDark ? 'border-white/10 bg-black' : 'border-gray-200 bg-white'}`}>
            <div className="grid gap-1">
              <a href="#top" onClick={closeMobile} className={linkClass}>Home</a>
              <a href="#products" onClick={closeMobile} className={linkClass}>Products</a>
              {!isDigital && <CartNavbarItem storeSlug={storeSlug} storeType={storeType} variant="modern" onClick={closeMobile} />}
              <OrdersNavbarItem user={user} storeSlug={storeSlug} storeType={storeType} variant="modern" onClick={closeMobile} />
              {!user && <button onClick={() => { closeMobile(); setAuthOpen(true); }} className="mt-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-black text-white">Sign in</button>}
            </div>
          </div>
        )}
      </nav>

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={onLoginSuccess}
        theme={isDark ? 'dark' : 'elegant'}
        storeName={storeName}
        storeSlug={storeSlug}
      />
    </>
  );
}
