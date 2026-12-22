// Complaint detail for every role: progress, timeline, conversation and the actions the
// current user may take (FR-12 to FR-22). The server checks every action again.
import { useState } from "react";
import { Link, useParams } from "react-router";
import { api, downloadAttachment } from "../lib/api";
import { useApi } from "../lib/useApi";
import { useAuth } from "../lib/auth";
import { STATUS, PRIORITY, OPEN_STATUSES, nextStatuses, needsRemark, MIN_REMARK, fmtDate, fmtDateTime, dueText, fileSize, relative } from "../lib/format";
import { StatusBadge, StatusTrack, PriorityTag, AnonymousTag } from "../components/status";
import { TextArea, Select, TextField, FormError, Loading, EmptyState } from "../components/ui";
import Timeline from "../components/Timeline";
import { useToast } from "../components/Toast";

const REOPEN_DAYS = 7;

// A small form that posts one action and hands the updated complaint back.
function useAction(onDone) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const run = async (fn, message) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fn();
      onDone(res, message);
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run };
}

function ActionBlock({ title, children, defaultOpen = false }) {
  return (
    <details className="group border-t border-line first:border-t-0" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm font-semibold hover:bg-page [&::-webkit-details-marker]:hidden">
        {title}
        <svg className="flex-none text-ink-soft transition-transform duration-150 group-open:rotate-180" width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
          <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="details-in px-4 pb-4 pt-1">{children}</div>
    </details>
  );
}

function StatusForm({ c, role, onDone }) {
  const options = nextStatuses(c.status, role);
  const [status, setStatus] = useState(options[0] || "");
  const [remark, setRemark] = useState("");
  const [confirming, setConfirming] = useState(false);
  const { busy, error, run } = useAction(onDone);
  if (!options.length) return <p className="text-sm text-ink-soft">{c.status === "SUBMITTED"
          ? "Assign the complaint first; it then moves to Under review."
          : c.status === "ESCALATED"
            ? "Escalated complaints are handled by the grievance cell."
            : "No further status changes are possible."}</p>;
  const required = needsRemark(status);
  const short = required && remark.trim().length < MIN_REMARK;
  const rejecting = status === "REJECTED";
  const ACTION = { UNDER_REVIEW: "Move to Under review", IN_PROGRESS: "Move to In progress", RESOLVED: "Mark as resolved", REJECTED: "Reject complaint" };
  return (
    <form
      className="space-y-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (rejecting && !confirming) return setConfirming(true);
        const ok = await run(() => api(`/complaints/${c.code}/status`, { method: "PATCH", body: { status, remark: remark.trim() || undefined } }), `Status changed to ${STATUS[status].label}`);
        if (ok) setRemark("");
        setConfirming(false);
      }}
    >
      <FormError error={error} />
      <Select label="New status" required value={status} onChange={(e) => (setStatus(e.target.value), setConfirming(false))}>
        {options.map((s) => (
          <option key={s} value={s}>
            {STATUS[s].label}
          </option>
        ))}
      </Select>
      <TextArea
        label="Remark for the student"
        required={required}
        rows={4}
        value={remark}
        onChange={(e) => setRemark(e.target.value)}
        hint={required ? `Required: say what was done or why (${remark.trim().length}/${MIN_REMARK} characters minimum).` : "Shown on the student’s timeline."}
      />
      {confirming ? (
        <div className="rounded-[var(--radius-ui)] border border-danger/40 bg-danger-bg p-4" role="alert">
          <p className="text-sm">
            <strong>Reject this complaint?</strong> The student sees your remark, and a rejected complaint closes at once: it cannot be reopened.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn btn-danger" disabled={busy}>
              {busy ? "Rejecting…" : "Yes, reject it"}
            </button>
            <button type="button" className="btn btn-quiet" onClick={() => setConfirming(false)}>
              Keep it open
            </button>
          </div>
        </div>
      ) : (
        <button className={`btn w-full ${rejecting ? "btn-danger" : "btn-primary"}`} disabled={busy || short || !status}>
          {busy ? "Saving…" : ACTION[status] || "Update status"}
        </button>
      )}
    </form>
  );
}

