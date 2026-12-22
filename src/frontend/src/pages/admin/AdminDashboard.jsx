// Grievance cell overview: counts by status, the member's own queue (FR-17), unassigned and
// escalated complaints.
// Charts, ratings and exports are on the Reports page (FR-30 to FR-32).
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { api } from "../../lib/api";
import { useApi } from "../../lib/useApi";
import { useAuth } from "../../lib/auth";
import { STATUS_ORDER, STATUS } from "../../lib/format";
import { PageHeader, Loading } from "../../components/ui";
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

function Panel({ id, title, viewAll, children }) {
  return (
    <section className="surface overflow-hidden" aria-labelledby={id}>
      <div className="panel-head">
        <h2 id={id}>{title}</h2>
        <Link to={viewAll} className="link text-sm">
          View all
        </Link>
      </div>
      {children}
    </section>
  );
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
      <PageHeader title="Overview" lead="Your own queue, what is open, what is waiting for a person, and what has passed its deadline.">
        <Link to="/app/admin/reports" className="btn btn-secondary">
          Reports
        </Link>
        <Link to="/app/complaints" className="btn btn-primary">
          All complaints
        </Link>
      </PageHeader>

      {!counts ? (
        <Loading />
      ) : (
        <section aria-labelledby="counts-h" className="mb-6">
          <h2 id="counts-h" className="sr-only">
            Complaints by status
          </h2>
          <ul className="surface grid grid-cols-2 divide-line sm:grid-cols-3 lg:grid-cols-9 lg:divide-x [&>li]:border-b [&>li]:border-line lg:[&>li]:border-b-0 [&>li:last-child]:col-span-2 [&>li:last-child]:border-b-0 sm:[&>li:last-child]:col-span-1">
            <li className="px-4 py-3">
              <Link to="/app/complaints?status=SUBMITTED,UNDER_REVIEW,IN_PROGRESS,ESCALATED" className="block">
                <span className="block text-sm text-ink-soft">Open</span>
                <span className="mt-0.5 block text-2xl font-semibold tabular">{open}</span>
              </Link>
            </li>
            <li className="px-4 py-3">
              <Link to="/app/complaints?overdue=true" className="block">
                <span className="block text-sm text-ink-soft">Past deadline</span>
                <span className={`mt-0.5 block text-2xl font-semibold tabular ${counts.OVERDUE > 0 ? "text-danger" : ""}`}>{counts.OVERDUE ?? "—"}</span>
              </Link>
            </li>
            {STATUS_ORDER.map((s) => (
              <li key={s} className="px-4 py-3">
                <Link to={`/app/complaints?status=${s}`} className="block">
                  <StatusBadge status={s} size="sm" />
                  <span className="mt-1 block text-2xl font-semibold tabular">{counts[s] ?? "—"}</span>
                  <span className="sr-only">: view {STATUS[s].label} complaints</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="space-y-6">
        <Panel id="mine-h" title="Your queue" viewAll={`/app/complaints?assignedTo=${user.id}`}>
          {mine.data?.items.length ? (
            <ComplaintRows items={mine.data.items} showStudent />
          ) : mine.data ? (
            <p className="px-4 py-6 text-sm text-ink-soft">Nothing assigned to you is open. Complaints in the categories you are responsible for arrive here, sorted by deadline.</p>
          ) : (
            <Loading />
          )}
        </Panel>
        <div className="space-y-6">
          <Panel id="un-h" title="Waiting for a person" viewAll="/app/complaints?assignedTo=none">
            {unassigned.data?.items.length ? (
              <ComplaintRows items={unassigned.data.items} showStudent />
            ) : unassigned.data ? (
              <p className="px-4 py-6 text-sm text-ink-soft">Everything is assigned. New complaints in categories without a responsible person wait here.</p>
            ) : (
              <Loading />
            )}
          </Panel>
          <Panel id="esc-h" title="Escalated" viewAll="/app/complaints?status=ESCALATED">
            {escalated.data?.items.length ? (
              <ComplaintRows items={escalated.data.items} showStudent showAssignee />
            ) : escalated.data ? (
              <p className="px-4 py-6 text-sm text-ink-soft">No escalated complaints. Complaints that pass their deadline appear here.</p>
            ) : (
              <Loading />
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
