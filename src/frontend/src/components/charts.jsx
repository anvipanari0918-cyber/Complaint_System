// Charts for reports (FR-30, FR-33). Plain HTML and CSS, no chart library:
// thin bars (16px) with a rounded data end, a square end on the baseline, values at the tip,
// hairline grid, one hover/focus tooltip per mark, and a table view under every chart so no
// value depends on hover or colour. Colours: chart-1 for a single series; chart-1 and chart-2
// for the two-series monthly chart (validated pair, see index.css).
import { useId, useRef, useState } from "react";

// Round axis steps: 1, 2 or 5 times a power of ten, at most `count` steps.
export function niceMax(max, count = 4) {
  if (max <= 0) return { top: 1, step: 1 };
  const raw = max / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw);
  const whole = Math.max(1, Math.round(step));
  return { top: Math.ceil(max / whole) * whole, step: whole };
}

function useTooltip() {
  const box = useRef(null);
  const [tip, setTip] = useState(null);
  const show = (e, content) => {
    const r = box.current.getBoundingClientRect();
    const t = e.currentTarget.getBoundingClientRect();
    const x = e.clientX && e.type.startsWith("pointer") ? e.clientX - r.left : t.left - r.left + t.width / 2;
    const y = t.top - r.top;
    setTip({ x: Math.min(Math.max(x, 80), r.width - 80), y, content });
  };
  const hide = () => setTip(null);
  const layer = tip && (
    <div
      className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-[var(--radius-ui)] border border-line-strong bg-paper px-3 py-2 text-sm shadow-[var(--shadow-soft)]"
      style={{ left: tip.x, top: tip.y - 8 }}
      aria-hidden="true"
    >
      {tip.content}
    </div>
  );
  return { box, show, hide, layer };
}

// Tooltip rows: the value leads, the name follows; a short line keys the series.
function TipRow({ color, value, label }) {
  return (
    <p className="flex items-center gap-2 whitespace-nowrap">
      {color && <span className="inline-block h-0.5 w-3 rounded-full" style={{ background: color }} />}
      <strong className="tabular">{value}</strong>
      <span className="text-navy-soft">{label}</span>
    </p>
  );
}