function AssignForm({ c, onDone }) {
  const { data: admins } = useApi("/users?role=ADMIN&active=true&pageSize=100");
  const [staffId, setStaffId] = useState("");
  const { busy, error, run } = useAction(onDone);
  const people = admins?.items || []; // grievance cell members (FR-22)
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        const who = people.find((p) => String(p.id) === staffId);
        run(() => api(`/complaints/${c.code}/assign`, { method: "PATCH", body: { staffId: Number(staffId) } }), `Assigned to ${who?.name}`);
      }}
    >
      <FormError error={error} />
      <Select label="Assign to" required value={staffId} onChange={(e) => setStaffId(e.target.value)} hint={c.assignedTo ? `Now with ${c.assignedTo.name}.` : "Not assigned yet."}>
        <option value="">Choose a person</option>
        {people.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
            {p.department ? ` · ${p.department}` : ""}
          </option>
        ))}
      </Select>
      <button className="btn btn-secondary w-full" disabled={busy || !staffId}>
        {busy ? "Assigning…" : "Assign"}
      </button>
    </form>
  );
}

function PriorityForm({ c, role, onDone }) {
  const [priority, setPriority] = useState(role === "STUDENT" ? "HIGH" : c.priority);
  const [reason, setReason] = useState("");
  const { busy, error, run } = useAction(onDone);
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        run(() => api(`/complaints/${c.code}/priority`, { method: "PATCH", body: { priority, ...(reason.trim() && { reason: reason.trim() }) } }), `Priority set to ${PRIORITY[priority]}`);
      }}
    >
      <FormError error={error} />
      {role === "ADMIN" && (
        <Select label="Priority" required value={priority} onChange={(e) => setPriority(e.target.value)}>
          {Object.entries(PRIORITY).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </Select>
      )}
      <TextField
        label={role === "STUDENT" ? "Why is it urgent?" : "Reason"}
        required={role === "STUDENT"}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        hint="The deadline is recalculated from the date the complaint was raised."
      />
      <button className="btn btn-secondary w-full" disabled={busy || (role === "STUDENT" && reason.trim().length < 5)}>
        {role === "STUDENT" ? "Mark as urgent" : "Change priority"}
      </button>
    </form>
  );
}

function ReasonForm({ label, button, minLength = 0, required, onSubmit, busy, error, danger }) {
  const [text, setText] = useState("");
  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(text.trim());
      }}
    >
      <FormError error={error} />
      <TextArea label={label} required={required} rows={3} value={text} onChange={(e) => setText(e.target.value)} hint={minLength ? `At least ${minLength} characters.` : undefined} />
      <button className={`btn w-full ${danger ? "btn-secondary" : "btn-primary"}`} disabled={busy || text.trim().length < minLength}>
        {button}
      </button>
    </form>
  );
}

function StudentActions({ c, onDone }) {
  const withdraw = useAction(onDone);
  const reopen = useAction(onDone);
  const canWithdraw = ["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS"].includes(c.status);
  const canReopen = c.status === "RESOLVED" && !c.closedAt && c.resolvedAt && Date.now() - new Date(c.resolvedAt).getTime() < REOPEN_DAYS * 86400000;
  const canRaise = OPEN_STATUSES.includes(c.status) && c.priority !== "HIGH";
  if (!canWithdraw && !canReopen && !canRaise) return null;
  return (
    <section className="surface overflow-hidden" aria-labelledby="actions-h">
      <h2 id="actions-h" className="panel-head">
        Your options
      </h2>
      {canReopen && (
        <ActionBlock title="Problem not solved? Reopen" defaultOpen>
          <p className="hint mb-4">You can reopen until {fmtDate(new Date(new Date(c.resolvedAt).getTime() + REOPEN_DAYS * 86400000))}.</p>
          <ReasonForm
            label="What is still wrong?"
            required
            minLength={10}
            button="Reopen complaint"
            busy={reopen.busy}
            error={reopen.error}
            onSubmit={(reason) => reopen.run(() => api(`/complaints/${c.code}/reopen`, { method: "POST", body: { reason } }), "Complaint reopened")}
          />
        </ActionBlock>
      )}
      {canRaise && (
        <ActionBlock title="Mark as urgent">
          <PriorityForm c={c} role="STUDENT" onDone={onDone} />
        </ActionBlock>
      )}
      {canWithdraw && (
        <ActionBlock title="Withdraw complaint">
          <p className="hint mb-4">Withdraw it if the problem was solved another way. This cannot be undone.</p>
          <ReasonForm
            label="Reason"
            button="Withdraw complaint"
            danger
            busy={withdraw.busy}
            error={withdraw.error}
            onSubmit={(reason) => withdraw.run(() => api(`/complaints/${c.code}/withdraw`, { method: "POST", body: { reason: reason || undefined } }), "Complaint withdrawn")}
          />
        </ActionBlock>
      )}
    </section>
  );
}

// FR-14: the student rates a resolved complaint; everyone who can see the complaint sees the rating.
const RATING_WORDS = { 1: "Very poor", 2: "Poor", 3: "Fair", 4: "Good", 5: "Excellent" };

