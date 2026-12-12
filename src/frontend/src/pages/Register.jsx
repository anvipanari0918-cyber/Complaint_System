import { useState } from "react";
import { Link, useNavigate } from "react-router";
import AuthLayout from "./AuthLayout";
import { TextField, FormError } from "../components/ui";
import { useAuth } from "../lib/auth";
import CheckEmail from "./CheckEmail";

const EMPTY = { name: "", email: "", rollNo: "", department: "", phone: "", password: "" };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null); // email waiting for confirmation (FR-1)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setErrors({});
    try {
      const { phone, ...rest } = form;
      const d = await register(phone ? form : rest);
      if (d.verificationRequired) {
        setPending(d.user.email);
        setBusy(false);
      } else navigate("/app/student", { replace: true });
    } catch (err) {
      setErrors(err.fieldErrors?.() || {});
      setError(err);
      setBusy(false);
    }
  };

  if (pending)
    return (
      <AuthLayout title="One more step." lead="Confirm your college email to finish creating your account." side="Your concerns, on record, with a name and a date beside every reply.">
        <CheckEmail email={pending} intro="Your account is ready." />
      </AuthLayout>
    );

  return (
    <AuthLayout title="Create your account." lead="For students. It takes a minute, and you only do it once." side="Your concerns, on record, with a name and a date beside every reply.">
      <form onSubmit={submit} className="grid gap-6 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2">
          <FormError error={error} />
        </div>
        <TextField className="sm:col-span-2" label="Full name" autoComplete="name" required value={form.name} onChange={set("name")} error={errors.name} />
        <TextField className="sm:col-span-2" label="College email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={errors.email} hint="Use the email address the institute gave you." />
        <TextField label="Roll number" required value={form.rollNo} onChange={set("rollNo")} error={errors.rollNo} />
        <TextField label="Department" autoComplete="organization-title" required value={form.department} onChange={set("department")} error={errors.department} />
        <TextField label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} />
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          hint="At least 8 characters, with a letter and a number."
        />
        <div className="sm:col-span-2">
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
          </button>
          <p className="mt-5 text-center text-sm text-navy-soft">
            Already registered?{" "}
            <Link to="/login" className="link font-semibold">
              Log in
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
