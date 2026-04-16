// ==================== PLUGIN REGISTRY ====================
// Central definitions for all dashboard plugins.
// Each plugin defines its metadata, sidebar entries, capabilities, and preview data.
//
// `capabilities` must match the backend registry (server/config/pluginRegistry.js).
// The backend uses these for conflict detection; the frontend uses them for UI grouping.

import {
  CreditCard, Users, Coffee, User, Briefcase, ExternalLink, Wallet, TrendingUp
} from 'lucide-react';

const pluginRegistry = [
  {
    id: 'vip-cards',
    name: 'VIP Cards',
    description: 'Create and manage exclusive VIP membership cards for your loyal customers with tiered benefits and rewards.',
    icon: CreditCard,
    color: 'from-amber-500 to-orange-600',
    category: 'payments',
    capabilities: ['payment', 'wallet', 'loyalty'],
    previewDescription: 'VIP Cards lets you design beautiful membership cards, set tier levels (Silver, Gold, Platinum), assign perks, and track active memberships — all from your dashboard.',
    features: [
      'Create tiered VIP membership cards',
      'Assign exclusive perks & discounts per tier',
      'Track active VIP members',
      'Auto-expire & renewal management',
      'Beautiful card design templates'
    ],
    sidebar: [
      {
        id: 'vip-cards',
        label: 'VIP Cards',
        icon: CreditCard,
        path: '/dashboard/vip-cards'
      }
    ]
  },
  {
    id: 'staff-management',
    name: 'Staff Management',
    description: 'Manage your store team — invite staff, assign roles & permissions, and collaborate in a private staff room.',
    icon: Users,
    color: 'from-blue-500 to-cyan-600',
    category: 'operations',
    capabilities: ['team', 'permissions'],
    previewDescription: 'Staff Management gives you full control over your store team. Invite members, assign granular permissions, view staff profiles, and communicate in a private Staff Room.',
    features: [
      'Invite & manage staff members',
      'Granular role-based permissions',
      'Private Staff Room for team collaboration',
      'Staff activity monitoring',
      'Staff profile management'
    ],
    sidebar: [
      {
        id: 'staff',
        label: 'Staff Management',
        icon: Users,
        path: '/dashboard/staff'
      },
      {
        id: 'staff-room',
        label: 'Staff Room',
        icon: Coffee,
        path: '/dashboard/staff-room',
        requiresStaffOrOwner: true
      },
      {
        id: 'apply-staff',
        label: 'Staff Profile',
        icon: User,
        path: '/dashboard/apply'
      }
    ]
  },
  {
    id: 'hire-staff',
    name: 'Hire Staff',
    description: 'Post job openings, browse candidates, and hire staff for your store from the Revonex marketplace.',
    icon: Briefcase,
    color: 'from-emerald-500 to-green-600',
    category: 'operations',
    capabilities: ['team', 'marketplace'],
    previewDescription: 'Hire Staff connects you with the Revonex talent marketplace. Post job offers, review applications, and onboard new team members seamlessly.',
    features: [
      'Browse the Revonex talent marketplace',
      'Post job offers for your store',
      'Review & manage incoming applications',
      'One-click staff onboarding',
      'Track hiring pipeline'
    ],
    sidebar: [
      {
        id: 'hire-staff',
        label: 'Hire Staff',
        icon: Briefcase,
        path: '/dashboard/hire'
      },
      {
        id: 'my-requests',
        label: 'Job Offers',
        icon: User,
        path: '/dashboard/requests'
      }
    ]
  },
  {
    id: 'ads-manager',
    name: 'Ads Manager',
    description: 'Create, manage, and track advertising campaigns to promote your store and products across the platform.',
    icon: ExternalLink,
    color: 'from-purple-500 to-pink-600',
    category: 'marketing',
    capabilities: ['marketing', 'analytics'],
    previewDescription: 'Ads Manager lets you create targeted ad campaigns, set budgets, track performance metrics, and maximize your store visibility on the Revonex platform.',
    features: [
      'Create targeted ad campaigns',
      'Set budgets & scheduling',
      'Real-time performance tracking',
      'Audience targeting options',
      'Campaign analytics dashboard'
    ],
    sidebar: [
      {
        id: 'ads-manager',
        label: 'Ads Manager',
        icon: ExternalLink,
        path: '/dashboard/ads'
      }
    ]
  },
  {
    id: 'account-funds',
    name: 'Account Funds',
    description: 'Add funds to your global account wallet, manage your balance, and view transaction history.',
    icon: Wallet,
    color: 'from-violet-500 to-indigo-600',
    category: 'finance',
    capabilities: ['wallet', 'payments'],
    previewDescription: 'Account Funds provides a centralized wallet for your Revonex account. Add funds via multiple payment methods, track transactions, and manage your balance with ease.',
    features: [
      'Add funds via multiple payment methods',
      'View global wallet balance',
      'Transaction history & receipts',
      'Auto-reload settings',
      'Balance alerts & notifications'
    ],
    sidebar: [
      {
        id: 'store-funds',
        label: 'Account Funds',
        icon: Wallet,
        path: '/dashboard/funds'
      }
    ]
  },
  {
    id: 'revenue-manager',
    name: 'Revenue Manager',
    description: `Track and manage your store's income and expenses. Calculate net profit automatically.`,
    icon: TrendingUp,
    color: 'from-green-500 to-emerald-600',
    category: 'finance',
    capabilities: ['analytics', 'reporting'],
    previewDescription: 'Revenue Manager allows you to log custom revenues and expenses directly tied to your store. Visualize your daily profit and loss with interactive charts.',
    features: [
      'Log revenues and expenses',
      'Interactive Profit/Loss charts',
      'Automatic calculation of Net Profit',
      'Transaction history logging',
      'Personalized to your store'
    ],
    sidebar: [
      {
        id: 'revenue-manager',
        label: 'Revenue Manager',
        icon: TrendingUp,
        path: '/dashboard/revenue'
      }
    ]
  }
];

export default pluginRegistry;
