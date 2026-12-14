export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-gradient shadow-glow ${className ?? ""}`}>
      <svg viewBox="0 0 32 32" className="size-5" aria-hidden>
        <path d="M9 16.5l4.5 4.5L23 11.5" fill="none" stroke="var(--primary-foreground)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
