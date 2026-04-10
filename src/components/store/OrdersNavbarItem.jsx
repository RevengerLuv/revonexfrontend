import { Package, Download } from 'lucide-react';
import { buildOrdersUrl } from '../../utils/orderWindowUtils';

/**
 * Shared navbar item for "Your Orders" / "Your Downloads".
 * Automatically handles login check and environment-aware URL building.
 * @param {object} user - The current user object.
 * @param {string} storeSlug - The store's unique slug.
 * @param {string} storeType - 'physical' or 'digital'.
 * @param {string} variant - Styling variant ('modern', 'elegant', 'bold', 'dark', 'portfolio', 'storefront').
 * @param {function} onClick - Optional click handler (e.g. to close mobile menu).
 */
export default function OrdersNavbarItem({ user, storeSlug, storeType = 'physical', variant = 'modern', onClick }) {
  if (!user) return null;

  const isDigital = storeType === 'digital';
  const ordersUrl = buildOrdersUrl(storeSlug, storeType);
  const label = isDigital ? 'Your Downloads' : 'Your Orders';
  const Icon = isDigital ? Download : Package;

  const getStyles = () => {
    switch (variant) {
      case 'elegant':
        return "flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors w-full text-left";
      case 'bold':
        return "flex items-center gap-3 p-3 bg-white border-2 border-black hover:bg-yellow-400 transition-all font-black uppercase text-xs w-full text-left";
      case 'dark':
        return "flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-all text-white/70 hover:text-white font-bold text-sm w-full text-left";
      case 'portfolio':
        return "flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-all text-gray-600 hover:text-gray-900 font-bold uppercase text-[10px] tracking-widest w-full text-left";
      case 'storefront':
        return "w-full p-3 text-left hover:bg-red-50 flex items-center gap-2 font-medium transition-colors";
      default: // Modern
        return "flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all text-gray-700 font-bold text-sm w-full text-left";
    }
  };

  return (
    <a 
      href={ordersUrl}
      className={getStyles()}
      onClick={onClick}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </a>
  );
}