export function TableView({ caption, columns, rows }) {
  return (
    <details className="group mt-5 text-sm">
      <summary className="link inline-flex cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Show as a table</span>
        <span className="hidden group-open:inline">Hide the table</span>
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="ledger">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c, i) => (
                <th key={c} scope="col" className={i ? "text-right" : ""}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]}>
                {r.map((v, i) =>
                  i ? (
                    <td key={i} className="text-right tabular">
                      {v}
                    </td>
                  ) : (
                    <th key={i} scope="row">
                      {v}
                    </th>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

// Horizontal bars, one per row, sharing one baseline. `items`: [{ key, label, value, tip? }].
// `tip` is extra tooltip lines ([{ value, label }]).
export function BarList({ items, caption, format = (v) => v, valueLabel = "Complaints", table }) {
  const { box, show, hide, layer } = useTooltip();
  const { top } = niceMax(Math.max(...items.map((i) => i.value), 0));
  return (
    <figure className="m-0">
      <div ref={box} className="relative">
        <ul className="space-y-3" aria-label={caption}>
          {items.map((it) => {
            const pct = (it.value / top) * 100;
            const content = (
              <>
                <p className="mb-1 font-semibold">{it.label}</p>
                <TipRow value={format(it.value)} label={valueLabel.toLowerCase()} />
                {(it.tip || []).map((t) => (
                  <TipRow key={t.label} value={t.value} label={t.label} />
                ))}
              </>
            );
            return (
              <li
                key={it.key}
                tabIndex={0}
                aria-label={`${it.label}: ${format(it.value)}${(it.tip || []).map((t) => `, ${t.label} ${t.value}`).join("")}`}
                className="group grid grid-cols-[minmax(6rem,11rem)_1fr] items-center gap-4 rounded-[4px] py-1 outline-offset-4 sm:grid-cols-[minmax(8rem,13rem)_1fr]"
                onPointerMove={(e) => show(e, content)}
                onPointerLeave={hide}
                onFocus={(e) => show(e, content)}
                onBlur={hide}
              >
                <span className="truncate text-sm" title={it.label}>
                  {it.label}
                </span>
                {/* The track keeps 3rem free on the right so the value fits at the tip of the longest bar. */}
                <span className="block pr-12">
                  <span className="relative block h-5">
                    {it.value > 0 && (
                      <span
                        className="cv-move absolute inset-y-0.5 left-0 w-full bg-chart-1 transition-[opacity,clip-path] duration-500 ease-[var(--ease-in-out-strong)] group-hover:opacity-80"
                        style={{ clipPath: `inset(0 calc(100% - max(${pct}%, 3px)) 0 0 round 0 4px 4px 0)` }}
                      />
                    )}
                    <span className="absolute top-1/2 -translate-y-1/2 pl-2 text-sm font-semibold leading-none tabular" style={{ left: `max(${pct}%, 3px)` }}>
                      {format(it.value)}
                    </span>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        {layer}
      </div>
      {table && <TableView caption={caption} {...table} />}
    </figure>
  );
}

// Columns over time for up to two series, sharing one y-axis.
// `series`: [{ key, label, color }]; `points`: [{ key, label, values: { [seriesKey]: n } }].
export function Columns({ series, points, caption, height = 200, table }) {
  const { box, show, hide, layer } = useTooltip();
  const legendId = useId();
  const max = Math.max(0, ...points.flatMap((p) => series.map((s) => p.values[s.key])));
  const { top, step } = niceMax(max);
  const ticks = [];
  for (let t = 0; t <= top; t += step) ticks.push(t);

  return (
    <figure className="m-0">
      <ul id={legendId} className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Legend">
        {series.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-[2px]" style={{ background: s.color }} aria-hidden="true" />
            {s.label}
          </li>
        ))}
      </ul>
      <div ref={box} className="relative">
        <div className="grid grid-cols-[2.25rem_1fr] gap-2">
          {/* y-axis labels */}
          <div className="relative text-right text-xs text-navy-soft tabular" style={{ height }} aria-hidden="true">
            {ticks.map((t) => (
              <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>
                {t}
              </span>
            ))}
          </div>
          <div>
            <div className="relative" style={{ height }}>
              {ticks.map((t) => (
                <span key={t} className={`absolute inset-x-0 h-px ${t === 0 ? "bg-navy" : "bg-grid"}`} style={{ bottom: `${(t / top) * 100}%` }} aria-hidden="true" />
              ))}
              <ul className="absolute inset-0 flex items-end justify-around" aria-label={caption}>
                {points.map((p) => {
                  const content = (
                    <>
                      <p className="mb-1 font-semibold">{p.label}</p>
                      {series.map((s) => (
                        <TipRow key={s.key} color={s.color} value={p.values[s.key]} label={s.label.toLowerCase()} />
                      ))}
                    </>
                  );
                  return (
                    <li
                      key={p.key}
                      tabIndex={0}
                      aria-label={`${p.label}: ${series.map((s) => `${s.label} ${p.values[s.key]}`).join(", ")}`}
                      className="group flex h-full flex-1 items-end justify-center gap-[2px] rounded-[4px] outline-offset-2 hover:bg-ice/40"
                      onPointerMove={(e) => show(e, content)}
                      onPointerLeave={hide}
                      onFocus={(e) => show(e, content)}
                      onBlur={hide}
                    >
                      {series.map((s) => (
                        <span
                          key={s.key}
                          className="cv-move block h-full w-full max-w-4 transition-[clip-path] duration-500 ease-[var(--ease-in-out-strong)]"
                          style={{ clipPath: `inset(${100 - (p.values[s.key] / top) * 100}% 0 0 0 round 4px 4px 0 0)`, background: s.color }}
                        />
                      ))}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-2 flex justify-around text-xs text-navy-soft" aria-hidden="true">
              {points.map((p) => (
                <span key={p.key} className="flex-1 text-center">
                  {p.short || p.label}
                </span>
              ))}
            </div>
          </div>
        </div>
        {layer}
      </div>
      {table && <TableView caption={caption} {...table} />}
    </figure>
  );
}

// A labelled figure for a KPI row: sans, proportional figures (dataviz: hero/stat values in sans).
export function StatTile({ label, value, note, alert }) {
  return (
    <div className={`surface p-5 ${alert ? "bg-apricot" : ""}`}>
      <p className="text-sm text-navy-soft">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-[2rem] font-semibold leading-none tracking-tight">
        {value}
        {alert && <span className="dot-accent" aria-hidden="true" />}
      </p>
      {note && <p className="mt-2 text-xs text-navy-soft">{note}</p>}
    </div>
  );
}
