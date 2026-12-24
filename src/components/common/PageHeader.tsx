import type { ReactNode } from 'react';

export const PageHeader = ({ title, children }: { title: string; children?: ReactNode }) => (
  <header className="bg-linear-to-b from-blush to-white pt-14 pb-10 sm:pt-20">
    <div className="wrap">
      <h1 className="display text-4xl sm:text-5xl">{title}</h1>
      {children && <div className="mt-4 max-w-[62ch] text-lg leading-relaxed text-ink-soft">{children}</div>}
    </div>
  </header>
);
