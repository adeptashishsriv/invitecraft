import { CircleUserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { accountsEnabled } from '@/data/site';
import { useAccountStore } from '@/store/accountStore';
import { cn } from '@/utils';

/** "Sign in", or the person's initial. Renders nothing when accounts are not set up. */
export function AccountButton({ compact = false, className, onOpen }: { compact?: boolean; className?: string; onOpen?(): void }) {
  const user = useAccountStore((s) => s.user);
  const expired = useAccountStore((s) => s.expired);
  const open = useAccountStore((s) => s.open);
  if (!accountsEnabled) return null;
  const show = (dialog: 'sign-in' | 'account') => { onOpen?.(); open(dialog); };
  if (!user) {
    return (
      <Button variant="ghost" aria-label="Sign in" className={cn(compact && 'max-md:size-10 max-md:px-0', className)} onClick={() => show('sign-in')}>
        <CircleUserRound /><span className={cn(compact && 'max-md:hidden')}>Sign in</span>
      </Button>
    );
  }
  return (
    <button type="button" aria-label={`Account: ${user.name}${expired ? ', signed out' : ''}`} onClick={() => show('account')} className={cn('relative grid size-10 shrink-0 place-items-center rounded-full bg-marigold font-semibold text-ink hover:brightness-95', className)}>
      {[...user.name][0]?.toUpperCase()}
      {expired && <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-white bg-red-700" aria-hidden />}
    </button>
  );
}
