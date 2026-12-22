// Complaint list for every role (FR-11, FR-17, FR-25). The API returns only what the user may see.
// Filters live in the URL, so a filtered view can be bookmarked or shared with a colleague.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { useAuth } from "../lib/auth";
import { useApi } from "../lib/useApi";
import { qs } from "../lib/api";
import { STATUS, PRIORITY } from "../lib/format";
import { PageHeader, Select, Checkbox, EmptyState, Loading, FormError, Pagination, ButtonLink } from "../components/ui";
import ComplaintRows from "../components/ComplaintRows";

const TITLES = {
  STUDENT: ["Your record", "My complaints"],
  ADMIN: ["Grievance cell", "All complaints"],
};

export default function ComplaintList() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const { data: cats } = useApi("/categories");

  const filters = {
    q: params.get("q") || "",
    status: params.get("status") || "",
    priority: params.get("priority") || "",
    categoryId: params.get("categoryId") || "",
    overdue: params.get("overdue") === "true",
    assignedTo: params.get("assignedTo") || "",
    page: Number(params.get("page") || 1),
  };
  const { data, error, loading } = useApi(`/complaints${qs({ ...filters, pageSize: 20 })}`);

  const update = (patch) => {
    const next = { ...filters, page: 1, ...patch };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v && !(k === "page" && v === 1)) p.set(k, String(v));
    setParams(p, { replace: true });
  };

  // Search as you type, after a short pause.
  useEffect(() => {
    const t = setTimeout(() => search !== filters.q && update({ q: search.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const [, title] = TITLES[user.role];
  const filtered = filters.q || filters.status || filters.priority || filters.categoryId || filters.overdue || filters.assignedTo;

  return (
    <>
      <PageHeader title={title}>
        {user.role === "STUDENT" && <ButtonLink to="/app/complaints/new">Raise a complaint</ButtonLink>}
      </PageHeader>

      <form role="search" className="surface mb-6 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end" onSubmit={(e) => e.preventDefault()}>
        <div className="sm:col-span-2 lg:col-span-4">
          <label htmlFor="q" className="label">
            Search
          </label>
          <input id="q" type="search" className="input" placeholder="Tracking ID or title" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select className="lg:col-span-2" label="Status" plain value={filters.status} onChange={(e) => update({ status: e.target.value })}>
          <option value="">Any status</option>
          {Object.entries(STATUS).map(([k, s]) => (
            <option key={k} value={k}>
              {s.label}
            </option>
          ))}
        </Select>
        <Select className="lg:col-span-2" label="Priority" plain value={filters.priority} onChange={(e) => update({ priority: e.target.value })}>
          <option value="">Any priority</option>
          {Object.entries(PRIORITY).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </Select>
        <Select className="lg:col-span-2" label="Category" plain value={filters.categoryId} onChange={(e) => update({ categoryId: e.target.value })}>
          <option value="">Any category</option>
          {(cats?.categories || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        {user.role === "ADMIN" ? (
          <Select className="lg:col-span-2" label="Assignment" plain value={filters.assignedTo} onChange={(e) => update({ assignedTo: e.target.value })}>
            <option value="">Everyone</option>
            <option value={String(user.id)}>Assigned to you</option>
            <option value="none">Not assigned</option>
          </Select>
        ) : (
          <span className="hidden lg:col-span-2 lg:block" />
        )}
        {user.role !== "STUDENT" && <Checkbox className="lg:col-span-3" label="Overdue only" checked={filters.overdue} onChange={(e) => update({ overdue: e.target.checked })} />}
        {filtered && (
          <button type="button" className="link justify-self-start text-sm lg:col-span-3" onClick={() => (setSearch(""), setParams({}, { replace: true }))}>
            Clear filters
          </button>
        )}
      </form>

      {error && <FormError error={error} />}
      {loading && !data && <Loading />}
      {data && (
        <>
          {data.items.length === 0 ? (
            <>
              <p className="sr-only" aria-live="polite">
                0 complaints
              </p>
              <EmptyState title={filtered ? "No complaints match" : "No complaints yet"}>{filtered ? "Try removing a filter." : "Complaints will appear here as soon as they are raised."}</EmptyState>
            </>
          ) : (
            <section className="surface overflow-hidden" aria-label="Complaints">
              <p className="panel-head text-sm text-ink-soft" aria-live="polite">
                {data.total} complaint{data.total === 1 ? "" : "s"}
                {filtered ? " match these filters" : ""}
              </p>
              <ComplaintRows items={data.items} showStudent={user.role !== "STUDENT"} showAssignee={user.role === "ADMIN"} />
            </section>
          )}
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPage={(p) => update({ page: p })} />
        </>
      )}
    </>
  );
}
