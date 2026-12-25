import { cn } from '@/utils';

export const LogoMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 64 64" className={cn('size-9', className)} aria-hidden>
    <rect width="64" height="64" rx="16" fill="#12343B" />
    <path d="M19 54V31c0-8 6-13 13-13s13 5 13 13v23Z" fill="#FFFFFF" />
    <path d="M32 46c-5-3.4-7-5.6-7-8.2a3.7 3.7 0 0 1 7-1.7 3.7 3.7 0 0 1 7 1.7c0 2.6-2 4.8-7 8.2Z" fill="#BE185D" />
    <path d="M13.9 18h5.2c0 4-1.2 7-2.6 9-1.4-2-2.6-5-2.6-9Z" fill="#3BA55D" />
    <path d="M24.4 21.5h5.2c0 4-1.2 7-2.6 9-1.4-2-2.6-5-2.6-9Z" fill="#3BA55D" />
    <path d="M34.4 21.5h5.2c0 4-1.2 7-2.6 9-1.4-2-2.6-5-2.6-9Z" fill="#3BA55D" />
    <path d="M44.9 18h5.2c0 4-1.2 7-2.6 9-1.4-2-2.6-5-2.6-9Z" fill="#3BA55D" />
    <circle cx="11" cy="12" r="5.2" fill="#F5A623" />
    <circle cx="21.5" cy="16.5" r="5.2" fill="#E2711D" />
    <circle cx="32" cy="18" r="5.2" fill="#F5A623" />
    <circle cx="42.5" cy="16.5" r="5.2" fill="#E2711D" />
    <circle cx="53" cy="12" r="5.2" fill="#F5A623" />
  </svg>
);
