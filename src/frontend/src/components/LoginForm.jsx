// Login form shared by the student, staff and admin login pages. Each page accepts only its own
// role (allowedRoles): another account is not signed in, and is pointed to its own login.
// The server still checks the role on every page and request; this is the front-door check.
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { TextField, FormError } from "./ui";
import { useAuth, HOME_BY_ROLE } from "../lib/auth";
import CheckEmail from "../pages/CheckEmail";

// Where each kind of account logs in.
export const LOGIN_FOR = {
  STUDENT: { to: "/student", label: "Student Login" },
  STAFF: { to: "/staff", label: "Staff Login" },
  ADMIN: { to: "/admin", label: "Admin Login" },
};

export default function LoginForm({ emailLabel = "College email", footer, allowedRoles }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [wrongRole, setWrongRole] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setWrongRole(null);
    try {
      const user = await login(form.email, form.password, allowedRoles);
      navigate(location.state?.from || HOME_BY_ROLE[user.role], { replace: true });
    } catch (err) {
      if (err.code === "WRONG_ROLE") setWrongRole(err.role);
      else setError(err);
      setBusy(false);
    }
  };

  if (error?.code === "EMAIL_NOT_VERIFIED") {
    return (
      <div className="space-y-8">
        <CheckEmail email={form.email.trim().toLowerCase()} intro="Your email is not confirmed yet." />
        <button type="button" className="link text-sm" onClick={() => setError(null)}>
          Back to log in
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <FormError error={error} />
      {wrongRole && (
        <div role="alert" className="flex gap-3 rounded-[var(--radius-ui)] border border-danger/40 bg-blush/50 px-4 py-3 text-sm">
          <span className="dot-accent mt-1.5 flex-none" aria-hidden="true" />
          <p>
            This account cannot log in here. Please use the{" "}
            <Link to={LOGIN_FOR[wrongRole].to} state={location.state} className="link font-semibold">
              {LOGIN_FOR[wrongRole].label}
            </Link>
            .
          </p>
        </div>
      )}
      <TextField label={emailLabel} type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <div>
        <TextField label="Password" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <p className="mt-2 text-right text-sm">
          <Link to="/forgot-password" className="link">
            Forgot your password?
          </Link>
        </p>
      </div>
      <button className="btn btn-primary w-full" disabled={busy || !form.email || !form.password}>
        {busy ? "Logging in…" : "Log in"}
      </button>
      {footer}
    </form>
  );
}
