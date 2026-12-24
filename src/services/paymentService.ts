import { demoEntitlements, type EntitlementService } from '@/features/payments/entitlements';
import { MockPaymentProvider } from '@/features/payments/mockProvider';
import type { PaymentProvider } from '@/features/payments/types';
import pricing from '@/data/pricing.json';

/* Swap these two lines for backend-powered versions. See docs/FUTURE_BACKEND.md. */
export const paymentProvider: PaymentProvider = new MockPaymentProvider();
export const entitlements: EntitlementService = demoEntitlements;

export interface Plan {
  id: string;
  name: string;
  tagline: string;
  /** In whole units of the currency. */
  price: number;
  period: string;
  status: 'available' | 'coming-soon';
  highlighted: boolean;
  features: string[];
}

export const plans = pricing.plans as Plan[];
export const formatPrice = (amount: number) =>
  new Intl.NumberFormat(pricing.locale, { style: 'currency', currency: pricing.currency, maximumFractionDigits: 0 }).format(amount);
