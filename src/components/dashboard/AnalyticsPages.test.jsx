import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import SalesAnalytics from './SalesAnalytics';
import TrafficAnalytics from './TrafficAnalytics';
import CustomerAnalytics from './CustomerAnalytics';
import ProductAnalytics from './ProductAnalytics';
import api from '../../services/api';

jest.mock('../../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

jest.mock('react-hot-toast', () => ({
  toast: {
    error: jest.fn(),
  },
}));

jest.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="line-chart" />,
  Bar: () => <div data-testid="bar-chart" />,
  Pie: () => <div data-testid="pie-chart" />,
  Scatter: () => <div data-testid="scatter-chart" />,
  Doughnut: () => <div data-testid="doughnut-chart" />,
}));

const store = { _id: 'store-123', storeName: 'Analytics Store' };

describe('dashboard analytics pages', () => {
  beforeEach(() => {
    api.get.mockReset();
  });

  it('renders non-zero sales metrics returned by the analytics API', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          revenue: 12345,
          revenueINR: 12345,
          orders: 3,
          avgOrderValue: 4115,
          avgOrderValueINR: 4115,
          conversionRate: 2.5,
          revenueTrend: [],
          salesByPeriod: [],
          paymentMethods: [],
          topProducts: [{ name: 'Test Product', sales: 3, revenue: 12345 }],
          salesGrowth: 18,
          targetAchievement: 42,
        },
      },
    });

    render(<SalesAnalytics store={store} />);

    await waitFor(() => {
      expect(screen.getByText('Total Revenue')).toBeInTheDocument();
      expect(screen.getAllByText(/₹12,345/).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/₹4,115/).length).toBeGreaterThan(0);
      expect(screen.getAllByText('2.5%').length).toBeGreaterThan(0);
    });
  });

  it('renders non-zero traffic metrics returned by the analytics API', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          totalVisitors: 80,
          uniqueVisitors: 56,
          pageViews: 240,
          bounceRate: 38,
          avgSessionDuration: 150,
          conversionRate: 1.25,
          trafficSources: [],
          visitorTrend: [],
          topPages: [],
          deviceBreakdown: [],
          geographicData: [],
        },
      },
    });

    render(<TrafficAnalytics store={store} />);

    await waitFor(() => {
      expect(screen.getByText('Total Visitors')).toBeInTheDocument();
      expect(screen.getByText('80')).toBeInTheDocument();
      expect(screen.getByText('56')).toBeInTheDocument();
      expect(screen.getByText('240')).toBeInTheDocument();
      expect(screen.getByText('1.3% conversion')).toBeInTheDocument();
    });
  });

  it('renders non-zero customer metrics returned by the analytics API', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          totalCustomers: 4,
          newCustomers: 2,
          repeatCustomers: 1,
          customerRetention: 25,
          avgLifetimeValue: 999,
          customerAcquisitionCost: 45,
          topCustomers: [
            {
              name: 'Buyer One',
              email: 'buyer@example.com',
              orders: 2,
              totalOrders: 2,
              totalSpent: 1998,
              segment: 'Regular',
            },
          ],
          customerSegments: [],
          customerJourney: [],
          geographicDistribution: [],
          customerSatisfaction: [{ rating: 5, percentage: 100 }],
          churnRate: 12.5,
          customerGrowth: [],
        },
      },
    });

    render(<CustomerAnalytics store={store} />);

    await waitFor(() => {
      expect(screen.getAllByText('Total Customers').length).toBeGreaterThan(0);
      expect(screen.getByText('4')).toBeInTheDocument();
      expect(screen.getByText('+2 new')).toBeInTheDocument();
      expect(screen.getByText('Buyer One')).toBeInTheDocument();
      expect(screen.getByText(/₹1,998/)).toBeInTheDocument();
    });
  });

  it('renders product analytics string growth without NaN', async () => {
    api.get.mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          totalProducts: 1,
          activeProducts: 1,
          topSellingProducts: [{ name: 'Growth Product', sales: 1, revenue: 199, growth: '+0%' }],
          productPerformance: [],
          categoryBreakdown: [],
          inventoryStatus: [],
          productViews: [],
          conversionRates: [],
          pricePerformance: [],
          seasonalTrends: [],
          productReviews: [],
        },
      },
    });

    render(<ProductAnalytics store={store} />);

    await waitFor(() => {
      expect(screen.getByText('Product Analytics')).toBeInTheDocument();
      expect(screen.getByText('Growth Product')).toBeInTheDocument();
      expect(screen.getByText('0%')).toBeInTheDocument();
      expect(screen.queryByText('NaN%')).not.toBeInTheDocument();
    });
  });
});
