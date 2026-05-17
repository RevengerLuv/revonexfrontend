import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import SharedStoreNavbar from './SharedStoreNavbar';

jest.mock('../AuthModal', () => () => null);

describe('SharedStoreNavbar', () => {
  const physicalStore = {
    storeSlug: 'physical-shop',
    storeName: 'Physical Shop',
    storeType: 'physical',
  };

  const digitalStore = {
    storeSlug: 'digital-shop',
    storeName: 'Digital Shop',
    storeType: 'digital',
  };

  it('shows cart navigation for physical stores, including the signed-in account menu', () => {
    render(
      <SharedStoreNavbar
        store={physicalStore}
        categories={['Gear']}
        cart={[{ productId: 'p1' }]}
        user={{ name: 'Buyer', email: 'buyer@example.com' }}
      />
    );

    const cartLinks = screen.getAllByRole('link', { name: /cart/i });
    expect(cartLinks).toHaveLength(2);
    cartLinks.forEach((link) => {
      expect(link).toHaveAttribute('href', '/physical-shop/cart');
    });
    expect(screen.getByText('Your Orders')).toBeInTheDocument();
  });

  it('hides cart navigation for digital stores but keeps downloads available', () => {
    render(
      <SharedStoreNavbar
        store={digitalStore}
        categories={['Files']}
        user={{ name: 'Buyer', email: 'buyer@example.com' }}
      />
    );

    expect(screen.queryByRole('link', { name: /cart/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/^Cart/)).not.toBeInTheDocument();
    expect(screen.getByText('Your Downloads')).toBeInTheDocument();
  });
});
