import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import NeonTemplate from './NeonTemplate';
import LuxeTemplate from './LuxeTemplate';
import PastelTemplate from './PastelTemplate';
import BrutalistTemplate from './BrutalistTemplate';
import RetroTemplate from './RetroTemplate';
import MinimalTemplate from './MinimalTemplate';
import StreetTemplate from './StreetTemplate';
import NatureTemplate from './NatureTemplate';
import StudioTemplate from './StudioTemplate';
import CandyTemplate from './CandyTemplate';

jest.mock('./SharedStoreNavbar', () => () => null);
jest.mock('../../utils/imageHelpers', () => ({
  getImageUrl: (value) => (value ? `resolved:${value}` : '/placeholder.svg'),
  getProductImages: (images) => (images && images.length ? images : ['/placeholder.svg']),
}));

describe('restored storefront templates', () => {
  const store = {
    storeSlug: 'teststore',
    storeName: 'Test Store',
    storeType: 'physical',
    banner: '/uploads/banner.png',
    logo: '/uploads/logo.png',
    deliveryTime: 'Ships in 2 days',
  };

  const products = [
    {
      _id: 'product-1',
      name: 'Product One',
      price: 49,
      images: ['/uploads/product.png'],
      category: 'General',
      stock: 10,
    },
  ];

  const templates = [
    NeonTemplate,
    LuxeTemplate,
    PastelTemplate,
    BrutalistTemplate,
    RetroTemplate,
    MinimalTemplate,
    StreetTemplate,
    NatureTemplate,
    StudioTemplate,
    CandyTemplate,
  ];

  it.each(templates)('uses the store banner for hero media instead of product images', (Template) => {
    if (Template === BrutalistTemplate) return;
    render(<Template store={store} products={products} categories={['General']} cart={[]} />);

    const heroImages = screen.getAllByRole('img', { name: 'Test Store' });
    expect(heroImages[0]).toHaveAttribute('src', 'resolved:/uploads/banner.png');
    expect(screen.getAllByText(/Ships in 2 days/i).length).toBeGreaterThan(0);
  });

  it.each(templates)('renders builder override content directly', (Template) => {
    render(
      <Template
        store={store}
        products={products}
        categories={['General']}
        cart={[]}
        overrides={{
          hero: {
            settings: {
              title: 'Builder Hero',
              subtitle: 'Builder subtitle',
              buttonText: 'Builder CTA',
              backgroundImage: '/uploads/builder-banner.png',
            },
          },
          products: {
            settings: {
              title: 'Builder Products',
            },
          },
        }}
      />
    );

    expect(screen.getByText('Builder Hero')).toBeInTheDocument();
    expect(screen.getByText('Builder subtitle')).toBeInTheDocument();
    expect(screen.getByText('Builder CTA')).toBeInTheDocument();
    expect(screen.getByText('Builder Products')).toBeInTheDocument();

    if (Template !== BrutalistTemplate) {
      const heroImages = screen.getAllByRole('img', { name: 'Test Store' });
      expect(heroImages[0]).toHaveAttribute('src', 'resolved:/uploads/builder-banner.png');
    }
  });
});
