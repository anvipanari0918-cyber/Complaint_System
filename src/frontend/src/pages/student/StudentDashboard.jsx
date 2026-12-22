// Student dashboard: counts, the list of complaints, the latest one with its progress, recent updates.
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../lib/auth";
import { useApi } from "../../lib/useApi";
import { fmtDate, dueText, OPEN_STATUSES } from "../../lib/format";
import { StatusBadge, StatusTrack, PriorityTag } from "../../components/status";
import { ButtonLink, EmptyState, Loading, FormError, PageHeader } from "../../components/ui";
import ComplaintRows from "../../components/ComplaintRows";
import { NotificationList, useNotifications } from "../../components/NotificationPanel";

function Latest({ code }) {
  const { data } = useApi(`/complaints/${code}`);
  if (!data) return <Loading />;
  const c = data.complaint;
  const last = [...c.timeline].reverse().find((t) => t.remark) || c.timeline.at(-1);
  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="code-tag text-sm text-ink-soft">{c.code}</span>
        <StatusBadge status={c.status} size="sm" />
      </div>
      <p className="mt-1 font-semibold">{c.title}</p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
        <dt className="text-ink-soft">Category</dt>
        <dd>{c.category.name}</dd>
        <dt className="text-ink-soft">Priority</dt>
        <dd>
          <PriorityTag priority={c.priority} />
        </dd>
        <dt className="text-ink-soft">Raised</dt>
        <dd>{fmtDate(c.createdAt)}</dd>
        {dueText(c) && (
          <>
            <dt className="text-ink-soft">Deadline</dt>
            <dd className={c.isOverdue ? "font-semibold text-danger" : ""}>{dueText(c)}</dd>
          </>
        )}
      </dl>
      <div className="mt-4">
        <StatusTrack status={c.status} timeline={c.timeline} />
      </div>
      {last && (
        <div className="mt-4 border-t border-line pt-3 text-sm">
          <p className="text-ink-soft">
            Latest update by {last.by.name} · {fmtDate(last.at)}
          </p>
          <p className="mt-1">{last.remark || `Status changed to ${c.status.toLowerCase().replace("_", " ")}.`}</p>
        </div>
      )}
      <Link to={`/app/complaints/${c.code}`} className="btn btn-secondary btn-sm mt-4">
        View full timeline
      </Link>
    </div>
  );
}

function Count({ label, value }) {
  return (
    <div className="px-4 py-3">
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="mt-0.5 text-2xl font-semibold tabular">{value}</dd>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading } = useApi("/complaints?pageSize=100");
  const notes = useNotifications();

  if (loading && !data) return <Loading />;
  if (error) return <FormError error={error} />;

  const items = data.items;
  const open = items.filter((c) => OPEN_STATUSES.includes(c.status)).length;
  const resolved = items.filter((c) => c.status === "RESOLVED").length;

  return (
    <>
      <PageHeader title="Dashboard" lead={`Welcome, ${user.name}.`}>
        <ButtonLink to="/app/complaints/new">Raise a complaint</ButtonLink>
      </PageHeader>

      {items.length === 0 ? (
        <EmptyState title="You have not raised any complaints yet" action={<ButtonLink to="/app/complaints/new">Raise your first complaint</ButtonLink>}>
          When something on campus needs attention, raise it here. You will get a tracking ID and can follow every step taken.
        </EmptyState>
      ) : (
        <div className="space-y-6">
          <dl className="surface grid grid-cols-3 divide-x divide-line" aria-label="Your complaints in numbers">
            <Count label="Total" value={items.length} />
            <Count label="Open" value={open} />
            <Count label="Resolved" value={resolved} />
          </dl>
          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <section className="surface overflow-hidden lg:col-span-2" aria-labelledby="all-h">
              <div className="panel-head">
                <h2 id="all-h">My complaints</h2>
                <Link to="/app/complaints" className="link text-sm">
                  Search and filter
                </Link>
              </div>
              <ComplaintRows items={items.slice(0, 8)} />
            </section>
            <div className="space-y-6">
              <section className="surface" aria-labelledby="latest-h">
                <h2 id="latest-h" className="panel-head">
                  Latest complaint
                </h2>
                <Latest code={items[0].code} />
              </section>
              <section className="surface overflow-hidden" aria-labelledby="updates-h">
                <div className="panel-head">
                  <h2 id="updates-h">Recent updates</h2>
                  {notes.unreadCount > 0 && <span className="text-sm font-semibold text-ink-soft">{notes.unreadCount} new</span>}
                </div>
                <NotificationList
                  items={notes.items.slice(0, 6)}
                  onOpen={async (n) => {
                    await notes.markRead(n);
                    if (n.complaintCode) navigate(`/app/complaints/${n.complaintCode}`);
                  }}
                  compact
                />
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
