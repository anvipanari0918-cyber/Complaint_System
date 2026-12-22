// Form controls and small building blocks. Every control has a visible label, a hint and an
// error linked with aria-describedby, so screen readers read them together.
import { useId } from "react";
import { Link } from "react-router";

function describedBy(id, hint, error) {
  return [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(" ") || undefined;
}

// "plain" hides the required/optional marker (used for filters, which are never required).
function FieldFrame({ id, label, hint, error, required, plain, children, className = "" }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {plain ? null : required ? <span className="sr-only"> (required)</span> : <span className="ml-1.5 font-normal text-ink-soft">optional</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="hint mt-1.5">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="field-error mt-1.5" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({ label, hint, error, required, plain, className, ...props }) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} required={required} plain={plain} className={className}>
      <input id={id} className="input" required={required} aria-invalid={error ? "true" : undefined} aria-describedby={describedBy(id, hint, error)} {...props} />
    </FieldFrame>
  );
}

export function TextArea({ label, hint, error, required, plain, className, ...props }) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} required={required} plain={plain} className={className}>
      <textarea id={id} className="input" required={required} aria-invalid={error ? "true" : undefined} aria-describedby={describedBy(id, hint, error)} {...props} />
    </FieldFrame>
  );
}

export function Select({ label, hint, error, required, plain, className, children, ...props }) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error} required={required} plain={plain} className={className}>
      <select id={id} className="input" required={required} aria-invalid={error ? "true" : undefined} aria-describedby={describedBy(id, hint, error)} {...props}>
        {children}
      </select>
    </FieldFrame>
  );
}

export function Checkbox({ label, hint, className = "", ...props }) {
  const id = useId();
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <input id={id} type="checkbox" className="check" aria-describedby={hint ? `${id}-hint` : undefined} {...props} />
      <div>
        <label htmlFor={id} className="cursor-pointer font-semibold">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="hint mt-0.5">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

export function FormError({ error }) {
  if (!error) return null;
  return (
    <div role="alert" className="rounded-[var(--radius-ui)] border border-danger/40 bg-danger-bg px-4 py-2.5 text-sm text-danger">
      <p>{error.message || String(error)}</p>
    </div>
  );
}

// Page title row: title and an optional one-line description on the left, actions on the right.
export function PageHeader({ title, children, lead }) {
  return (
    <header className="mb-6 flex flex-col gap-3 border-b border-line pb-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <h1>{title}</h1>
        {lead && <p className="mt-1 text-sm text-ink-soft">{lead}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="surface-quiet px-6 py-10 text-center">
      <h2>{title}</h2>
      {children && <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loading({ label = "Loading" }) {
  return (
    <p className="py-10 text-center text-sm text-ink-soft" role="status">
      {label}…
    </p>
  );
}

export function ButtonLink({ to, variant = "primary", className = "", children, ...props }) {
  return (
    <Link to={to} className={`btn btn-${variant} ${className}`} {...props}>
      {children}
    </Link>
  );
}

export function Pagination({ page, pageSize, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav className="mt-4 flex items-center justify-between gap-4" aria-label="Pages">
      <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </button>
      <p className="text-sm text-ink-soft tabular">
        Page {page} of {pages}
      </p>
      <button className="btn btn-secondary btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        Next
      </button>
    </nav>
  );
}
