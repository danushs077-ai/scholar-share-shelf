export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="var(--primary)" />
      <path
        d="M16 10.5c-1.8-1.3-4-1.9-6.5-1.9a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1c2.4 0 4.6.6 6.5 1.9 1.9-1.3 4.1-1.9 6.5-1.9a1 1 0 0 0 1-1v-11a1 1 0 0 0-1-1c-2.5 0-4.7.6-6.5 1.9Zm0 0v13"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
