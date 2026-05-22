import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import Downloads from './Downloads';
import apiService from '../services/api';

const mockUser = { name: 'Buyer', email: 'buyer@example.com' };

jest.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: mockUser })
}));

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    defaults: { baseURL: 'https://revonex-backend.onrender.com' }
  }
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: { error: jest.fn(), success: jest.fn() },
  error: jest.fn(),
  success: jest.fn()
}));

jest.mock('framer-motion', () => {
  const React = require('react');
  const passthrough = (tag) => ({ children, layout, initial, animate, exit, transition, whileHover, whileTap, ...props }) =>
    React.createElement(tag, props, children);

  return {
    motion: new Proxy({}, { get: (_, tag) => passthrough(tag) }),
    AnimatePresence: ({ children }) => <>{children}</>
  };
});

describe('Downloads page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.open = jest.fn();
    window.scrollTo = jest.fn();
  });

  it('renders credentials as text and resolves GridFS-style file URLs', async () => {
    apiService.get.mockResolvedValue({
      data: {
        success: true,
        data: [{
          _id: 'product-1',
          name: 'Unsafe Product',
          orderId: 'ORD-DOWNLOADS',
          purchaseDate: '2026-05-22T00:00:00.000Z',
          price: 499,
          credentials: {
            code: '<img src=x onerror=alert(1)>'
          },
          fileUrl: '/api/media/file/abc123'
        }]
      }
    });

    const { container } = render(
      <MemoryRouter>
        <Downloads />
      </MemoryRouter>
    );

    expect(await screen.findByText('Unsafe Product')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: /Download Asset/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Reveal Credentials/i }));

    expect(await screen.findByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
    expect(container.querySelector('img[src="x"]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Download Asset/i }));
    await waitFor(() => {
      expect(window.open).toHaveBeenCalledWith(
        expect.stringMatching(/\/api\/media\/file\/abc123$/),
        '_blank'
      );
    });
  });
});
