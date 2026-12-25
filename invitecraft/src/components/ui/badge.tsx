import { Crown } from 'lucide-react';
import type { Tier } from '@/types';
import { cn } from '@/utils';

export function TierBadge({ tier, className }: { tier: Tier; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6.5 items-center gap-1 rounded-full px-2.5 text-xs font-semibold',
        tier === 'premium' ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-ink/15',
        className,
      )}
    >
      {tier === 'premium' && <Crown className="size-3.5 text-marigold" aria-hidden />}
      {tier === 'premium' ? 'Premium' : 'Free'}
    </span>
  );
}
