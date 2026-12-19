// People: list, filter, create staff accounts, change role, deactivate (FR-2, FR-23).
import { useState } from "react";
import { api, qs } from "../../lib/api";
import { useApi } from "../../lib/useApi";
import { useAuth, ROLE_LABEL } from "../../lib/auth";
import { PageHeader, Select, TextField, FormError, Loading, Pagination } from "../../components/ui";
import { useToast } from "../../components/Toast";

const NEW = { name: "", email: "", role: "STAFF", department: "", password: "" };

function CreateForm({ onCreated }) {
  const [form, setForm] = useState(NEW);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <form
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        setErrors({});
        try {
          const { department, ...rest } = form;
          const d = await api("/users", { method: "POST", body: department ? form : rest });
          setForm(NEW);
          onCreated(d.user);
        } catch (err) {
          setError(err);
          setErrors(err.fieldErrors());
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="sm:col-span-2">
        <FormError error={error} />
      </div>
      <TextField label="Full name" required value={form.name} onChange={set("name")} error={errors.name} />
      <TextField label="Email" type="email" required value={form.email} onChange={set("email")} error={errors.email} />
      <Select label="Role" required value={form.role} onChange={set("role")}>
        <option value="STAFF">Faculty / staff</option>
        <option value="ADMIN">Grievance cell (admin)</option>
      </Select>
      <TextField label="Department" value={form.department} onChange={set("department")} error={errors.department} />
      <TextField
        className="sm:col-span-2"
        label="Temporary password"
        type="password"
        autoComplete="new-password"
        required
        value={form.password}
        onChange={set("password")}
        error={errors.password}
        hint="At least 8 characters with a letter and a number. Ask them to change it after the first login."
      />
      <div className="sm:col-span-2">
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Creating…" : "Create account"}
        </button>
      </div>
    </form>
  );
}

// A role change is chosen, then saved: one slip on the select must not grant grievance-cell access.
const ROLE_EFFECT = {
  ADMIN: "They will see every complaint, every person and the reports, and can change roles.",
  STAFF: "They will see only complaints assigned to them.",
  STUDENT: "They will lose staff access and see only their own complaints.",
};
function RoleCell({ u, onSave }) {
  const [role, setRole] = useState(u.role);
  const [saving, setSaving] = useState(false);
  const changed = role !== u.role;
  return (
    <div className="min-w-[12rem]">
      <label htmlFor={`role-${u.id}`} className="sr-only">
        Role of {u.name}
      </label>
      <select id={`role-${u.id}`} className="input min-h-9 py-1.5 text-sm" value={role} onChange={(e) => setRole(e.target.value)}>
        {Object.entries(ROLE_LABEL).map(([k, l]) => (
          <option key={k} value={k}>
            {l}
          </option>
        ))}
      </select>
      {changed && (
        <div className={`mt-2 rounded-[var(--radius-ui)] p-3 text-sm ${role === "ADMIN" ? "border border-danger/40 bg-blush/50" : "bg-ice/60"}`} role="status">
          <p>
            Make {u.name} {ROLE_LABEL[role]}? {ROLE_EFFECT[role]}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn btn-sm ${role === "ADMIN" ? "btn-danger" : "btn-primary"}`}
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                await onSave(role);
                setSaving(false);
              }}
            >
              {saving ? "Saving…" : `Save role`}
            </button>
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => setRole(u.role)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [filters, setFilters] = useState({ role: "", q: "", page: 1 });
  const { data, error, reload } = useApi(`/users${qs({ ...filters, pageSize: 20 })}`);
  const [showCreate, setShowCreate] = useState(false);

  const patch = async (u, body, message) => {
    try {
      await api(`/users/${u.id}`, { method: "PATCH", body });
      toast(message);
      reload();
    } catch (err) {
      toast(err.message);
    }
  };

  return (
    <>
      <PageHeader eyebrow="Grievance cell" title="People" lead="Students register themselves. Faculty, staff and grievance cell accounts are created here.">
        <button type="button" className="btn btn-primary" aria-expanded={showCreate} onClick={() => setShowCreate((s) => !s)}>
          {showCreate ? "Close" : "Add staff account"}
        </button>
      </PageHeader>

      {showCreate && (
        <section className="surface drop-in mb-14 p-6 md:p-10" aria-labelledby="create-h">
          <h2 id="create-h" className="mb-6 text-3xl">
            New staff account
          </h2>
          <CreateForm
            onCreated={(u) => {
              toast(`Account created for ${u.name}`);
              setShowCreate(false);
              reload();
            }}
          />
        </section>
      )}

      <div className="mb-8 grid gap-5 border-b border-line-strong pb-8 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <label htmlFor="uq" className="label">
            Search
          </label>
          <input id="uq" type="search" className="input" placeholder="Name, email or roll number" value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value, page: 1 })} />
        </div>
        <Select className="lg:col-span-3" label="Role" plain value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}>
          <option value="">All roles</option>
          {Object.entries(ROLE_LABEL).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </Select>
      </div>

      {error && <FormError error={error} />}
      {!data ? (
        <Loading />
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="ledger min-w-[44rem]">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Role</th>
                  <th scope="col">Department</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <span className="block font-semibold">{u.name}</span>
                      <span className="block text-sm text-navy-soft">
                        {u.email}
                        {u.rollNo ? ` · ${u.rollNo}` : ""}
                      </span>
                    </td>
                    <td>
                      {u.id === me.id ? (
                        ROLE_LABEL[u.role]
                      ) : (
                        <RoleCell key={`${u.id}-${u.role}`} u={u} onSave={(role) => patch(u, { role }, `${u.name} is now ${ROLE_LABEL[role]}`)} />
                      )}
                    </td>
                    <td>{u.department || "—"}</td>
                    <td>{u.isActive ? "Active" : <span className="font-semibold">Deactivated</span>}</td>
                    <td className="text-right">
                      {u.id !== me.id && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => patch(u, { isActive: !u.isActive }, `${u.name} ${u.isActive ? "deactivated" : "reactivated"}`)}
                        >
                          {u.isActive ? "Deactivate" : "Reactivate"}
                          <span className="sr-only"> {u.name}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={(p) => setFilters({ ...filters, page: p })} />
        </>
      )}
    </>
  );
}
