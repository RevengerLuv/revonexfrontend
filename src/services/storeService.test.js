import api from './api';
import { getStoreBySlug, getStoreProducts } from './storeService';

jest.mock('./api', () => ({
  get: jest.fn(),
}));

describe('storeService storefront reads', () => {
  beforeEach(() => {
    api.get.mockReset();
    localStorage.clear();
  });

  it('uses public store endpoints even when a platform token exists', async () => {
    localStorage.setItem('token', 'owner-or-platform-token');
    api.get.mockResolvedValueOnce({ data: { success: true, data: { store: { storeSlug: 'demo' } } } });

    await getStoreBySlug('demo');

    expect(api.get).toHaveBeenCalledWith('/api/public/stores/demo');
  });

  it('uses public product endpoints even when a platform token exists', async () => {
    localStorage.setItem('token', 'owner-or-platform-token');
    api.get.mockResolvedValueOnce({ data: { success: true, data: { products: [] } } });

    await getStoreProducts('demo');

    expect(api.get).toHaveBeenCalledWith('/api/public/stores/demo/products');
  });
});
