// FR-4: choose a new password from the emailed link (/reset-password?token=…).
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import AuthLayout from "./AuthLayout";
import { api } from "../lib/api";
import { TextField, FormError } from "../components/ui";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    if (form.password !== form.confirm) {
      setFieldErrors({ confirm: "The two passwords do not match" });
      return;
    }
    setBusy(true);
    try {
      await api("/auth/reset-password", { method: "POST", body: { token, password: form.password } });
      setDone(true);
    } catch (err) {
      setFieldErrors(err.fieldErrors?.() || {});
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const side = "A fresh start, and everything you filed is still on record.";
  if (!token)
    return (
      <AuthLayout title="This link is incomplete." side={side}>
        <p className="mb-6">Open the link from the email again, or ask for a new one.</p>
        <Link to="/forgot-password" className="btn btn-primary">
          Ask for a new link
        </Link>
      </AuthLayout>
    );

  return (
    <AuthLayout title={done ? "Password changed." : "Choose a new password."} lead={done ? null : "Use at least 8 characters, with a letter and a number."} side={side}>
      {done ? (
        <div className="space-y-6" role="status">
          <p className="text-lg">You can now log in with your new password.</p>
          <Link to="/login" className="btn btn-primary">
            Log in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-6" noValidate>
          <FormError error={error} />
          {error?.code === "INVALID_TOKEN" && (
            <p className="text-sm">
              <Link to="/forgot-password" className="link font-semibold">
                Ask for a new link
              </Link>
            </p>
          )}
          <TextField label="New password" type="password" autoComplete="new-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} error={fieldErrors.password} />
          <TextField label="Repeat the new password" type="password" autoComplete="new-password" required value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} error={fieldErrors.confirm} />
          <button className="btn btn-primary w-full" disabled={busy || !form.password || !form.confirm}>
            {busy ? "Saving…" : "Save new password"}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