function RatingInput({ value, onChange }) {
  return (
    <fieldset>
      <legend className="label">How well was it handled?</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="group cursor-pointer">
            <input type="radio" name="rating" value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <span
              className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-ui)] border border-line-strong bg-panel font-semibold tabular transition-colors group-hover:border-brand peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
              aria-hidden="true"
            >
              {n}
            </span>
            <span className="sr-only">
              {n} out of 5, {RATING_WORDS[n]}
            </span>
          </label>
        ))}
      </div>
      <p className="hint mt-2" aria-live="polite">
        {value ? `${value} out of 5 · ${RATING_WORDS[value]}` : "1 is very poor, 5 is excellent."}
      </p>
    </fieldset>
  );
}

function RatingShown({ feedback, mine }) {
  return (
    <div>
      <p className="text-sm font-semibold">{mine ? "Your rating" : "Student's rating"}</p>
      <p className="mt-1">
        <span className="text-xl font-semibold tabular">{feedback.rating}</span> <span className="text-ink-soft">out of 5 · {RATING_WORDS[feedback.rating]}</span>
      </p>
      {feedback.comment && <p className="mt-2 rounded-[var(--radius-ui)] border border-line bg-page px-3 py-2 text-sm">“{feedback.comment}”</p>}
    </div>
  );
}

function Feedback({ c, role, onDone }) {
  const mine = role === "STUDENT";
  const canRate = mine && c.status === "RESOLVED" && !(c.feedback && c.closedAt);
  const [editing, setEditing] = useState(!c.feedback);
  const [rating, setRating] = useState(c.feedback?.rating || 0);
  const [comment, setComment] = useState(c.feedback?.comment || "");
  const action = useAction((res, msg) => (setEditing(false), onDone(res, msg)));

  if (!c.feedback && !canRate) return null;
  return (
    <section className="surface mt-6" aria-labelledby="fb-h">
      <h2 id="fb-h" className="panel-head">
        {mine ? "How did we do?" : "Feedback"}
      </h2>
      <div className="p-5">
      {canRate && editing ? (
        <form
          className="space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            action.run(() => api(`/complaints/${c.code}/feedback`, { method: "POST", body: { rating, comment: comment.trim() || undefined } }), "Thank you for your rating");
          }}
        >
          <p className="text-sm text-ink-soft">Your rating helps the grievance cell see which problems are handled well. The grievance cell sees it, together with your comment.</p>
          <FormError error={action.error} />
          <RatingInput value={rating} onChange={setRating} />
          <TextArea label="Anything to add?" rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} />
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-primary" disabled={!rating || action.busy}>
              {action.busy ? "Saving…" : c.feedback ? "Update rating" : "Submit rating"}
            </button>
            {c.feedback && (
              <button type="button" className="btn btn-quiet" onClick={() => setEditing(false)}>
                Cancel
              </button>
            )}
          </div>
        </form>
      ) : (
        <div>
          <RatingShown feedback={c.feedback} mine={mine} />
          {canRate && (
            <button type="button" className="link mt-5 text-sm" onClick={() => setEditing(true)}>
              Change your rating
            </button>
          )}
          {mine && c.closedAt && <p className="hint mt-4">The complaint is closed, so the rating is final.</p>}
        </div>
      )}
      </div>
    </section>
  );
}

// The grievance cell's actions on a complaint (FR-18, FR-19, FR-22, FR-34).
function AdminActions({ c, role, onDone }) {
  const sensitive = useAction((res, msg) => onDone(res, msg));
  const open = OPEN_STATUSES.includes(c.status);
  return (
    <section className="surface overflow-hidden" aria-labelledby="actions-h">
      <h2 id="actions-h" className="panel-head">
        Take action
      </h2>
      {open || nextStatuses(c.status, role).length ? (
        <>
          <ActionBlock title="Update status" defaultOpen>
            <StatusForm key={c.status} c={c} role={role} onDone={onDone} />
          </ActionBlock>
          {role === "ADMIN" && open && (
            <ActionBlock title={c.assignedTo ? "Reassign" : "Assign"} defaultOpen={!c.assignedTo}>
              <AssignForm c={c} onDone={onDone} />
            </ActionBlock>
          )}
          {role === "ADMIN" && open && (
            <ActionBlock title="Change priority">
              <PriorityForm c={c} role="ADMIN" onDone={onDone} />
            </ActionBlock>
          )}
          {open && !c.category.isSensitive && (
            <ActionBlock title="This is ragging or harassment">
              <p className="hint mb-4">
                Use this when the complaint describes ragging, harassment or bullying but was filed under another category. It moves to the grievance cell at High priority with a new deadline, and the student is told.
              </p>
              <ReasonForm
                label="What makes it ragging or harassment?"
                required
                minLength={5}
                button="Move to the grievance cell"
                busy={sensitive.busy}
                error={sensitive.error}
                onSubmit={(note) => sensitive.run(() => api(`/complaints/${c.code}/mark-sensitive`, { method: "POST", body: { note } }), "Moved to the grievance cell as ragging or harassment")}
              />
            </ActionBlock>
          )}
        </>
      ) : (
        <p className="px-4 py-4 text-sm text-ink-soft">This complaint is closed.</p>
      )}
    </section>
  );
}

