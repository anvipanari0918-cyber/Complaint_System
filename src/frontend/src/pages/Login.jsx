// Login chooser: two equal tiles, Student Login and Admin Login, each leading to its own login
// page. A page that sent the visitor here (state.from) is
// passed on, so after logging in they still land where they were going.
import { Link, useLocation } from "react-router";
import AuthLayout from "./AuthLayout";

function Icon({ name }) {
  const common = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "student")
    return (
      <svg {...common}>
        <path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9Z" />
        <path d="M6.5 11v4.2c1.4 1.4 3.3 2.3 5.5 2.3s4.1-.9 5.5-2.3V11" />
        <path d="M21.5 9v5" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M12 3.2 19 6v5.4c0 4.3-2.9 7.7-7 9.4-4.1-1.7-7-5.1-7-9.4V6l7-2.8Z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </svg>
  );
}

function RoleButton({ to, kind, title, text, state }) {
  return (
    <Link
      to={to}
      state={state}
      className="group flex items-start gap-3 rounded-[var(--radius-card)] border border-line-strong bg-panel p-4 text-ink transition-colors hover:border-brand hover:bg-brand-tint"
    >
      <span className="mt-0.5 text-brand">
        <Icon name={kind} />
      </span>
      <span className="min-w-0">
        <span className="block font-semibold text-brand group-hover:underline">{title}</span>
        <span className="mt-0.5 block text-sm text-ink-soft">{text}</span>
      </span>
    </Link>
  );
}

export default function Login() {
  const { state } = useLocation();
  return (
    <AuthLayout title="Log in" lead="Choose your login.">
      <div className="grid gap-3 sm:grid-cols-2">
        <RoleButton to="/student" kind="student" title="Student Login" text="Raise complaints and track their progress." state={state} />
        <RoleButton to="/admin" kind="admin" title="Admin Login" text="Grievance cell: receive, resolve and report." state={state} />
      </div>
      <div className="mt-5 border-t border-line pt-4 text-center text-sm text-ink-soft">
        <p>
          New student?{" "}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
