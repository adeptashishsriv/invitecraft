import { LoaderCircle } from 'lucide-react';

export const PageLoader = ({ label }: { label: string }) => (
  <div role="status" className="grid min-h-dvh place-items-center text-ink-soft">
    <span className="flex items-center gap-3 font-semibold"><LoaderCircle className="size-5 animate-spin text-rani" /> {label}</span>
  </div>
);
