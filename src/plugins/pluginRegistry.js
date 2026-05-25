// ==================== PLUGIN REGISTRY ====================
// Central definitions for all dashboard plugins.
// Each plugin defines its metadata, sidebar entries, capabilities, and preview data.
//
// `capabilities` must match the backend registry (server/config/pluginRegistry.js).
// The backend uses these for conflict detection; the frontend uses them for UI grouping.

import {
  CreditCard, Users, Coffee, User, Briefcase, ExternalLink, Wallet, TrendingUp, Tag, Code2, Sparkles,
  ShoppingBag, Package, Gamepad2, Send, Radar, SearchCheck, Megaphone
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
  },
  {
    id: 'advanced-pricing',
    name: 'Advanced Pricing',
    description: 'Create automated pricing rules — percentage, fixed, bulk, scheduled, and flash sale discounts applied automatically.',
    icon: Tag,
    color: 'from-rose-500 to-red-600',
    category: 'marketing',
    capabilities: ['pricing', 'marketing'],
    previewDescription: 'Advanced Pricing lets you automate product discounts with powerful rules. Set percentage, fixed-amount, bulk-quantity, scheduled, or flash-sale discounts that apply automatically at checkout.',
    features: [
      'Percentage & fixed-amount discounts',
      'Bulk quantity pricing tiers',
      'Scheduled sale campaigns',
      'Flash sale with auto-expiry',
      'Priority-based rule stacking',
      'Target by category, tag, or specific products'
    ],
    sidebar: [
      {
        id: 'advanced-pricing',
        label: 'Pricing Rules',
        icon: Tag,
        path: '/dashboard/advanced-pricing'
      }
    ]
  },
  {
    id: 'code-editor',
    name: 'Code Editor',
    description: 'Edit your store\'s template code directly with a professional code editor. Full JSX support with syntax highlighting and live preview.',
    icon: Code2,
    color: 'from-cyan-500 to-blue-600',
    category: 'development',
    capabilities: ['development', 'customization'],
    previewDescription: 'Code Editor gives you full control over your store\'s template. Write JSX directly with syntax highlighting, auto-complete, and see changes live in the preview panel.',
    features: [
      'Monaco Editor with JSX syntax highlighting',
      'Live preview with instant updates',
      'Code formatting with Prettier',
      'Diff view to compare draft vs published',
      'Section navigator for quick code navigation',
      'Auto-save drafts every 30 seconds',
      'Keyboard shortcuts (Ctrl+S, Ctrl+Shift+P)'
    ],
    sidebar: [
      {
        id: 'code-editor',
        label: 'Code Editor',
        icon: Code2,
        path: '/dashboard/code-editor'
      }
    ]
  },
  {
    id: 'ai-customize',
    name: 'AI Customize',
    description: 'Customize your store with AI. Chat naturally and watch your store update in real time.',
    icon: Sparkles,
    color: 'from-violet-500 to-purple-600',
    category: 'development',
    capabilities: ['development', 'customization', 'ai'],
    previewDescription: 'AI Customize lets you chat with Gemini AI to modify your store\'s design in real time. Change colors, add sections, tweak layouts — just describe what you want.',
    features: [
      'Natural language store customization',
      'Real-time live preview of AI changes',
      'Undo any change with one click',
      'Section-specific targeting',
      'Full version history & restore',
      'Powered by Google Gemini AI'
    ],
    sidebar: [
      {
        id: 'ai-customize',
        label: 'AI Customize',
        icon: Sparkles,
        path: '/dashboard/ai-customize'
      }
    ]
  },
  {
    id: 'dropshipping-offline',
    name: 'Shopping / Dropshipping',
    description: 'Source products from suppliers and sell via dropshipping or purchase wholesale for resale.',
    icon: ShoppingBag,
    color: 'from-teal-500 to-emerald-600',
    category: 'products',
    defaultInstalled: true,
    capabilities: ['products', 'sourcing', 'dropshipping'],
    previewDescription: 'Dropshipping lets you browse supplier catalogs, add products to your store, and earn margins on every sale — without holding inventory. Or purchase wholesale at lower rates and resell.',
    features: [
      'Browse supplier product catalogs',
      'Dropship products with zero inventory',
      'Wholesale purchasing at base prices',
      'Real-time profit calculator',
      'Automated inventory tracking',
      'Razorpay integrated payments'
    ],
    sidebar: [
      {
        id: 'dropshipping-shopping',
        label: 'Shopping',
        icon: ShoppingBag,
        path: '/dashboard/dropshipping/shopping'
      },
      {
        id: 'dropshipping-inventory',
        label: 'Manage Inventory',
        icon: Package,
        path: '/dashboard/dropshipping/inventory'
      }
    ]
  },
  {
    id: 'discord-notifications',
    name: 'Discord Notifications',
    description: 'Connect a Discord webhook and receive real-time notifications for orders, payments, customers, and stock alerts.',
    icon: Gamepad2,
    color: 'from-indigo-500 to-violet-600',
    category: 'operations',
    capabilities: ['notifications', 'automation'],
    previewDescription: 'Discord Notifications sends store events to a Discord channel using your own webhook, with per-event toggles and store-scoped settings.',
    features: [
      'Store-scoped Discord webhook',
      'Order and payment notifications',
      'Optional customer and low-stock alerts',
      'One-click test message',
      'Non-blocking delivery so checkout stays reliable'
    ],
    sidebar: [
      {
        id: 'discord-notifications',
        label: 'Discord',
        icon: Gamepad2,
        path: '/dashboard/discord-notifications'
      }
    ]
  },
  {
    id: 'telegram-notifications',
    name: 'Telegram Notifications',
    description: 'Connect a Telegram bot and receive real-time notifications for orders, payments, customers, and stock alerts.',
    icon: Send,
    color: 'from-sky-500 to-blue-600',
    category: 'operations',
    capabilities: ['notifications', 'automation'],
    previewDescription: 'Telegram Notifications sends store events to a Telegram chat using a free BotFather bot and automatically detects the chat ID after /start.',
    features: [
      'Store-scoped Telegram bot settings',
      'Automatic chat ID detection',
      'Order and payment notifications',
      'Optional customer and low-stock alerts',
      'One-click test message'
    ],
    sidebar: [
      {
        id: 'telegram-notifications',
        label: 'Telegram',
        icon: Send,
        path: '/dashboard/telegram-notifications'
      }
    ]
  },
  {
    id: 'inventory-radar',
    name: 'Inventory Radar',
    description: 'Detect low stock, out-of-stock products, and revenue at risk before customers hit broken inventory.',
    icon: Radar,
    color: 'from-emerald-500 to-cyan-600',
    category: 'operations',
    capabilities: ['inventory', 'analytics', 'reporting'],
    previewDescription: 'Inventory Radar scans your store products, highlights stock risks, calculates revenue at risk, and exports a focused restock report for fast action.',
    features: [
      'Live product inventory scan',
      'Low-stock threshold control',
      'Out-of-stock and revenue-at-risk metrics',
      'Searchable risk table',
      'Export low-stock report'
    ],
    sidebar: [
      {
        id: 'inventory-radar',
        label: 'Inventory Radar',
        icon: Radar,
        path: '/dashboard/inventory-radar'
      }
    ]
  },
  {
    id: 'seo-booster',
    name: 'SEO Booster',
    description: 'Audit store SEO, product content health, meta titles, descriptions, and keyword coverage in one place.',
    icon: SearchCheck,
    color: 'from-cyan-500 to-blue-600',
    category: 'marketing',
    capabilities: ['marketing', 'seo', 'content'],
    previewDescription: 'SEO Booster reviews your store profile and product catalog, scores launch SEO readiness, and generates copy-ready meta text for search and social previews.',
    features: [
      'Store SEO readiness score',
      'Product image and description health',
      'Copy-ready meta title and description',
      'Keyword suggestions from product catalog',
      'Action checklist for launch cleanup'
    ],
    sidebar: [
      {
        id: 'seo-booster',
        label: 'SEO Booster',
        icon: SearchCheck,
        path: '/dashboard/seo-booster'
      }
    ]
  },
  {
    id: 'conversion-toolkit',
    name: 'Conversion Toolkit',
    description: 'Generate offer bars, trust copy, urgency lines, and WhatsApp recovery messages for faster sales.',
    icon: Megaphone,
    color: 'from-pink-500 to-rose-600',
    category: 'marketing',
    capabilities: ['marketing', 'conversion', 'automation'],
    previewDescription: 'Conversion Toolkit helps store owners quickly create high-converting campaign copy, trust badges, urgency messages, and WhatsApp recovery text.',
    features: [
      'Offer and announcement copy generator',
      'Trust badge and guarantee message builder',
      'Urgency line generator',
      'WhatsApp recovery message launcher',
      'Store-specific saved toolkit settings'
    ],
    sidebar: [
      {
        id: 'conversion-toolkit',
        label: 'Conversion Toolkit',
        icon: Megaphone,
        path: '/dashboard/conversion-toolkit'
      }
    ]
  }
];

export default pluginRegistry;
