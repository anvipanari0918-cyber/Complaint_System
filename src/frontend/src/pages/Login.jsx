// Login chooser: two equal buttons, Student Login and Admin Login, each leading to its own login
// page; faculty and staff have a quiet link. A page that sent the visitor here (state.from) is
// passed on, so after logging in they still land where they were going.
import { Link, useLocation } from "react-router";
import AuthLayout from "./AuthLayout";

function Icon({ name }) {
  const common = { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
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
    <Link to={to} state={state} className={`role-choice role-choice-${kind}`}>
      <Icon name={kind} />
      <span className="mt-auto flex items-center justify-between gap-3 pt-4 sm:pt-6">
        <span className="text-lg font-semibold">
          {title}
        </span>
        <span className="btn-arrow text-lg" aria-hidden="true">
          →
        </span>
      </span>
      <span className="role-choice-text text-sm">
        {text}
      </span>
    </Link>
  );
}

export default function Login() {
  const { state } = useLocation();
  return (
    <AuthLayout eyebrow="Log in" title="Welcome back." lead="Choose how you want to log in." side="A complaint that is written down can be followed up.">
      <div className="grid gap-4 sm:grid-cols-2">
        <RoleButton to="/student" kind="student" title="Student Login" text="Raise complaints and track their progress." state={state} />
        <RoleButton to="/admin" kind="admin" title="Admin Login" text="Grievance cell: assign, oversee and report." state={state} />
      </div>
      <div className="mt-8 space-y-2 border-t border-line pt-6 text-center text-sm text-navy-soft">
        <p>
          Faculty or staff?{" "}
          <Link to="/staff" state={state} className="link font-semibold">
            Staff Login
          </Link>
        </p>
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
