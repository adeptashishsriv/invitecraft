import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { formatPrice, plans } from '@/services/paymentService';
import { cn } from '@/utils';

export const PricingPage = () => (
  <>
    <PageHeader title="Free now, fair later">Toran Cards is in preview. Every template and every download is free, with no card details. Downloads carry a small torancards.com link at the bottom, which you can switch off for free. The paid plans below show where we are heading.</PageHeader>
    <div className="wrap">
      <div className="grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => {
          const soon = plan.status !== 'available';
          return (
            <section key={plan.id} aria-labelledby={`plan-${plan.id}`} className={cn('flex flex-col rounded-[1.75rem] border p-8', plan.highlighted ? 'border-transparent bg-ink text-white shadow-lift' : 'bg-white')}>
              <div className="flex items-center justify-between gap-3">
                <h2 id={`plan-${plan.id}`} className="text-xl font-semibold">{plan.name}</h2>
                {soon && <span className="rounded-full bg-marigold px-3 py-1 text-xs font-semibold text-ink">Coming soon</span>}
              </div>
              <p className={cn('mt-2', plan.highlighted ? 'text-white/75' : 'text-ink-soft')}>{plan.tagline}</p>
              <p className="mt-6 flex items-baseline gap-2"><span className="font-display text-5xl">{formatPrice(plan.price)}</span><span className={plan.highlighted ? 'text-white/75' : 'text-ink-soft'}>{plan.period}</span></p>
              {soon && <p className={cn('mt-1 text-sm', plan.highlighted ? 'text-white/75' : 'text-ink-soft')}>Planned price, may change</p>}
              <ul className="mt-7 mb-8 grid gap-3">
                {plan.features.map((f) => <li key={f} className="flex gap-3"><Check className={cn('mt-0.5 size-5 shrink-0', plan.highlighted ? 'text-marigold' : 'text-rani')} aria-hidden />{f}</li>)}
              </ul>
              <Button asChild size="lg" variant={plan.highlighted ? 'secondary' : soon ? 'secondary' : 'primary'} className="mt-auto">
                <Link to={soon ? '/templates?type=premium' : '/templates'}>{soon ? 'Try premium designs free' : 'Start creating'}</Link>
              </Button>
            </section>
          );
        })}
      </div>
      <p className="mt-8 max-w-[70ch] text-ink-soft">No payments are taken on this site today. When paid plans open, checkout will run through a secure payment provider, and anything you made during the preview stays yours.</p>
    </div>
  </>
);
