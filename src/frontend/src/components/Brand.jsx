import { Link } from "react-router";

// CampusVoice mark: a tangerine speech bubble with a navy check, drawn to sit on navy or light
// backgrounds. Decorative; the wordmark next to it carries the name.
export function Mark({ className = "h-8 w-8" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3.5c7.2 0 12.5 4.9 12.5 11.3S23.2 26 16 26c-1.4 0-2.7-.2-4-.5L6 28.5l1.6-5.2C5 21.3 3.5 18.3 3.5 14.8 3.5 8.4 8.8 3.5 16 3.5Z" fill="#FFB17A" />
      <path d="m10.8 15 3.6 3.6 7-7.4" fill="none" stroke="#172B46" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ className = "" }) {
  return <span className={`whitespace-nowrap font-display text-[1.6rem] leading-none tracking-[-0.01em] sm:text-[1.75rem] ${className}`}>CampusVoice</span>;
}

// tone="dark" for the navy navigation bar, "light" for light backgrounds.
export function BrandLockup({ to = "/", tone = "dark" }) {
  return (
    <Link to={to} className={`group flex min-w-0 items-center gap-2.5 rounded-md ${tone === "dark" ? "text-paper" : "text-navy"}`}>
      <Mark className="h-8 w-8 flex-none transition-transform duration-300 group-hover:-rotate-6" />
      <Wordmark />
    </Link>
  );
}
