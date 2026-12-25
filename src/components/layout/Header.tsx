import { Menu } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AccountButton } from '@/components/account/AccountButton';
import { LogoMark } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { Dialog, DialogTitle, DialogTrigger, SheetContent } from '@/components/ui/dialog';
import { cn } from '@/utils';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/categories', label: 'Categories' },
  { to: '/templates', label: 'Templates' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/my-designs', label: 'My Designs' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/92 backdrop-blur-md">
      <div className="wrap flex h-18 items-center gap-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-lg" aria-label="InviteCraft home">
          <LogoMark />
          <span className="font-display text-[1.45rem] leading-none">InviteCraft</span>
        </Link>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => cn('rounded-full px-4 py-2 text-[0.95rem] font-semibold transition-colors', isActive ? 'bg-blush text-rani-dark' : 'text-ink hover:bg-mist')}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <AccountButton compact />
          <Button asChild className="max-sm:hidden"><Link to="/editor">Create invitation</Link></Button>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="-ml-3 size-11 lg:hidden" aria-label="Open menu"><Menu className="size-6" /></Button>
          </DialogTrigger>
          <SheetContent aria-describedby={undefined}>
            <DialogTitle className="sr-only">Menu</DialogTitle>
            <nav aria-label="Mobile" className="mt-14 grid gap-1">
              {LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => cn('rounded-2xl px-4 py-3.5 text-lg font-semibold', isActive ? 'bg-blush text-rani-dark' : 'hover:bg-mist')}>
                  {l.label}
                </NavLink>
              ))}
              <Button asChild size="lg" className="mt-5"><Link to="/editor" onClick={() => setOpen(false)}>Create invitation</Link></Button>
            </nav>
          </SheetContent>
        </Dialog>
      </div>
    </header>
  );
}
