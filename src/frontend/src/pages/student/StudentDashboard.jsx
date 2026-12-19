// Student overview: latest complaint with its progress, recent updates and the full list.
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../lib/auth";
import { useApi } from "../../lib/useApi";
import { greeting, fmtDate, dueText, OPEN_STATUSES } from "../../lib/format";
import { StatusBadge, StatusTrack, PriorityTag } from "../../components/status";
import { ButtonLink, EmptyState, Loading, FormError } from "../../components/ui";
import ComplaintRows from "../../components/ComplaintRows";
import { NotificationList, useNotifications } from "../../components/NotificationPanel";
import { LetterSketch } from "../../components/Illustrations";

function Latest({ code }) {
  const { data } = useApi(`/complaints/${code}`);
  if (!data) return <div className="surface h-72" aria-hidden="true" />;
  const c = data.complaint;
  const last = [...c.timeline].reverse().find((t) => t.remark) || c.timeline.at(-1);
  return (
    <article className="surface p-6 md:p-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">Your latest complaint</p>
        <StatusBadge status={c.status} />
      </div>
      <p className="code-tag mt-6 text-sm text-navy-soft">{c.code}</p>
      <h2 className="mt-1 text-3xl md:text-[2.2rem]">{c.title}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-navy-soft">
        <span>{c.category.name}</span>
        <PriorityTag priority={c.priority} />
        {dueText(c) && <span className={c.isOverdue ? "font-semibold text-danger" : ""}>{dueText(c)}</span>}
        <span>Raised {fmtDate(c.createdAt)}</span>
      </div>
      <div className="mt-8">
        <StatusTrack status={c.status} timeline={c.timeline} />
      </div>
      {last && (
        <div className="mt-8 border-t border-line pt-6">
          <p className="text-sm text-navy-soft">
            Latest update by {last.by.name} · {fmtDate(last.at)}
          </p>
          <p className="mt-2 font-display text-xl italic leading-snug">“{last.remark || `Status changed to ${c.status.toLowerCase().replace("_", " ")}.`}”</p>
        </div>
      )}
      <Link to={`/app/complaints/${c.code}`} className="btn btn-secondary btn-sm mt-8">
        View full timeline
      </Link>
    </article>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, error, loading } = useApi("/complaints?pageSize=100");
  const notes = useNotifications();
  const first = user.name.split(" ")[0];

  if (loading && !data) return <Loading />;
  if (error) return <FormError error={error} />;

  const items = data.items;
  const open = items.filter((c) => OPEN_STATUSES.includes(c.status)).length;
  const resolved = items.filter((c) => c.status === "RESOLVED").length;

  return (
    <>
      <header className="mb-12 grid gap-8 md:mb-16 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <p className="eyebrow mb-3">{new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</p>
          <h1 className="text-4xl md:text-[3.4rem]">
            {greeting()}, {first}.
          </h1>
          <p className="mt-4 text-lg text-navy-soft">
            {items.length === 0
              ? "You have not raised any complaints yet."
              : `You have ${open} open complaint${open === 1 ? "" : "s"}${resolved ? ` and ${resolved} resolved` : ""}.`}
          </p>
        </div>
        <div className="md:col-span-4 md:text-right">
          <ButtonLink to="/app/complaints/new">Raise a complaint</ButtonLink>
        </div>
      </header>

      {items.length === 0 ? (
        <EmptyState title="Nothing raised yet" action={<ButtonLink to="/app/complaints/new">Raise your first complaint</ButtonLink>}>
          When something on campus needs fixing, raise it here. You will get a tracking ID and see every step taken.
        </EmptyState>
      ) : (
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Latest code={items[0].code} />
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <h2 className="flex items-baseline justify-between text-2xl">
              Recent updates
              {notes.unreadCount > 0 && <span className="font-sans text-sm font-semibold text-navy-soft">{notes.unreadCount} new</span>}
            </h2>
            <div className="surface mt-5 overflow-hidden">
              <NotificationList
                items={notes.items.slice(0, 6)}
                onOpen={async (n) => {
                  await notes.markRead(n);
                  if (n.complaintCode) navigate(`/app/complaints/${n.complaintCode}`);
                }}
                compact
              />
            </div>
            <LetterSketch className="mt-10 hidden w-44 opacity-90 lg:block" />
          </aside>
          <section className="surface p-6 md:p-8 lg:col-span-12" aria-labelledby="all-h">
            <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-line-strong pb-4">
              <h2 id="all-h" className="text-3xl">
                All your complaints
              </h2>
              <Link to="/app/complaints" className="link text-sm">
                Search and filter
              </Link>
            </div>
            <ComplaintRows items={items.slice(0, 8)} />
          </section>
        </div>
      )}
    </>
  );
}
