// Reports for the grievance cell (FR-30 to FR-32): one filter row scopes every figure,
// chart and export below it. Filters live in the URL, so a view can be bookmarked or shared.
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { api, downloadFile, qs } from "../../lib/api";
import { useApi } from "../../lib/useApi";
import { STATUS, STATUS_ORDER } from "../../lib/format";
import { PageHeader, Select, TextField, FormError, Loading, EmptyState } from "../../components/ui";
import { BarList, Columns, StatTile } from "../../components/charts";
import { useToast } from "../../components/Toast";

const PERIODS = [
  { value: "30", label: "Last 30 days" },
  { value: "90", label: "Last 90 days" },
  { value: "365", label: "Last 12 months" },
  { value: "all", label: "All time" },
  { value: "custom", label: "Choose dates" },
];
const RATING_WORDS = { 1: "Very poor", 2: "Poor", 3: "Fair", 4: "Good", 5: "Excellent" };

const isoDay = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => isoDay(new Date(Date.now() - n * 86400000));
const duration = (h) => (h == null ? "—" : h < 48 ? `${h} h` : `${Math.round((h / 24) * 10) / 10} days`);
const monthLabel = (k, opts) => new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", ...opts }).format(new Date(`${k}-01T00:00:00Z`));

// Filter state from the URL → API query.
function useFilters() {
  const [params, setParams] = useSearchParams();
  const period = params.get("period") || "90";
  const filters = {
    period,
    from: period === "custom" ? params.get("from") || "" : period === "all" ? "" : daysAgo(Number(period)),
    to: period === "custom" ? params.get("to") || "" : "",
    categoryId: params.get("categoryId") || "",
  };
  const update = (patch) => {
    const next = { ...Object.fromEntries(params), ...patch };
    for (const k of Object.keys(next)) if (!next[k]) delete next[k];
    if (next.period !== "custom") {
      delete next.from;
      delete next.to;
    }
    setParams(next, { replace: true });
  };
  return [filters, update];
}

// Keeps showing the previous figures, dimmed, while new ones load (no flash, no layout jump).
function useReport(query) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const latest = useRef(query);
  useEffect(() => {
    latest.current = query;
    setState((s) => ({ ...s, loading: true, error: null }));
    api(`/reports/summary${query}`)
      .then((data) => latest.current === query && setState({ data, error: null, loading: false }))
      .catch((error) => latest.current === query && setState((s) => ({ ...s, error, loading: false })));
  }, [query]);
  return state;
}

