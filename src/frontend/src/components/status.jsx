// Status and priority markers. Every marker has a text label; shape differs per status,
// so the meaning never depends on colour alone.
import { STATUS, PRIORITY } from "../lib/format";

function Marker({ status }) {
  const ink = "currentColor";
  const common = { width: 10, height: 10, viewBox: "0 0 10 10", "aria-hidden": true, className: "flex-none" };
  switch (status) {
    case "SUBMITTED":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4" fill="none" stroke={ink} strokeWidth="1.3" />
        </svg>
      );
    case "UNDER_REVIEW":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4" fill="none" stroke={ink} strokeWidth="1.3" />
          <path d="M5 1a4 4 0 0 1 0 8Z" fill={ink} />
        </svg>
      );
    case "IN_PROGRESS":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4" fill="none" stroke={ink} strokeWidth="1.3" />
          <path d="M5 1a4 4 0 1 1-4 4h4Z" fill={ink} />
        </svg>
      );
    case "ESCALATED":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4.5" fill={ink} />
        </svg>
      );
    case "RESOLVED":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4.5" fill={ink} />
          <path d="M3 5.2 4.4 6.6 7.2 3.6" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "REJECTED":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4" fill="none" stroke={ink} strokeWidth="1.3" />
          <path d="M2.3 7.7 7.7 2.3" stroke={ink} strokeWidth="1.3" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4" fill="none" stroke={ink} strokeWidth="1.3" strokeDasharray="2 1.6" />
        </svg>
      );
  }
}

// Status colours: each status is a light tint with dark text of the same hue (5.5:1 or better) and keeps
// its own mark, so the meaning never depends on colour alone. Submitted and Withdrawn share grey but
// differ in mark (outline circle, dashed circle) and label.
const BADGE = {
  SUBMITTED: "bg-neutral-bg text-neutral",
  UNDER_REVIEW: "bg-info-bg text-info",
  IN_PROGRESS: "bg-progress-bg text-progress",
  ESCALATED: "bg-escalated-bg text-escalated",
  RESOLVED: "bg-success-bg text-success",
  REJECTED: "bg-danger-bg text-danger",
  WITHDRAWN: "bg-neutral-bg text-neutral",
};

export function StatusBadge({ status, size = "md" }) {
  const s = STATUS[status] || { label: status };
  const cls = [
    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] font-semibold",
    size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-0.5 text-[0.8125rem]",
    BADGE[status] || "bg-neutral-bg text-neutral",
  ].join(" ");
  return (
    <span className={cls} title={s.hint}>
      <Marker status={status} />
      {s.label}
    </span>
  );
}

// Shown wherever an anonymous complaint appears, so the student can see their choice was kept (BR-5).
export function AnonymousTag() {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[3px] border border-line-strong bg-panel px-2 py-0.5 text-xs font-semibold">
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="7" width="10" height="7" rx="1.5" />
        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
      </svg>
      Anonymous
    </span>
  );
}

export function PriorityTag({ priority }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm whitespace-nowrap">
      {priority === "HIGH" ? <span className="inline-block h-2 w-2 rounded-full bg-danger" aria-hidden="true" /> : <span className="inline-block h-2 w-2 rounded-full border border-ink-soft" aria-hidden="true" />}
      <span className={priority === "HIGH" ? "font-semibold text-danger" : priority === "LOW" ? "text-ink-soft" : ""}>{PRIORITY[priority]}</span>
      <span className="sr-only"> priority</span>
    </span>
  );
}

// Four-step track: Submitted → Under review → In progress → Resolved. Completed stages are blue with a
// tick, the current stage is a blue ring with a dot (orange when escalated), later stages are outlined.
const STEPS = ["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED"];

function StepNode({ state, status }) {
  const base = "relative z-10 grid h-6 w-6 flex-none place-items-center rounded-full";
  if (state === "done" || (state === "current" && status === "RESOLVED"))
    return (
      <span className={`${base} bg-brand`}>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 6.3 5 8.6l4.5-5" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    );
  if (state === "current")
    return (
      <span className={`${base} border-2 bg-panel ${status === "ESCALATED" ? "border-escalated" : "border-brand"}`}>
        <span className={`h-2 w-2 rounded-full ${status === "ESCALATED" ? "bg-escalated" : "bg-brand"}`} />
      </span>
    );
  if (state === "ended")
    return (
      <span className={`${base} border ${status === "REJECTED" ? "border-danger bg-danger-bg text-danger" : "border-neutral bg-neutral-bg text-neutral"}`}>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2.5 2.5l5 5M7.5 2.5l-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </span>
    );
  return <span className={`${base} border-2 border-line bg-panel`} />;
}

// Steps are marked done only if the complaint really reached them (from its timeline, when given).
// Escalation is not a step: it is a handover, shown on the last step the complaint reached.
function trackPosition(status, timeline) {
  const ORDER = { SUBMITTED: 0, UNDER_REVIEW: 1, IN_PROGRESS: 2, RESOLVED: 3 };
  if (status !== "ESCALATED") return ORDER[status];
  if (!timeline) return 1;
  const lastEscalation = timeline.map((t) => t.to).lastIndexOf("ESCALATED");
  const before = timeline.slice(0, lastEscalation === -1 ? timeline.length : lastEscalation);
  const step = [...before].reverse().find((t) => t.to in ORDER);
  return step ? ORDER[step.to] : 0;
}

export function StatusTrack({ status, timeline }) {
  const ended = status === "REJECTED" || status === "WITHDRAWN";
  const escalated = status === "ESCALATED";
  const idx = trackPosition(status, timeline);
  const reached = timeline ? new Set(timeline.map((t) => t.to)) : null;
  const wasReached = (i) => i === idx || !reached || reached.has(STEPS[i]);
  return (
    <ol className="grid grid-cols-4" aria-label="Progress">
      {STEPS.map((step, i) => {
        const done = !ended && idx !== undefined && i <= idx && wasReached(i);
        const current = !ended && i === idx;
        const label = i === 3 && ended ? STATUS[status].label : STATUS[step].label;
        const state = current ? "current" : done ? "done" : i === 3 && ended ? "ended" : "todo";
        const lineDone = !ended && idx !== undefined && i + 1 <= idx && wasReached(i + 1);
        return (
          <li key={step} className="relative min-w-0" aria-current={current ? "step" : undefined}>
            {i < STEPS.length - 1 && (
              <span className={`absolute left-6 right-0 top-[11px] h-0.5 ${lineDone ? "bg-brand" : "bg-line"}`} aria-hidden="true" />
            )}
            <StepNode state={state} status={status} />
            <span className={`mt-2 block hyphens-auto break-words pr-0.5 text-xs leading-snug ${current ? "font-semibold text-ink" : done ? "text-ink" : "text-ink-soft"}`}>
              {label}
              {current && escalated && <span className="mt-0.5 block font-semibold text-escalated">Escalated to the grievance cell</span>}
              {done && !current && <span className="sr-only"> (done)</span>}
              {current && <span className="sr-only"> (current{escalated ? ", escalated" : ""})</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
