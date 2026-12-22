// Vertical status history (FR-12). The newest entry is marked with a filled blue dot.
import { STATUS, fmtDateTime } from "../lib/format";

export default function Timeline({ items }) {
  const list = [...items].reverse();
  return (
    <ol className="relative ml-1.5 border-l border-line-strong">
      {list.map((t, i) => (
        <li key={`${t.at}-${i}`} className="relative pb-5 pl-6 last:pb-0">
          <span
            className={`absolute -left-[6px] top-1.5 h-[11px] w-[11px] rounded-full border-2 ${i === 0 ? "border-brand bg-brand" : "border-line-strong bg-panel"}`}
            aria-hidden="true"
          />
          <p className="font-semibold">
            {t.from && t.from === t.to ? "Moved to the grievance cell" : STATUS[t.to]?.label || t.to}
            {i === 0 && <span className="sr-only"> (latest)</span>}
          </p>
          <p className="text-sm text-ink-soft">
            <time dateTime={t.at}>{fmtDateTime(t.at)}</time> · {t.by.name}
          </p>
          {t.remark && <p className="mt-1.5 rounded-[var(--radius-ui)] border border-line bg-page px-3 py-2 text-sm">{t.remark}</p>}
        </li>
      ))}
    </ol>
  );
}
