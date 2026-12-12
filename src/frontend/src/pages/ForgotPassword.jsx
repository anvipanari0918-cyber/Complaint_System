// FR-4: ask for a password reset link. The answer is the same whether or not the account exists.
import { useState } from "react";
import { Link } from "react-router";
import AuthLayout from "./AuthLayout";
import { api } from "../lib/api";
import { TextField, FormError } from "../components/ui";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("/auth/forgot-password", { method: "POST", body: { email } });
      setSent(true);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Forgot your password?" lead="Enter your college email and we will send you a link to choose a new one." side="Locked out happens. Your complaints are waiting for you.">
      {sent ? (
        <div className="space-y-5" role="status">
          <p className="eyebrow">Check your inbox</p>
          <p className="text-lg">
            If an account uses <strong className="break-all">{email.trim()}</strong>, a reset link is on its way.
          </p>
          <p className="text-navy-soft">The link works for one hour and only once. Look in the spam folder if it does not arrive.</p>
          <Link to="/login" className="btn btn-secondary">
            Back to log in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-6" noValidate>
          <FormError error={error} />
          <TextField label="College email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn btn-primary w-full" disabled={busy || !email.trim()}>
            {busy ? "Sending…" : "Send reset link"}
          </button>
          <p className="text-center text-sm">
            <Link to="/login" className="link">
              Back to log in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
