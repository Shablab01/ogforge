export type PlanId = 'free' | 'pro_monthly' | 'pro_annual' | 'founder_pass';

export interface PlanConfig {
  id: PlanId;
  name: string;
  priceLabel: string;
  priceUsd: number;
  intervalLabel: string;
  monthlyRenders: number;
  watermark: boolean;
  csvBatch: boolean;
  maxTemplates: number;
  description: string;
  features: string[];
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: 'free',
    name: 'Free',
    priceLabel: '$0',
    priceUsd: 0,
    intervalLabel: 'forever',
    monthlyRenders: 50,
    watermark: true,
    csvBatch: false,
    maxTemplates: 3,
    description: 'Try the full studio and ship your first dynamic OG cards.',
    features: [
      'All 6 curated SaaS & blog templates',
      'Live X, LinkedIn & Slack card previewer',
      '50 dynamic API renders / month',
      'Up to 3 saved dynamic templates',
      'Subtle OGForge corner watermark',
    ],
  },
  pro_monthly: {
    id: 'pro_monthly',
    name: 'Pro Monthly',
    priceLabel: '$12',
    priceUsd: 12,
    intervalLabel: '/ month',
    monthlyRenders: 10_000,
    watermark: false,
    csvBatch: true,
    maxTemplates: 100,
    description: 'For active SaaS apps, blogs, and programmatic SEO sites.',
    features: [
      'Watermark-free 1200x630 PNG exports',
      '10,000 dynamic API renders / month',
      'CSV Batch ZIP exporter (up to 100 cards/run)',
      'Up to 100 saved templates + HMAC signing',
      'CDN-cached edge image URLs',
    ],
  },
  pro_annual: {
    id: 'pro_annual',
    name: 'Pro Annual',
    priceLabel: '$79',
    priceUsd: 79,
    intervalLabel: '/ year',
    monthlyRenders: 10_000,
    watermark: false,
    csvBatch: true,
    maxTemplates: 100,
    description: 'Best value — save ~45% compared to monthly billing.',
    features: [
      'Everything in Pro Monthly',
      '10,000 dynamic API renders / month',
      'CSV Batch ZIP exporter',
      'Watermark-free studio & API downloads',
      '45% annual discount',
    ],
  },
  founder_pass: {
    id: 'founder_pass',
    name: 'Founder Pass',
    priceLabel: '$39',
    priceUsd: 39,
    intervalLabel: 'one-time',
    monthlyRenders: 1_000,
    watermark: false,
    csvBatch: true,
    maxTemplates: 25,
    description: 'Limited launch cohort pass — pay once, no recurring bill.',
    features: [
      'Watermark-free Studio & Batch exports forever',
      '1,000 dynamic API renders / month',
      'CSV Batch ZIP exporter included',
      'Up to 25 saved dynamic templates',
      'One-time launch cohort pricing',
    ],
  },
};

export const PAID_PLANS: readonly PlanId[] = ['pro_monthly', 'pro_annual', 'founder_pass'];

export function isPaidPlan(plan: PlanId): boolean {
  return plan !== 'free';
}
