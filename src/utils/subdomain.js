/**

 * Subdomain Utility for Revonex Frontend

 * Detects subdomain and provides subdomain-aware URL helpers

 */



// System subdomains that should NOT be treated as stores

const SYSTEM_SUBDOMAINS = [

  'www', 'cpanel', 'mail', 'webmail', 'ftp', 'whm',

  'cnames', 'autodiscover', 'webdisk', 'ns1', 'ns2'

];



/**

 * Extract subdomain from current window location

 * @returns {string|null} Subdomain or null if base domain or system subdomain

 */

export function getSubdomain() {

  if (typeof window === 'undefined') {

    return null;

  }



  const hostname = window.location.hostname;



  // Development mode (localhost and store.localhost)

  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.localhost')) {

    // Check if URL pattern is like storename.localhost or storename.revonex.store

    const parts = hostname.split('.');

    if (parts.length >= 2 && parts[0] !== 'www' && parts[0] !== 'localhost') {

      const subdomain = parts[0];

      // Filter out system subdomains

      if (!SYSTEM_SUBDOMAINS.includes(subdomain.toLowerCase())) {

        return subdomain;

      }

    }

    return null;

  }



  // Production: check for revonex.store or render.com subdomain

  if (hostname.endsWith('.revonex.store') || hostname.endsWith('.revonex-backend.onrender.com')) {

    const parts = hostname.split('.');

    // Should have: [subdomain, 'revonex', 'store'] or [subdomain, 'revonex-backend-39oq', 'onrender', 'com']

    if (parts.length >= 3) {

      const subdomain = parts[0];

      // Don't treat 'www' or system subdomains as store subdomains
      if (subdomain !== 'www' && !SYSTEM_SUBDOMAINS.includes(subdomain.toLowerCase())) {

        return subdomain;

      }

    }

  }



  // Base domain or unrecognized pattern

  return null;

}



/**

 * Check if current request is on a subdomain

 * @returns {boolean}

 */

export function isSubdomainRequest() {

  return getSubdomain() !== null;

}



/**

 * Check if current request is on base domain

 * @returns {boolean}

 */

export function isBaseDomain() {

  return !isSubdomainRequest();

}



/**

 * Get API base URL

 * - On subdomain: Use relative URLs (same origin)

 * - On base domain: Use configured API URL or localhost

 */

export function getApiBaseUrl() {

  if (typeof window === 'undefined') {

    return process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com/';

  }



  // If on subdomain, use relative URLs (same origin)

  if (isSubdomainRequest()) {

    return ''; // Relative URL - browser will use current origin

  }



  // Base domain: use configured API URL or default

  return process.env.REACT_APP_API_URL || 'https://revonex-backend.onrender.com/';

}



/**

 * Get store API endpoint

 * - On subdomain: /api/store (subdomain middleware handles it)

 * - On base domain: /api/stores/:slug

 */

export function getStoreApiEndpoint(slug) {

  // ALWAYS use the slug-based endpoint because backend requires it

  return `/api/stores/${slug}`;

}



/**

 * Get products API endpoint

 * - On subdomain: /api/products (subdomain middleware handles it)

 * - On base domain: /api/stores/:slug/products

 */

export function getProductsApiEndpoint(slug) {

  // Use the dedicated store products endpoint which is correctly implemented in backend

  // This matches the "FIXED VERSION" route in server/routes/stores.js

  return `/api/stores/${slug}/products`;

}



/**

 * Get store URL for redirecting/navigation

 * SUBDOMAIN-ONLY VERSION - No path-based URLs

 * @param {string} storeSlug - Store slug

 * @returns {string} Full URL to store subdomain

 */

export function getStoreUrl(storeSlug) {

  if (!storeSlug) {

    return '/';

  }



  const protocol = window.location.protocol;

  const host = window.location.host;



  // 1. Localhost detection

  if (host.includes('localhost') || host.includes('127.0.0.1')) {

    const port = window.location.port ? `:${window.location.port}` : '';

    return `${protocol}//${storeSlug}.localhost${port}`;

  }



  // 2. Production Revonex detection

  // We want to extract the base domain (revonex.store or similar)

  // If we're on www.revonex.store, base is revonex.store

  // If we're on revonex.store, base is revonex.store

  // If we're on myshop.revonex.store, base is revonex.store



  let baseHost = 'revonex.store'; // Default fallback



  if (host.includes('revonex.store')) {

    const parts = host.split('.');

    if (parts.length >= 2) {

      // Get last two parts (e.g., revonex.store)

      baseHost = parts.slice(-2).join('.');

    }

  } else if (host.includes('onrender.com')) {

    // Handle render.com subdomains if needed

    const parts = host.split('.');

    if (parts.length >= 3) {

      baseHost = parts.slice(-3).join('.');

    }

  } else {

    // Generic fallback: use the current host but try to strip current subdomain if any

    const parts = host.split('.');

    if (parts.length > 2) {

      baseHost = parts.slice(-2).join('.');

    } else {

      baseHost = host;

    }

  }



  return `${protocol}//${storeSlug}.${baseHost}`;

}



/**

 * Get current store slug from subdomain ONLY

 * NO MORE URL PATH FALLBACK

 * @returns {string|null}

 */

export function getCurrentStoreSlug() {

  // Use subdomain detection only - no path-based fallback

  return getSubdomain();

}
