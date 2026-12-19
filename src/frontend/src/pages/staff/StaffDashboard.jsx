// Staff queue (FR-17): open complaints assigned to me, the most urgent first, with my own
// figures (FR-33): resolved this month and the students' average rating.
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../lib/auth";
import { useApi } from "../../lib/useApi";
import { greeting } from "../../lib/format";
import { EmptyState, Loading, FormError, PageHeader } from "../../components/ui";
import ComplaintRows from "../../components/ComplaintRows";
import { NotificationList, useNotifications } from "../../components/NotificationPanel";

const DAY = 86400000;

function Figure({ value, label, alert }) {
  return (
    <div className={`surface p-5 md:p-6 ${alert ? "bg-apricot" : ""}`}>
      <p className={`font-display text-5xl leading-none tabular md:text-[3.4rem] ${alert ? "text-danger" : ""}`}>{value}</p>
      <p className="mt-2 flex items-center gap-2 text-sm text-navy-soft">
        {alert && <span className="dot-accent" aria-hidden="true" />}
        {label}
      </p>
    </div>
  );
}

export default function StaffDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading } = useApi("/complaints?status=SUBMITTED,UNDER_REVIEW,IN_PROGRESS&sort=due&pageSize=100");
  const notes = useNotifications();
  const stats = useApi("/stats/me");

  if (loading && !data) return <Loading />;
  if (error) return <FormError error={error} />;

  const items = data.items;
  const now = Date.now();
  const overdue = items.filter((c) => c.isOverdue);
  const soon = items.filter((c) => !c.isOverdue && new Date(c.dueAt).getTime() - now < DAY);
  const rest = items.filter((c) => !overdue.includes(c) && !soon.includes(c));
  const urgent = [...overdue, ...soon];

  return (
    <>
      <PageHeader eyebrow={`${greeting()}, ${user.name.split(" ")[0]}`} title="Your queue" lead="Open complaints assigned to you, sorted by deadline." />

      <section aria-label="Queue summary" className="mb-14 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Figure value={items.length} label="Open in your queue" />
        <Figure value={overdue.length} label="Overdue" alert={overdue.length > 0} />
        <Figure value={soon.length} label="Due within 24 hours" />
        <Figure value={stats.data ? stats.data.resolvedThisMonth : "—"} label="Resolved this month" />
        <Figure
          value={stats.data?.averageRating ?? "—"}
          label={stats.data?.ratingCount ? `Average rating, ${stats.data.ratingCount} ${stats.data.ratingCount === 1 ? "rating" : "ratings"}` : "Average rating (none yet)"}
        />
      </section>

      {items.length === 0 ? (
        <EmptyState title="Your queue is clear">New complaints assigned to you will appear here, and you will get a notification.</EmptyState>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {urgent.length > 0 && (
              <section aria-labelledby="urgent-h" className="surface p-6 md:p-8">
                <h2 id="urgent-h" className="mb-5 flex items-center gap-3 border-b border-line-strong pb-4 text-3xl">
                  Needs attention today
                  <span className="dot-accent" aria-hidden="true" />
                </h2>
                <ComplaintRows items={urgent} showStudent compact />
              </section>
            )}
            {rest.length > 0 && (
              <section aria-labelledby="rest-h" className="surface p-6 md:p-8">
                <h2 id="rest-h" className="mb-5 border-b border-line-strong pb-4 text-3xl">
                  {urgent.length ? "Later this week" : "In your queue"}
                </h2>
                <ComplaintRows items={rest} showStudent compact />
              </section>
            )}
            <Link to="/app/complaints" className="link text-sm">
              See all complaints assigned to you, including closed ones
            </Link>
          </div>
          <aside className="lg:col-span-4">
            <h2 className="text-2xl">Recent activity</h2>
            <div className="surface mt-5 overflow-hidden">
              <NotificationList
                items={notes.items.slice(0, 8)}
                onOpen={async (n) => {
                  await notes.markRead(n);
                  if (n.complaintCode) navigate(`/app/complaints/${n.complaintCode}`);
                }}
                compact
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
