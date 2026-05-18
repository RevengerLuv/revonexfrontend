import { ShoppingCart } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { isSubdomainRequest } from '../../utils/subdomain';

/**
 * Shared navbar item for "Cart" link with live item count badge.
 * Only renders for physical stores.
 * @param {string} storeSlug - The store's unique slug.
 * @param {string} storeType - 'physical' or 'digital'.
 * @param {string} variant - Styling variant ('modern', 'elegant', 'bold', 'dark', 'portfolio', 'storefront').
 * @param {function} onClick - Optional click handler (e.g. to close mobile menu).
 */
export default function CartNavbarItem({ storeSlug, storeType = 'physical', variant = 'modern', onClick }) {
  // Only show for physical stores
  if (storeType === 'digital') return null;

  const cartContext = useCart();
  const itemCount = cartContext?.cartItemCount || 0;

  // Build cart URL - subdomain or path-based
  const isSubdomain = !storeSlug || (typeof window !== 'undefined' && isSubdomainRequest());
  const cartUrl = isSubdomain ? '/cart' : `/${storeSlug}/cart`;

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

  const getBadgeStyles = () => {
    switch (variant) {
      case 'dark':
        return "absolute -top-1 -right-1 w-4 h-4 bg-purple-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center";
      case 'bold':
        return "absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 text-black text-[10px] font-black rounded-full flex items-center justify-center";
      case 'storefront':
        return "absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center";
      default:
        return "absolute -top-1 -right-1 w-4 h-4 bg-blue-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center";
    }
  };

  return (
    <a
      href={cartUrl}
      className={getStyles()}
      onClick={onClick}
    >
      <span className="relative">
        <ShoppingCart className="w-4 h-4" />
        {itemCount > 0 && (
          <span className={getBadgeStyles()}>
            {itemCount > 9 ? '9+' : itemCount}
          </span>
        )}
      </span>
      <span>Cart{itemCount > 0 ? ` (${itemCount})` : ''}</span>
    </a>
  );
}
