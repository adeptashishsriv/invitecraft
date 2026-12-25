import type { Tier } from '@/types';

export type Feature = 'premium-template' | 'premium-decoration' | 'high-resolution' | 'no-watermark';

export interface EntitlementDecision {
  allowed: boolean;
  /** "demo" = open to everyone during the preview, not a purchase. */
  reason: 'free' | 'demo' | 'purchased' | 'locked';
}

/**
 * Decides what a visitor may use. This is presentation logic: anything shipped
 * to a static site can be read by its visitors, so real protection has to come
 * from a backend that withholds premium files until a purchase is verified.
 */
export interface EntitlementService {
  check(feature: Feature, tier: Tier): EntitlementDecision;
}

export const demoEntitlements: EntitlementService = {
  check: (_feature, tier) => ({ allowed: true, reason: tier === 'free' ? 'free' : 'demo' }),
};