function Section({ id, title, note, className = "", children }) {
  return (
    <section aria-labelledby={id} className={`surface ${className}`}>
      <div className="panel-head flex-col items-start gap-0.5">
        <h2 id={id}>{title}</h2>
        {note && <p className="text-xs font-normal text-ink-soft">{note}</p>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

export default function AdminReports() {
  const toast = useToast();
  const [f, update] = useFilters();
  const categories = useApi("/categories");
  const query = qs({ from: f.from, to: f.to, categoryId: f.categoryId });
  const { data, error, loading } = useReport(query);
  const [busy, setBusy] = useState("");

  const download = async (kind) => {
    setBusy(kind);
    try {
      await downloadFile(`/reports/export.${kind}${query}`, `campusvoice-report.${kind}`);
    } catch (e) {
      toast(e.message);
    } finally {
      setBusy("");
    }
  };

  const t = data?.totals;
  return (
    <>
      <PageHeader title="Reports" lead="How many complaints arrive, where they come from and how quickly they are put right.">
        <button type="button" className="btn btn-secondary" onClick={() => download("csv")} disabled={Boolean(busy)}>
          {busy === "csv" ? "Preparing…" : "Download CSV"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => download("pdf")} disabled={Boolean(busy)}>
          {busy === "pdf" ? "Preparing…" : "Download PDF"}
        </button>
      </PageHeader>

      <form className="surface mb-6 flex flex-wrap items-end gap-x-5 gap-y-4 p-4" aria-label="Report filters" onSubmit={(e) => e.preventDefault()}>
        <Select plain label="Period" className="w-44" value={f.period} onChange={(e) => update({ period: e.target.value })}>
          {PERIODS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
        {f.period === "custom" && (
          <>
            <TextField plain label="From" type="date" className="w-44" value={f.from} max={f.to || undefined} onChange={(e) => update({ from: e.target.value })} />
            <TextField plain label="To" type="date" className="w-44" value={f.to} min={f.from || undefined} onChange={(e) => update({ to: e.target.value })} />
          </>
        )}
        <Select plain label="Category" className="w-56" value={f.categoryId} onChange={(e) => update({ categoryId: e.target.value })}>
          <option value="">All categories</option>
          {(categories.data?.categories || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <p className="pb-3 text-sm text-ink-soft" aria-live="polite">
          {loading && data ? "Updating…" : ""}
        </p>
      </form>

      <FormError error={error} />
      {!data ? (
        !error && <Loading />
      ) : (
        <div className={`transition-opacity duration-300 ${loading ? "opacity-60" : ""}`}>
          <ul aria-label="Key figures" className="surface mb-6 grid grid-cols-2 overflow-hidden md:grid-cols-3 xl:grid-cols-6 [&>li]:-mb-px [&>li]:-mr-px [&>li]:border-b [&>li]:border-r [&>li]:border-line">
            <StatTile label="Complaints" value={t.total} />
            <StatTile label="Open now" value={t.open} note={t.escalated ? `${t.escalated} escalated` : null} />
            <StatTile label="Past the deadline" value={t.overdue} alert={t.overdue > 0} />
            <StatTile label="Average resolution" value={duration(data.resolution.avgHours)} note={data.resolution.count ? `median ${duration(data.resolution.medianHours)}` : null} />
            <StatTile label="Resolved on time" value={data.resolution.withinDeadlinePct == null ? "—" : `${data.resolution.withinDeadlinePct}%`} note={data.resolution.count ? `of ${data.resolution.count} resolved` : null} />
            <StatTile label="Average rating" value={data.rating.average == null ? "—" : `${data.rating.average}/5`} note={data.rating.count ? `${data.rating.count} ratings` : "no ratings yet"} />
          </ul>

          {t.total === 0 ? (
            <EmptyState title="No complaints in this period">Choose a longer period or another category.</EmptyState>
          ) : (
            <div className="grid gap-6 lg:grid-cols-12">
              <Section id="cat-h" title="By category" note="Hover or focus a bar for open, resolved and time taken." className="lg:col-span-7">
                <BarList
                  caption="Complaints by category"
                  items={data.byCategory.map((c) => ({
                    key: c.id,
                    label: c.name,
                    value: c.total,
                    tip: [
                      { value: c.open, label: "open" },
                      { value: c.resolved, label: "resolved" },
                      { value: duration(c.avgResolutionHours), label: "average resolution" },
                    ],
                  }))}
                  table={{
                    columns: ["Category", "Total", "Open", "Resolved", "Average resolution"],
                    rows: data.byCategory.map((c) => [c.name, c.total, c.open, c.resolved, duration(c.avgResolutionHours)]),
                  }}
                />
              </Section>

              <Section id="status-h" title="By status" note="In the order a complaint moves through them." className="lg:col-span-5">
                <BarList
                  caption="Complaints by status"
                  items={STATUS_ORDER.map((s) => ({ key: s, label: STATUS[s].label, value: data.byStatus.find((x) => x.status === s)?.count || 0 }))}
                  table={{ columns: ["Status", "Complaints"], rows: STATUS_ORDER.map((s) => [STATUS[s].label, data.byStatus.find((x) => x.status === s)?.count || 0]) }}
                />
              </Section>

              <Section id="month-h" title="Month by month" note="Submitted by the month they arrived, resolved by the month they were resolved." className="lg:col-span-8">
                <Columns
                  caption="Complaints submitted and resolved per month"
                  series={[
                    { key: "submitted", label: "Submitted", color: "var(--color-chart-1)" },
                    { key: "resolved", label: "Resolved", color: "var(--color-chart-2)" },
                  ]}
                  points={data.monthly.map((m) => ({
                    key: m.month,
                    label: monthLabel(m.month, { month: "long", year: "numeric" }),
                    short: monthLabel(m.month, { month: "short" }),
                    values: { submitted: m.submitted, resolved: m.resolved },
                  }))}
                  table={{
                    columns: ["Month", "Submitted", "Resolved"],
                    rows: data.monthly.map((m) => [monthLabel(m.month, { month: "long", year: "numeric" }), m.submitted, m.resolved]),
                  }}
                />
              </Section>

              <Section id="rating-h" title="Student ratings" note={data.rating.count ? `${data.rating.count} resolved complaints rated` : "No ratings in this period yet."} className="lg:col-span-4">
                <BarList
                  caption="Ratings given by students"
                  valueLabel="Ratings"
                  items={[...data.rating.distribution].reverse().map((r) => ({ key: r.rating, label: `${r.rating} · ${RATING_WORDS[r.rating]}`, value: r.count }))}
                  table={{ columns: ["Rating", "Complaints"], rows: [...data.rating.distribution].reverse().map((r) => [`${r.rating} · ${RATING_WORDS[r.rating]}`, r.count]) }}
                />
              </Section>
            </div>
          )}
          <p className="mt-6 max-w-2xl text-sm text-ink-soft">
            Resolution time runs from submission to resolution. Anonymous complaints are counted, but the CSV and PDF never name the student.
          </p>
        </div>
      )}
    </>
  );
}
