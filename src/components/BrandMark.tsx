export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <rect x="1" y="1" width="20" height="20" rx="4" fill="#161c19" />
        <rect x="4" y="5" width="14" height="9" rx="1.2" fill="#f3efe6" />
        <rect x="5.5" y="6.5" width="5" height="3.2" fill="none" stroke="#d06a2e" strokeWidth="1.2" />
        <text x="7.2" y="9.1" fontSize="3.4" fill="#d06a2e" fontFamily="ui-monospace, monospace">1</text>
        <rect x="7" y="16" width="8" height="1.4" rx="0.7" fill="#1a7a6e" />
      </svg>
      <span className="font-semibold tracking-tight">
        Screen<span className="decoration-copper underline decoration-2 underline-offset-4">Fix</span>
      </span>
    </span>
  );
}
