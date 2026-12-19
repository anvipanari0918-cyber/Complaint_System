// Vertical status history (FR-12). The newest entry is marked with a tangerine dot.
import { STATUS, fmtDateTime } from "../lib/format";

export default function Timeline({ items }) {
  const list = [...items].reverse();
  return (
    <ol className="relative ml-1.5 border-l border-navy/30">
      {list.map((t, i) => (
        <li key={`${t.at}-${i}`} className="relative pb-7 pl-7 last:pb-0">
          <span
            className={`absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full border ${i === 0 ? "border-navy bg-tangerine" : "border-line-strong bg-paper"}`}
            aria-hidden="true"
          />
          <p className="font-semibold">
            {t.from && t.from === t.to ? "Moved to the grievance cell" : STATUS[t.to]?.label || t.to}
            {i === 0 && <span className="sr-only"> (latest)</span>}
          </p>
          <p className="text-sm text-navy-soft">
            <time dateTime={t.at}>{fmtDateTime(t.at)}</time> · {t.by.name}
          </p>
          {t.remark && <p className="mt-2 border-l-2 border-navy/25 pl-3 font-display text-[1.05rem] italic leading-snug">“{t.remark}”</p>}
        </li>
      ))}
    </ol>
  );
}
