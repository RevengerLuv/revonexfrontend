import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import NeonTemplate from './NeonTemplate';
import LuxeTemplate from './LuxeTemplate';
import PastelTemplate from './PastelTemplate';
import RetroTemplate from './RetroTemplate';
import MinimalTemplate from './MinimalTemplate';
import StreetTemplate from './StreetTemplate';
import NatureTemplate from './NatureTemplate';
import StudioTemplate from './StudioTemplate';
import CandyTemplate from './CandyTemplate';

jest.mock('./SharedStoreNavbar', () => () => null);
jest.mock('../../utils/imageHelpers', () => ({
  getImageUrl: (value) => (value ? `resolved:${value}` : '/placeholder.png'),
  getProductImages: (images) => (images && images.length ? images : ['/placeholder.png']),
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
    RetroTemplate,
    MinimalTemplate,
    StreetTemplate,
    NatureTemplate,
    StudioTemplate,
    CandyTemplate,
  ];

  it.each(templates)('uses the store banner for hero media instead of product images', (Template) => {
    render(<Template store={store} products={products} categories={['General']} cart={[]} />);

    const heroImages = screen.getAllByRole('img', { name: 'Test Store' });
    expect(heroImages[0]).toHaveAttribute('src', 'resolved:/uploads/banner.png');
    expect(screen.getAllByText(/Ships in 2 days/i).length).toBeGreaterThan(0);
  });
});
