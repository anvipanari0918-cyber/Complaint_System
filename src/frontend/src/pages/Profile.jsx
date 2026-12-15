// Own profile and password (FR-5).
import { useState } from "react";
import { api, setToken } from "../lib/api";
import { useAuth, ROLE_LABEL } from "../lib/auth";
import { PageHeader, TextField, FormError } from "../components/ui";
import { useToast } from "../components/Toast";

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, department: user.department || "", phone: user.phone || "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [errors, setErrors] = useState({});
  const [pwErrors, setPwErrors] = useState({});
  const [error, setError] = useState(null);
  const [pwError, setPwError] = useState(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    setError(null);
    setErrors({});
    try {
      const d = await api("/me", { method: "PATCH", body: { name: form.name, department: form.department || undefined, phone: form.phone || null } });
      setUser(d.user);
      toast("Profile saved");
    } catch (err) {
      setError(err);
      setErrors(err.fieldErrors());
    }
  };
  const savePassword = async (e) => {
    e.preventDefault();
    setPwError(null);
    setPwErrors({});
    try {
      // The server signs out other sessions and returns a new token for this one.
      const d = await api("/me/password", { method: "PATCH", body: pw });
      setToken(d.token);
      setPw({ currentPassword: "", newPassword: "" });
      toast("Password changed");
    } catch (err) {
      setPwError(err);
      setPwErrors(err.fieldErrors());
    }
  };

  return (
    <>
      <PageHeader eyebrow={ROLE_LABEL[user.role]} title="Profile" lead={user.email} />
      <div className="grid gap-12 lg:grid-cols-12">
        <form onSubmit={saveProfile} className="surface space-y-6 p-6 md:p-10 lg:col-span-6" noValidate>
          <h2 className="text-3xl">Your details</h2>
          <FormError error={error} />
          <TextField label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          {user.rollNo && <TextField label="Roll number" value={user.rollNo} readOnly disabled hint="Contact the grievance cell to correct your roll number." />}
          <TextField label="Department" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} error={errors.department} />
          <TextField label="Phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
          <button className="btn btn-primary">Save details</button>
        </form>
        <form onSubmit={savePassword} className="space-y-6 lg:col-span-5 lg:col-start-8 lg:pt-10" noValidate>
          <h2 className="text-3xl">Change password</h2>
          <FormError error={pwError} />
          <TextField label="Current password" type="password" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} error={pwErrors.currentPassword} />
          <TextField
            label="New password"
            type="password"
            autoComplete="new-password"
            required
            value={pw.newPassword}
            onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
            error={pwErrors.newPassword}
            hint="At least 8 characters, with a letter and a number."
          />
          <button className="btn btn-secondary" disabled={!pw.currentPassword || !pw.newPassword}>
            Change password
          </button>
        </form>
      </div>
    </>
  );
}
