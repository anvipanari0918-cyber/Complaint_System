// Complaint form (FR-6 to FR-10). On success, shows the tracking ID like a courier receipt.
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { api } from "../../lib/api";
import { useApi } from "../../lib/useApi";
import { fileSize } from "../../lib/format";
import { TextField, TextArea, Select, Checkbox, FormError, PageHeader, Loading } from "../../components/ui";
import { StatusBadge, StatusTrack, AnonymousTag } from "../../components/status";
import { useToast } from "../../components/Toast";

const MAX_FILES = 3;
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "application/pdf"];
const EMPTY = { categoryId: "", title: "", description: "", location: "", isAnonymous: false, urgent: false, priorityReason: "" };

function Receipt({ complaint, onAnother }) {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(complaint.code);
      toast("Tracking ID copied");
    } catch {
      toast("Copy failed; select the ID and copy it");
    }
  };
  return (
    <div className="page-in mx-auto max-w-3xl space-y-4">
      <p className="rounded-[var(--radius-ui)] border border-success/30 bg-success-bg px-4 py-3 text-sm font-semibold text-success" role="status">
        Your complaint has been submitted and recorded.
      </p>
      <div className="surface">
        <div className="panel-head">
          <h1 className="text-lg">Complaint submitted</h1>
        </div>
        <div className="p-5">
        <p className="text-sm text-ink-soft">Your tracking ID</p>
        <p className="code-tag mt-0.5 text-2xl" id="tracking-id">
          {complaint.code}
        </p>
        <button type="button" className="link mt-1 text-sm" onClick={copy} aria-describedby="tracking-id">
          Copy tracking ID
        </button>
        <div className="mt-5 max-w-md">
          <StatusTrack status={complaint.status} timeline={complaint.timeline} />
        </div>
        {complaint.isAnonymous && (
          <p className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <AnonymousTag /> The grievance cell will see “Anonymous student”, never your name.
          </p>
        )}
        <p className="mt-5 text-sm text-ink-soft">
          {complaint.assignedTo
            ? `It has been sent to ${complaint.assignedTo.name}. You will be notified when the status changes.`
            : "The grievance cell will assign it to the right person. You will be notified when the status changes."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/app/complaints/${complaint.code}`} className="btn btn-primary">
            Track this complaint
          </Link>
          <button type="button" className="btn btn-secondary" onClick={onAnother}>
            Raise another
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}

export default function NewComplaint() {
  const { data } = useApi("/categories");
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState(null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const [aboutRagging, setAboutRagging] = useState(null); // null until answered, then "yes" or "no"
  const fileInput = useRef(null);
  const summary = useRef(null);

  const categories = data?.categories || [];
  const category = useMemo(() => categories.find((c) => String(c.id) === String(form.categoryId)), [categories, form.categoryId]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const sensitiveCategory = categories.find((c) => c.isSensitive);
  // FR-34 / BR-4: ask about ragging first, so a sensitive complaint is not filed under another category.
  const answerRagging = (answer) => {
    setAboutRagging(answer);
    if (answer === "yes" && sensitiveCategory) setForm((f) => ({ ...f, categoryId: String(sensitiveCategory.id), isAnonymous: true, urgent: false }));
    if (answer === "no" && category?.isSensitive) setForm((f) => ({ ...f, categoryId: "" }));
  };
  const chooseCategory = (e) => {
    const picked = categories.find((c) => String(c.id) === e.target.value);
    if (picked?.isSensitive) answerRagging("yes");
    else setForm({ ...form, categoryId: e.target.value });
  };
  // After a failed submit, move to the list of problems so it is seen (on a phone it is far above the button).
  const showProblems = () =>
    requestAnimationFrame(() => {
      summary.current?.focus({ preventScroll: true });
      summary.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  const goToField = (field) => (e) => {
    e.preventDefault();
    const el = document.querySelector(`#f-${field} input, #f-${field} select, #f-${field} textarea`);
    el?.focus();
  };

  const addFiles = (list) => {
    setFileError(null);
    const next = [...files];
    for (const f of list) {
      if (!TYPES.includes(f.type)) {
        setFileError(`${f.name}: only JPG, PNG and PDF files can be attached.`);
        continue;
      }
      if (f.size > MAX_BYTES) {
        setFileError(`${f.name} is larger than 5 MB.`);
        continue;
      }
      if (next.length >= MAX_FILES) {
        setFileError("You can attach up to 3 files.");
        break;
      }
      next.push(f);
    }
    setFiles(next);
    if (fileInput.current) fileInput.current.value = "";
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const local = {};
    if (!form.categoryId) local.categoryId = "Choose a category";
    if (form.title.trim().length < 5) local.title = "Title must be at least 5 characters";
    if (form.description.trim().length < 20) local.description = "Describe the problem in at least 20 characters";
    if (form.urgent && !category?.isSensitive && !form.priorityReason.trim()) local.priorityReason = "Say why it is urgent";
    if (Object.keys(local).length) {
      setError(null);
      setErrors(local);
      showProblems();
      return;
    }
    setBusy(true);
    setError(null);
    setErrors({});
    const fd = new FormData();
    for (const [k, v] of Object.entries(form)) {
      if (k === "priorityReason" && !form.urgent) continue;
      fd.append(k, typeof v === "boolean" ? String(v) : v);
    }
    files.forEach((f) => fd.append("attachments", f));
    try {
      const res = await api("/complaints", { method: "POST", form: fd });
      setCreated(res.complaint);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setErrors(err.fieldErrors?.() || {});
      setError(err);
      showProblems();
    } finally {
      setBusy(false);
    }
  };

  if (created)
    return (
      <Receipt
        complaint={created}
        onAnother={() => {
          setCreated(null);
          setForm(EMPTY);
          setFiles([]);
          setAboutRagging(null);
        }}
      />
    );
  if (!data) return <Loading />;

  return (
    <>
      <PageHeader title="Raise a complaint" lead="Describe what happened, where and since when. Clear complaints are resolved faster." />
      <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-12">
        <div className="surface space-y-5 p-5 md:p-6 lg:col-span-8">
          <div ref={summary} tabIndex={-1} className="outline-none">
            {Object.keys(errors).length > 0 ? (
              <div role="alert" className="rounded-[var(--radius-ui)] border border-danger/40 bg-danger-bg px-4 py-3 text-sm">
                <p className="font-semibold">Please fix {Object.keys(errors).length === 1 ? "this" : "these"} before submitting:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {Object.entries(errors).map(([field, message]) => (
                    <li key={field}>
                      <a href={`#f-${field}`} className="link" onClick={goToField(field)}>
                        {message}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <FormError error={error} />
            )}
          </div>
          {sensitiveCategory && (
            <fieldset>
              <legend className="label">Is this about ragging, harassment or bullying?</legend>
              <div className="mt-2 flex flex-wrap gap-3">
                {[
                  ["yes", "Yes"],
                  ["no", "No, something else"],
                ].map(([value, text]) => (
                  <label
                    key={value}
                    className={`cursor-pointer rounded-[var(--radius-ui)] border px-4 py-2 text-sm font-medium transition-colors duration-[var(--dur-colour)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                      (value === "yes" ? category?.isSensitive : aboutRagging === "no" && !category?.isSensitive) ? "border-brand bg-brand text-white" : "border-line-strong bg-panel text-ink"
                    }`}
                  >
                    <input type="radio" name="about-ragging" value={value} className="sr-only" checked={value === "yes" ? !!category?.isSensitive : aboutRagging === "no" && !category?.isSensitive} onChange={() => answerRagging(value)} />
                    {text}
                  </label>
                ))}
              </div>
              <p className="hint mt-1.5">These complaints are marked High priority and every grievance cell member can see them.</p>
            </fieldset>
          )}
          <div id="f-categoryId">
          <Select label="Category" required value={form.categoryId} onChange={chooseCategory} error={errors.categoryId} hint={category?.description}>
            <option value="">Choose a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          </div>
          {category?.isSensitive && (
            <div className="rounded-[var(--radius-ui)] border border-escalated/30 bg-escalated-bg px-4 py-3 text-sm" role="note">
              <p className="font-semibold text-escalated">This goes straight to the grievance cell at High priority.</p>
              <Checkbox
                className="mt-3"
                label="Raise anonymously"
                checked={form.isAnonymous}
                onChange={set("isAnonymous")}
                hint="Ticked for you. The grievance cell will see “Anonymous student”. Untick it if you want them to be able to contact you by name."
              />
            </div>
          )}
          <div id="f-title">
            <TextField
              label="Title"
              required
              maxLength={150}
              value={form.title}
              onChange={set("title")}
              error={errors.title}
              placeholder={category?.isSensitive ? "A short summary; you can add detail below" : "e.g. No water on the 2nd floor of hostel block B"}
            />
          </div>
          <div id="f-description">
          <TextArea
            label="Description"
            required
            rows={7}
            maxLength={5000}
            value={form.description}
            onChange={set("description")}
            error={errors.description}
            hint={`${form.description.trim().length} characters · at least 20`}
          />
          </div>
          <TextField label="Location" maxLength={150} value={form.location} onChange={set("location")} error={errors.location} placeholder="Building, floor or room" />

          <fieldset>
            <legend className="label">
              Attachments <span className="ml-1.5 font-normal text-ink-soft">optional</span>
            </legend>
            <p className="hint mb-3" id="files-hint">
              Up to 3 photos or documents (JPG, PNG or PDF), 5 MB each.
            </p>
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addFiles([...e.dataTransfer.files]);
              }}
              className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[var(--radius-ui)] border border-dashed border-line-strong bg-page px-6 py-6 text-center transition-colors hover:border-brand hover:bg-brand-tint focus-within:outline-2 focus-within:outline-brand">
              <span className="font-semibold text-brand">Choose files</span>
              <span className="text-sm text-ink-soft">or drop them here</span>
              <input
                ref={fileInput}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                className="sr-only"
                aria-describedby="files-hint"
                onChange={(e) => addFiles([...e.target.files])}
                disabled={files.length >= MAX_FILES}
              />
            </label>
            {fileError && (
              <p className="field-error mt-2" role="alert">
                {fileError}
              </p>
            )}
            {files.length > 0 && (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                    <span className="min-w-0 truncate">
                      {f.name} <span className="text-ink-soft">· {fileSize(f.size)}</span>
                    </span>
                    <button type="button" className="link flex-none" onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                      Remove<span className="sr-only"> {f.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>
        </div>

        <aside className="lg:col-span-4">
          <div className="surface space-y-5 p-5 lg:sticky lg:top-32">
            {!category?.isSensitive && (
              <Checkbox
                label="Raise anonymously"
                checked={form.isAnonymous}
                onChange={set("isAnonymous")}
                hint="The grievance cell will see “Anonymous student” instead of your name. You can still track it."
              />
            )}
            {category?.isSensitive && <p className="text-sm text-ink-soft">Anonymity is set in the grievance cell note under the category.</p>}
            {!category?.isSensitive && (
              <div className="border-t border-line pt-5">
                <Checkbox label="This is urgent" checked={form.urgent} onChange={set("urgent")} hint="Urgent complaints get a 2-day deadline. Say why." />
                {form.urgent && (
                  <div id="f-priorityReason">
                  <TextField
                    className="mt-4"
                    label="Why is it urgent?"
                    required
                    maxLength={255}
                    value={form.priorityReason}
                    onChange={set("priorityReason")}
                    error={errors.priorityReason}
                  />
                  </div>
                )}
              </div>
            )}
            <div className="border-t border-line pt-5">
              <button className="btn btn-primary w-full" aria-disabled={busy || undefined}>
                {busy ? "Submitting…" : "Submit complaint"}
              </button>
              <p className="hint mt-3 text-center">You will get a tracking ID straight away.</p>
            </div>
          </div>
        </aside>
      </form>
    </>
  );
}
