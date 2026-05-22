/**
 * Revonex – Order Window Utilities
 * Shared helpers for time-window checks (cancellation, return) and order URL building.
 * Used by: StoreCart, MyOrders, storefront templates
 */

/**
 * Check if a time-based window is still open.
 * @param {string|Date} referenceTimestamp - Start of the window (e.g. order createdAt or deliveredAt)
 * @param {number} windowHours - Duration of the window in hours
 * @returns {{ isOpen: boolean, hoursRemaining: number, elapsedHours: number }}
 */
export function checkTimeWindow(referenceTimestamp, windowHours) {
  if (!referenceTimestamp || windowHours == null) {
    return { isOpen: false, hoursRemaining: 0, elapsedHours: Infinity };
  }
  const ref = new Date(referenceTimestamp);
  const now = new Date();
  const elapsedHours = (now - ref) / (1000 * 60 * 60);
  const hoursRemaining = Math.max(0, windowHours - elapsedHours);
  return {
    isOpen: elapsedHours <= windowHours,
    hoursRemaining: Math.round(hoursRemaining * 10) / 10,
    elapsedHours: Math.round(elapsedHours * 10) / 10,
  };
}

/**
 * Build the correct orders/downloads URL for post-payment redirect and navbar links.
 * Handles: localhost (path-based), revonex.store subdomain, and custom domains.
 *
 * @param {string|null} storeSlug - The store's slug
 * @param {string} storeType - 'physical' or 'digital'
 * @returns {string} Full absolute URL to the target page
 */
export function buildOrdersUrl(storeSlug, storeType = 'physical') {
  if (typeof window === 'undefined') return storeType === 'digital' ? '/downloads' : '/orders';

  const { protocol, host, hostname } = window.location;
  const targetPath = storeType === 'digital' ? 'downloads' : 'orders';

  // 1. Local development base host uses path-based routing /:storeSlug/:targetPath.
  // Local store subdomains already carry the store context, so use /:targetPath.
  if (hostname.endsWith('.localhost')) {
    return `${protocol}//${host}/${targetPath}`;
  }

  const isLocal =
    hostname === 'localhost' ||
    hostname === '127.0.0.1';

  if (isLocal) {
    const slug = storeSlug || extractSlugFromPath();
    if (slug) return `${protocol}//${host}/${slug}/${targetPath}`;
    return `${protocol}//${host}/${targetPath}`;
  }

  // 2. Subdomain on revonex.store — host already has store context, use /:targetPath
  // 3. Custom domain — same: host is the custom domain, use /:targetPath
  return `${protocol}//${host}/${targetPath}`;
}

/**
 * Fallback: try to read slug from current path (e.g. /storename/cart → "storename")
 * @returns {string|null}
 */
function extractSlugFromPath() {
  const parts = window.location.pathname.split('/').filter(Boolean);
  const systemPaths = [
    'login', 'register', 'dashboard', 'profile', 'plans',
    'cart', 'orders', 'downloads', 'admin', 'owner', 'contact',
  ];
  if (parts.length > 0 && !systemPaths.includes(parts[0])) {
    return parts[0];
  }
  return null;
}
