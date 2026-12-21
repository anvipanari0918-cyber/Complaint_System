// Grievance cell overview: counts by status, the member's own queue (FR-17), unassigned and
// escalated complaints.
// Charts, ratings and exports are on the Reports page (FR-30 to FR-32).
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../../lib/api";
import { useApi } from "../../lib/useApi";
import { useAuth } from "../../lib/auth";
import { STATUS_ORDER, STATUS } from "../../lib/format";
import { PageHeader, Loading, EmptyState } from "../../components/ui";
import { StatusBadge } from "../../components/status";
import ComplaintRows from "../../components/ComplaintRows";

function useStatusCounts() {
  const [counts, setCounts] = useState(null);
  useEffect(() => {
    Promise.all([
      ...STATUS_ORDER.map((s) => api(`/complaints?status=${s}&pageSize=1`).then((d) => [s, d.total])),
      api("/complaints?overdue=true&pageSize=1").then((d) => ["OVERDUE", d.total]),
    ])
      .then((pairs) => setCounts(Object.fromEntries(pairs)))
      .catch(() => setCounts({}));
  }, []);
  return counts;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const counts = useStatusCounts();
  // FR-17: the open complaints assigned to this member, most urgent first.
  const mine = useApi(`/complaints?assignedTo=${user.id}&status=SUBMITTED,UNDER_REVIEW,IN_PROGRESS,ESCALATED&sort=due&pageSize=10`);
  const unassigned = useApi("/complaints?assignedTo=none&status=SUBMITTED,UNDER_REVIEW,IN_PROGRESS,ESCALATED&sort=due&pageSize=10");
  const escalated = useApi("/complaints?status=ESCALATED&sort=due&pageSize=10");

  const open = counts ? ["SUBMITTED", "UNDER_REVIEW", "IN_PROGRESS", "ESCALATED"].reduce((n, s) => n + (counts[s] || 0), 0) : null;

  return (
    <>
      <PageHeader eyebrow="Grievance cell" title="Overview" lead="Your own queue, what is open, what is waiting for a person, and what has passed its deadline.">
        <Link to="/app/admin/reports" className="btn btn-secondary">
          Reports
        </Link>
        <Link to="/app/complaints" className="btn btn-secondary">
          All complaints
        </Link>
      </PageHeader>

      {!counts ? (
        <Loading />
      ) : (
        <section aria-labelledby="counts-h" className="mb-12 grid gap-4 lg:grid-cols-12">
          <h2 id="counts-h" className="sr-only">
            Complaints by status
          </h2>
          <div className="on-navy relative overflow-hidden rounded-[var(--radius-card)] bg-navy p-7 text-paper shadow-[var(--shadow-lift)] lg:col-span-4">
            <span className="absolute -right-12 -top-14 h-40 w-40 rounded-full bg-mist/20" aria-hidden="true" />
            <p className="relative font-display text-[5.5rem] leading-none tabular">{open}</p>
            <p className="relative mt-3 text-ice/85">open complaints</p>
            {counts.OVERDUE > 0 && (
              <Link to="/app/complaints?overdue=true" className="relative mt-6 inline-flex items-center gap-2 font-semibold text-tangerine">
                <span className="dot-accent" aria-hidden="true" />
                {counts.OVERDUE} past the deadline
              </Link>
            )}
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-8">
            {STATUS_ORDER.map((s) => (
              <li key={s}>
                <Link to={`/app/complaints?status=${s}`} className="surface group block h-full p-5 transition-shadow hover:shadow-[var(--shadow-lift)]">
                  <span className="block font-display text-4xl leading-none tabular">{counts[s] ?? "—"}</span>
                  <span className="mt-3 block">
                    <StatusBadge status={s} size="sm" />
                  </span>
                  <span className="sr-only">: view {STATUS[s].label} complaints</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="surface p-6 md:p-8 lg:col-span-12" aria-labelledby="mine-h">
          <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line-strong pb-4">
            <h2 id="mine-h" className="text-3xl">
              Your queue
            </h2>
            <Link to={`/app/complaints?assignedTo=${user.id}`} className="link text-sm">
              View all
            </Link>
          </div>
          {mine.data?.items.length ? (
            <ComplaintRows items={mine.data.items} showStudent />
          ) : mine.data ? (
            <p className="text-navy-soft">Nothing assigned to you is open. Complaints in the categories you are responsible for arrive here, sorted by deadline.</p>
          ) : (
            <Loading />
          )}
        </section>
        <section className="surface p-6 md:p-8 lg:col-span-12" aria-labelledby="un-h">
          <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line-strong pb-4">
            <h2 id="un-h" className="text-3xl">
              Waiting for a person
            </h2>
            <Link to="/app/complaints?assignedTo=none" className="link text-sm">
              View all
            </Link>
          </div>
          {unassigned.data?.items.length ? (
            <ComplaintRows items={unassigned.data.items} showStudent />
          ) : unassigned.data ? (
            <EmptyState title="Everything is assigned">New complaints in categories without a responsible person will wait here.</EmptyState>
          ) : (
            <Loading />
          )}
        </section>
        <section className="surface p-6 md:p-8 lg:col-span-12" aria-labelledby="esc-h">
          <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-line-strong pb-4">
            <h2 id="esc-h" className="text-3xl">
              Escalated
            </h2>
            <Link to="/app/complaints?status=ESCALATED" className="link text-sm">
              View all
            </Link>
          </div>
          {escalated.data?.items.length ? (
            <ComplaintRows items={escalated.data.items} showStudent showAssignee />
          ) : escalated.data ? (
            <p className="text-navy-soft">No escalated complaints. Complaints that pass their deadline appear here.</p>
          ) : (
            <Loading />
          )}
        </section>
      </div>
    </>
  );
}
