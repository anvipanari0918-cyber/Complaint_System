import { Link } from "react-router";

// CampusVoice mark: a speech bubble with a check. tone="dark" draws it for the blue header bar
// (white bubble, blue check), tone="light" for white or grey pages (blue bubble, white check).
// Decorative; the wordmark next to it carries the name.
export function Mark({ className = "h-7 w-7", tone = "dark" }) {
  const bubble = tone === "dark" ? "#FFFFFF" : "#1D4E89";
  const check = tone === "dark" ? "#1D4E89" : "#FFFFFF";
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3.5c7.2 0 12.5 4.9 12.5 11.3S23.2 26 16 26c-1.4 0-2.7-.2-4-.5L6 28.5l1.6-5.2C5 21.3 3.5 18.3 3.5 14.8 3.5 8.4 8.8 3.5 16 3.5Z" fill={bubble} />
      <path d="m10.8 15 3.6 3.6 7-7.4" fill="none" stroke={check} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ className = "" }) {
  return <span className={`whitespace-nowrap text-lg font-semibold leading-none ${className}`}>CampusVoice</span>;
}

// tone="dark" for the blue header bar, "light" for light backgrounds.
export function BrandLockup({ to = "/", tone = "dark" }) {
  return (
    <Link to={to} className={`flex min-w-0 items-center gap-2 rounded-sm no-underline ${tone === "dark" ? "text-white" : "text-ink"}`}>
      <Mark className="h-7 w-7 flex-none" tone={tone} />
      <Wordmark />
    </Link>
  );
}
