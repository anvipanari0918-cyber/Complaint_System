// Categories: default priority, responsible person (auto-assignment, FR-21), sensitive flag
// (BR-4) and active state (FR-23). Changes are saved as soon as they are made.
import { useState } from "react";
import { api } from "../../lib/api";
import { useApi } from "../../lib/useApi";
import { PRIORITY } from "../../lib/format";
import { PageHeader, TextField, Select, Checkbox, FormError, Loading } from "../../components/ui";
import { useToast } from "../../components/Toast";

function NewCategory({ people, onCreated }) {
  const [form, setForm] = useState({ name: "", description: "", defaultPriority: "MEDIUM", staffId: "", isSensitive: false });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
          const body = { ...form, staffId: form.staffId ? Number(form.staffId) : null, description: form.description || null };
          const d = await api("/categories", { method: "POST", body });
          onCreated(d.category);
        } catch (err) {
          setError(err);
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="sm:col-span-2">
        <FormError error={error} />
      </div>
      <TextField label="Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <TextField label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      <Select label="Default priority" required value={form.defaultPriority} onChange={(e) => setForm({ ...form, defaultPriority: e.target.value })}>
        {Object.entries(PRIORITY).map(([k, l]) => (
          <option key={k} value={k}>
            {l}
          </option>
        ))}
      </Select>
      <Select label="Responsible person" value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} hint="New complaints go to this person automatically.">
        <option value="">Nobody (the grievance cell assigns by hand)</option>
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </Select>
      <Checkbox
        className="sm:col-span-2"
        label="Sensitive category"
        hint="Always High priority. Use for ragging, harassment and similar issues."
        checked={form.isSensitive}
        onChange={(e) => setForm({ ...form, isSensitive: e.target.checked })}
      />
      <div className="sm:col-span-2">
        <button className="btn btn-primary" disabled={busy || form.name.trim().length < 2}>
          {busy ? "Adding…" : "Add category"}
        </button>
      </div>
    </form>
  );
}

