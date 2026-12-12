import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import AuthLayout from "./AuthLayout";
import { TextField, FormError } from "../components/ui";
import { useAuth, HOME_BY_ROLE } from "../lib/auth";
import CheckEmail from "./CheckEmail";

const DEMO = import.meta.env.VITE_SHOW_DEMO_LOGINS === "true";
const DEMO_ACCOUNTS = [
  ["Student", "student1@demo.campusvoice.test"],
  ["Faculty / staff (hostel)", "warden@demo.campusvoice.test"],
  ["Grievance cell (admin)", "admin@demo.campusvoice.test"],
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const user = await login(form.email, form.password);
      navigate(location.state?.from || HOME_BY_ROLE[user.role], { replace: true });
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back." lead="Log in to raise a complaint or see where yours stands." side="A complaint that is written down can be followed up.">
      {error?.code === "EMAIL_NOT_VERIFIED" ? (
        <div className="space-y-8">
          <CheckEmail email={form.email.trim().toLowerCase()} intro="Your email is not confirmed yet." />
          <button type="button" className="link text-sm" onClick={() => setError(null)}>
            Back to log in
          </button>
        </div>
      ) : (
      <form onSubmit={submit} className="space-y-6" noValidate>
        <FormError error={error} />
        <TextField label="College email" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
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
        <p className="text-center text-sm text-navy-soft">
          New here?{" "}
          <Link to="/register" className="link font-semibold">
            Create a student account
          </Link>
          . Faculty and staff accounts are created by the grievance cell.
        </p>
      </form>
      )}
      {DEMO && (
        <div className="mt-8 border-t border-dashed border-navy/40 pt-6 text-sm">
          <p className="eyebrow mb-3">Demo accounts (development only)</p>
          <ul className="space-y-2">
            {DEMO_ACCOUNTS.map(([role, email]) => (
              <li key={email} className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-navy-soft">{role}</span>
                <button type="button" className="link code-tag text-xs" onClick={() => setForm({ email, password: "Demo@12345" })}>
                  {email}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </AuthLayout>
  );
}
