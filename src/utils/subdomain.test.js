import { getSubdomain, isSubdomainRequest } from './subdomain';
import { buildOrdersUrl } from './orderWindowUtils';

const originalLocation = window.location;

function setWindowLocation(url) {
  delete window.location;
  window.location = new URL(url);
}

afterEach(() => {
  delete window.location;
  window.location = originalLocation;
});

describe('subdomain utilities', () => {
  it('detects local store subdomains', () => {
    setWindowLocation('http://retro-smoke-store.localhost:3000/');

    expect(getSubdomain()).toBe('retro-smoke-store');
    expect(isSubdomainRequest()).toBe(true);
  });

  it('keeps local subdomain orders/download links relative to that store host', () => {
    setWindowLocation('http://retro-smoke-store.localhost:3000/');

    expect(buildOrdersUrl('retro-smoke-store', 'physical')).toBe('http://retro-smoke-store.localhost:3000/orders');
    expect(buildOrdersUrl('retro-smoke-store', 'digital')).toBe('http://retro-smoke-store.localhost:3000/downloads');
  });

  it('keeps localhost base-domain links path scoped by slug', () => {
    setWindowLocation('http://localhost:3000/retro-smoke-store');

    expect(getSubdomain()).toBe(null);
    expect(buildOrdersUrl('retro-smoke-store', 'physical')).toBe('http://localhost:3000/retro-smoke-store/orders');
  });

  it('does not treat localhost downloads as a store slug', () => {
    setWindowLocation('http://localhost:3000/downloads');

    expect(buildOrdersUrl(null, 'digital')).toBe('http://localhost:3000/downloads');
  });
});
