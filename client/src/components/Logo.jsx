export default function Logo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0B1B3A" />
      <path d="M16 6.5c-4 0-7 3-7 6.9 0 5 7 11.1 7 11.1s7-6.1 7-11.1c0-3.9-3-6.9-7-6.9Z" fill="#14B8A6" />
      <path d="m12.8 13.5 2.3 2.3 4.3-4.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
