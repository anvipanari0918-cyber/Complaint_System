// Login form shared by /login, the student portal and the staff portal. After login every
// account goes to its own dashboard (the role comes from the server, not from the page used).
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { TextField, FormError } from "./ui";
import { useAuth, HOME_BY_ROLE } from "../lib/auth";
import CheckEmail from "../pages/CheckEmail";

export default function LoginForm({ emailLabel = "College email", footer }) {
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
