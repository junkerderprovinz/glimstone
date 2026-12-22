// The padlock of a protection band, whose shackle stands open while nothing is locked.

export function GuardLock({ shackle }: { shackle: string }) {
  return (
    <svg className="glim-backup-lock" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d={shackle} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="4" y="10" width="16" height="12" rx="2.5" fill="currentColor" />
    </svg>
  );
}