// FR-24, BR-3: days allowed to resolve a complaint, by priority. Applies to new complaints.
function Deadlines() {
  const toast = useToast();
  const { data, error } = useApi("/sla-rules");
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState(null);
  const [busy, setBusy] = useState(false);
  const rules = form || data?.rules;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setSaveError(null);
    try {
      const body = Object.fromEntries(Object.entries(rules).map(([k, v]) => [k, Number(v)]));
      const d = await api("/sla-rules", { method: "PUT", body });
      setForm(d.rules);
      toast("Deadlines saved; they apply to complaints submitted from now on");
    } catch (err) {
      setErrors(err.fieldErrors?.() || {});
      setSaveError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="surface mt-6" aria-labelledby="dl-h">
      <h2 id="dl-h" className="panel-head">
        Deadlines
      </h2>
      <form className="p-5" onSubmit={submit} noValidate>
        <p className="mb-4 max-w-[75ch] text-sm text-ink-soft">Days allowed to resolve a complaint, counted from submission. A complaint still open after its deadline is escalated to the grievance cell at the next daily check, at 6:00 am.</p>
        <FormError error={error || saveError} />
        {!rules ? (
          <Loading />
        ) : (
          <>
            <div className="grid max-w-2xl gap-4 sm:grid-cols-3">
              {["HIGH", "MEDIUM", "LOW"].map((p) => (
                <TextField
                  key={p}
                  label={`${PRIORITY[p]} priority`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={60}
                  required
                  value={rules[p]}
                  error={errors[p]}
                  hint="days"
                  onChange={(e) => setForm({ ...rules, [p]: e.target.value })}
                />
              ))}
            </div>
            <p className="hint mt-4">High must be no longer than Medium, and Medium no longer than Low. Existing complaints keep their deadline.</p>
            <button className="btn btn-primary mt-4" disabled={busy}>
              {busy ? "Saving…" : "Save deadlines"}
            </button>
          </>
        )}
      </form>
    </section>
  );
}

export default function AdminCategories() {
  const toast = useToast();
  const { data, error, reload } = useApi("/categories");
  const admins = useApi("/users?role=ADMIN&active=true&pageSize=100");
  const [adding, setAdding] = useState(false);
  const [hiding, setHiding] = useState(null);
  const people = admins.data?.items || []; // grievance cell members (FR-21, FR-23)

  const save = async (c, body, message) => {
    try {
      await api(`/categories/${c.id}`, { method: "PATCH", body });
      toast(message);
      reload();
    } catch (err) {
      toast(err.message);
    }
  };

  return (
    <>
      <PageHeader title="Categories" lead="Each category decides who receives a new complaint and how fast it must be resolved.">
        <button type="button" className="btn btn-primary" aria-expanded={adding} onClick={() => setAdding((a) => !a)}>
          {adding ? "Close" : "Add category"}
        </button>
      </PageHeader>

      {adding && (
        <section className="surface drop-in mb-6" aria-labelledby="newcat-h">
          <h2 id="newcat-h" className="panel-head">
            New category
          </h2>
          <div className="p-5">
          <NewCategory
            people={people}
            onCreated={(c) => {
              toast(`Category ${c.name} added`);
              setAdding(false);
              reload();
            }}
          />
          </div>
        </section>
      )}

      {error && <FormError error={error} />}
      {!data ? (
        <Loading />
      ) : (
        <section className="surface overflow-hidden" aria-label="Categories">
        <div className="relative overflow-x-auto">
          <table className="ledger ledger-stack min-w-[50rem]">
            <thead>
              <tr>
                <th scope="col">Category</th>
                <th scope="col">Default priority</th>
                <th scope="col">Responsible person</th>
                <th scope="col">Shown to students</th>
              </tr>
            </thead>
            <tbody>
              {data.categories.map((c) => (
                <tr key={c.id} className={c.isActive ? "" : "opacity-70"}>
                  <td data-label="Category" className="max-w-xs">
                    <span className="flex items-center gap-2 font-semibold">
                      {c.name}
                      {c.isSensitive && (
                        <span className="rounded-[3px] bg-escalated-bg px-1.5 py-0.5 text-xs font-semibold text-escalated">Sensitive</span>
                      )}
                    </span>
                    {c.description && <span className="mt-0.5 block text-sm text-ink-soft">{c.description}</span>}
                  </td>
                  <td data-label="Default priority">
                    <label htmlFor={`pr-${c.id}`} className="sr-only">
                      Default priority for {c.name}
                    </label>
                    <select
                      id={`pr-${c.id}`}
                      className="input min-h-9 py-1.5 text-sm"
                      value={c.defaultPriority}
                      disabled={c.isSensitive}
                      title={c.isSensitive ? "Sensitive categories are always High" : undefined}
                      onChange={(e) => save(c, { defaultPriority: e.target.value }, `${c.name}: default priority ${PRIORITY[e.target.value]}`)}
                    >
                      {Object.entries(PRIORITY).map(([k, l]) => (
                        <option key={k} value={k}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td data-label="Responsible person">
                    <label htmlFor={`st-${c.id}`} className="sr-only">
                      Responsible person for {c.name}
                    </label>
                    <select
                      id={`st-${c.id}`}
                      className="input min-h-9 py-1.5 text-sm"
                      value={c.staff?.id || ""}
                      onChange={(e) => save(c, { staffId: e.target.value ? Number(e.target.value) : null }, `${c.name}: responsible person updated`)}
                    >
                      <option value="">Nobody (assign by hand)</option>
                      {people.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td data-label="Shown to students">
                    {c.isSensitive ? (
                      <span className="block max-w-[14rem] text-sm text-ink-soft">Always shown and always High, so students can always reach the grievance cell.</span>
                    ) : hiding === c.id ? (
                      <div className="max-w-[16rem] text-sm" role="status">
                        <p>Hide {c.name}? Students can no longer choose it. Complaints already filed keep it.</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setHiding(null);
                              save(c, { isActive: false }, `${c.name} hidden from the complaint form`);
                            }}
                          >
                            Yes, hide it
                          </button>
                          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setHiding(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span className="whitespace-nowrap">
                        <span className="mr-3 inline-block w-14 text-sm">{c.isActive ? "Shown" : "Hidden"}</span>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => (c.isActive ? setHiding(c.id) : save(c, { isActive: true }, `${c.name} shown on the complaint form`))}
                        >
                          {c.isActive ? "Hide" : "Show"}
                          <span className="sr-only"> {c.name} on the complaint form</span>
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </section>
      )}
      <Deadlines />
    </>
  );
}