function Conversation({ c, role, onAdded }) {
  const [body, setBody] = useState("");
  const [internal, setInternal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const canWrite = role !== "STUDENT" || OPEN_STATUSES.includes(c.status);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api(`/complaints/${c.code}/comments`, { method: "POST", body: { body: body.trim(), isInternal: internal } });
      setBody("");
      setInternal(false);
      onAdded(internal ? "Internal note added" : "Reply sent");
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section aria-labelledby="conv-h" className="surface mt-6">
      <h2 id="conv-h" className="panel-head">
        Conversation
      </h2>
      <div className="px-5 pb-5">
      {c.comments.length === 0 ? (
        <p className="py-5 text-sm text-ink-soft">No messages yet.</p>
      ) : (
        <ol className="divide-y divide-line">
          {c.comments.map((m) => (
            <li key={m.id} className={`py-4 ${m.isInternal ? "-mx-5 border-y border-dashed border-progress/40 bg-progress-bg px-5" : ""}`}>
              <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
                <span className="font-semibold">{m.author.name}</span>
                <span className="text-ink-soft">{m.author.role === "STUDENT" ? "Student" : m.author.role === "ADMIN" ? "Grievance cell" : "Former staff"}</span>
                <time className="text-ink-soft" dateTime={m.createdAt} title={fmtDateTime(m.createdAt)}>
                  {relative(m.createdAt)}
                </time>
                {m.isInternal && <span className="rounded-[3px] bg-panel px-1.5 py-0.5 text-xs font-semibold text-progress">Internal note · not visible to the student</span>}
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm">{m.body}</p>
            </li>
          ))}
        </ol>
      )}
      {canWrite && (
        <form onSubmit={submit} className="space-y-4 border-t border-line pt-4">
          <FormError error={error} />
          {role !== "STUDENT" && (
            <fieldset>
              <legend className="label">Who should see it?</legend>
              <div className="mt-1 inline-flex overflow-hidden rounded-[var(--radius-ui)] border border-line-strong bg-panel" role="radiogroup">
                {[
                  [false, "Reply to the student"],
                  [true, "Internal note"],
                ].map(([value, text]) => (
                  <label key={text} className={`cursor-pointer px-4 py-1.5 text-sm font-medium transition-colors duration-[var(--dur-colour)] has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-brand ${internal === value ? "bg-brand text-white" : "text-ink hover:bg-page"}`}>
                    <input type="radio" name="comment-mode" className="sr-only" checked={internal === value} onChange={() => setInternal(value)} />
                    {text}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <div className={internal ? "rounded-[var(--radius-ui)] border border-dashed border-progress/50 bg-progress-bg p-3" : ""}>
            <TextArea
              label={role === "STUDENT" ? "Add a message" : internal ? "Internal note" : "Reply to the student"}
              required
              rows={3}
              maxLength={2000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              hint={role === "STUDENT" ? undefined : internal ? "Only the grievance cell can see this. The student never sees it." : "The student sees this reply and gets a notification."}
            />
          </div>
          <div className="flex justify-end">
            <button className="btn btn-primary" disabled={busy || !body.trim()}>
              {busy ? "Sending…" : role === "STUDENT" ? "Send" : internal ? "Save internal note" : "Send to the student"}
            </button>
          </div>
        </form>
      )}
      </div>
    </section>
  );
}

function Detail({ label, children }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] gap-3 border-t border-line px-4 py-2.5 text-sm first:border-t-0">
      <dt className="text-ink-soft">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

export default function ComplaintDetail() {
  const { code } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const { data, error, loading, setData, reload } = useApi(`/complaints/${code}`);

  if (loading && !data) return <Loading />;
  if (error)
    return error.status === 404 ? (
      <EmptyState title="Complaint not found" action={<Link to="/app/complaints" className="btn btn-secondary">Back to complaints</Link>}>
        Check the tracking ID. Students can open only the complaints they raised.
      </EmptyState>
    ) : (
      <FormError error={error} />
    );

  const c = data.complaint;
  const onDone = (res, message) => {
    if (res?.complaint) setData(res);
    else reload();
    if (message) toast(message);
  };

  return (
    <article>
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to="/app/complaints" className="link">
          {user.role === "STUDENT" ? "My complaints" : "Complaints"}
        </Link>
        <span className="mx-1.5 text-ink-soft" aria-hidden="true">
          /
        </span>
        <span className="code-tag text-ink-soft">{c.code}</span>
      </nav>
      <header className="mt-3 flex flex-col gap-3 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1>{c.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {c.isAnonymous && <AnonymousTag />}
          <StatusBadge status={c.status} />
          <PriorityTag priority={c.priority} />
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
        <section className="surface min-w-0 lg:col-span-8" aria-labelledby="progress-h">
          <h2 id="progress-h" className="panel-head">
            Progress
          </h2>
          <div className="p-5">
            <StatusTrack status={c.status} timeline={c.timeline} />
            {c.status === "ESCALATED" && (
              <div className="mt-4 rounded-[var(--radius-ui)] border border-escalated/30 bg-escalated-bg px-4 py-3 text-sm">
                <p className="font-semibold text-escalated">The grievance cell has taken this complaint over.</p>
                <p className="mt-1">
                  {user.role === "STUDENT"
                    ? "Its deadline passed, so the college's grievance cell now handles it. They will assign it to someone or deal with it themselves, and you will get a notification and an email when anything changes. You do not need to do anything."
                    : "Its deadline passed, so it went to the grievance cell. The grievance cell assigns it again or deals with it, with a new deadline."}
                </p>
              </div>
            )}
          </div>
        </section>
        <aside className="space-y-6 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
          <section className="surface overflow-hidden" aria-labelledby="details-h">
          <h2 id="details-h" className="panel-head">
            Complaint details
          </h2>
          <dl>
            <Detail label="Category">{c.category.name}</Detail>
            <Detail label="Priority">
              {PRIORITY[c.priority]}
              {c.priorityReason && <span className="block text-ink-soft">“{c.priorityReason}”</span>}
            </Detail>
            <Detail label="Raised by">
              {c.isAnonymous && user.role === "STUDENT" ? (
                <>
                  You, anonymously
                  <span className="block text-ink-soft">The grievance cell sees “Anonymous student”, never your name, roll number or email.</span>
                </>
              ) : (
                c.student?.name
              )}
            </Detail>
            <Detail label="With">{c.assignedTo?.name || "Not assigned yet"}</Detail>
            <Detail label="Location">{c.location || "—"}</Detail>
            <Detail label="Raised on">{fmtDateTime(c.createdAt)}</Detail>
            <Detail label="Deadline">
              {fmtDate(c.dueAt)}
              {dueText(c) && <span className={`block ${c.isOverdue ? "font-semibold text-danger" : "text-ink-soft"}`}>{dueText(c)}</span>}
            </Detail>
            {c.reopenCount > 0 && <Detail label="Reopened">{c.reopenCount} times</Detail>}
          </dl>
          </section>
          {user.role === "STUDENT" ? <StudentActions c={c} onDone={onDone} /> : <AdminActions c={c} role={user.role} onDone={onDone} />}
        </aside>

        <div className="min-w-0 lg:col-span-8 [&>*:first-child]:mt-0">
          <Feedback key={`${c.status}-${c.feedback?.rating ?? "none"}`} c={c} role={user.role} onDone={onDone} />

          <section className="surface mt-6" aria-labelledby="desc-h">
            <h2 id="desc-h" className="panel-head">
              Description
            </h2>
            <div className="p-5">
              <p className="max-w-[75ch] whitespace-pre-line">{c.description}</p>
              {c.attachments.length > 0 && (
                <ul className="mt-5 divide-y divide-line border-y border-line" aria-label="Attachments">
                  {c.attachments.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                      <span className="min-w-0 truncate">
                        {a.fileName} <span className="text-ink-soft">· {fileSize(a.sizeBytes)}</span>
                      </span>
                      <button type="button" className="link flex-none" onClick={() => downloadAttachment(a.id, a.fileName).catch((e) => toast(e.message))}>
                        Download<span className="sr-only"> {a.fileName}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="surface mt-6" aria-labelledby="tl-h">
            <h2 id="tl-h" className="panel-head">
              Timeline
            </h2>
            <div className="p-5">
              <Timeline items={c.timeline} />
            </div>
          </section>

          <Conversation c={c} role={user.role} onAdded={(msg) => (reload(), toast(msg))} />
        </div>
      </div>
    </article>
  );
}
