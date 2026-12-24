import { cn } from '@/utils';

export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={cn('size-9', className)} aria-hidden>
    <rect width="64" height="64" rx="16" fill="#12343B" />
    <path d="M12 24 32 39 52 24V47a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="#F5A623" />
    <path d="M18 14h28v14.5L32 39 18 28.5Z" fill="#fff" />
    <path d="M32 32c-5-3.4-7-5.6-7-8.2a3.7 3.7 0 0 1 7-1.7 3.7 3.7 0 0 1 7 1.7c0 2.6-2 4.8-7 8.2Z" fill="#BE185D" />
  </svg>
);
