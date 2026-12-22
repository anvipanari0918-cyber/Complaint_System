// Complaint list: a table on wide screens and stacked entries on phones.
import { Link } from "react-router";
import { StatusBadge, PriorityTag } from "./status";
import { dueText, fmtDate } from "../lib/format";

function Due({ c }) {
  const text = dueText(c);
  if (!text) return <span className="text-ink-soft">—</span>;
  return <span className={c.isOverdue ? "font-semibold text-danger" : ""}>{text}</span>;
}

// compact: for a narrower column (the admin overview queue): no Category column, and the table only from xl,
// with stacked rows below that, so nothing runs out of its card.
export default function ComplaintRows({ items, showStudent = false, showAssignee = false, extra, compact = false }) {
  return (
    <>
      <div className={`relative overflow-x-auto ${compact ? "hidden xl:block" : "hidden md:block"}`}>
        <table className="ledger">
          <thead>
            <tr>
              <th scope="col">Complaint ID</th>
              <th scope="col">Subject</th>
              {!compact && <th scope="col">Category</th>}
              {showStudent && <th scope="col">Raised by</th>}
              {showAssignee && <th scope="col">With</th>}
              <th scope="col">Priority</th>
              <th scope="col">Status</th>
              <th scope="col">Deadline</th>
              {extra && <th scope="col"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.code}>
                <td className="code-tag text-ink-soft">{c.code}</td>
                <td className="max-w-[22rem]">
                  <Link to={`/app/complaints/${c.code}`} className="link font-semibold">
                    {c.title}
                  </Link>
                  {c.isAnonymous && !showStudent && <span className="mt-0.5 block text-xs text-ink-soft">Filed anonymously</span>}
                </td>
                {!compact && <td>{c.category?.name}</td>}
                {showStudent && <td>{c.student?.name}</td>}
                {showAssignee && <td>{c.assignedTo?.name || <span className="text-ink-soft">Not assigned</span>}</td>}
                <td>
                  <PriorityTag priority={c.priority} />
                </td>
                <td>
                  <StatusBadge status={c.status} size="sm" />
                </td>
                <td className="whitespace-nowrap text-sm">
                  <Due c={c} />
                  <span className="block text-xs text-ink-soft">Raised {fmtDate(c.createdAt)}</span>
                </td>
                {extra && <td>{extra(c)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className={`divide-y divide-line ${compact ? "xl:hidden" : "md:hidden"}`}>
        {items.map((c) => (
          <li key={c.code} className="px-4 py-3">
            <Link to={`/app/complaints/${c.code}`} className="block">
              <span className="flex items-center justify-between gap-3">
                <span className="code-tag text-xs text-ink-soft">{c.code}</span>
                <StatusBadge status={c.status} size="sm" />
              </span>
              <span className="mt-1 block font-semibold text-brand underline decoration-brand/40">{c.title}</span>
              <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
                <span>{c.category?.name}</span>
                {showStudent ? c.student?.name && <span>{c.student.name}</span> : c.isAnonymous && <span>Filed anonymously</span>}
                <PriorityTag priority={c.priority} />
                <Due c={c} />
              </span>
            </Link>
            {extra && <div className="mt-3">{extra(c)}</div>}
          </li>
        ))}
      </ul>
    </>
  );
}
