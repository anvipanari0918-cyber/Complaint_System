// Public home: a short college-portal page. What CampusVoice is, the two logins, how a complaint moves,
// what each status means and the rules students should know. No marketing hero.
import { Link } from "react-router";
import { BrandLockup } from "../components/Brand";
import { StatusBadge } from "../components/status";
import { useAuth, HOME_BY_ROLE } from "../lib/auth";
import { STATUS, STATUS_ORDER } from "../lib/format";

const STEPS = [
  ["Register and log in", "Create a student account with your college email, then log in with Student Login."],
  ["Raise a complaint", "Choose a category, describe the problem and attach up to three photos or documents. You get a tracking ID at once."],
  ["It reaches the grievance cell", "Each category has a member of the grievance cell responsible for it, with a deadline by priority."],
  ["Follow and close", "You are notified at every status change. Rate the outcome, or reopen within 7 days if the problem comes back."],
];

const NOTICES = [
  "Ragging and harassment complaints always go straight to the grievance cell at High priority, and can be raised anonymously.",
  "For an anonymous complaint, the grievance cell sees “Anonymous student”, never your name, roll number or email.",
  "Deadlines: High priority 2 days, Medium 5 days, Low 7 days. Complaints not resolved in time are escalated automatically.",
  "Only students register here. Grievance cell accounts are created by the college.",
];

function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="on-navy bg-brand text-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-panel focus:px-4 focus:py-2 focus:font-semibold focus:text-ink">
        Skip to content
      </a>
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <BrandLockup />
        <nav aria-label="Main" className="flex items-center gap-2">
          {user ? (
            <Link to={HOME_BY_ROLE[user.role]} className="btn btn-secondary btn-sm">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="link hidden text-sm sm:inline">
                Register
              </Link>
              <Link to="/login" className="btn btn-secondary btn-sm sm:ml-3">
                Log in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const raise = user?.role === "STUDENT" ? "/app/complaints/new" : user ? HOME_BY_ROLE[user.role] : "/register";

  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main id="main" className="page-in mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-3 lg:items-start">
            <section className="surface p-5 md:p-6 lg:col-span-2" aria-labelledby="intro-h">
              <h1 id="intro-h">Student Complaint and Grievance Portal</h1>
              <p className="mt-2 max-w-[65ch] text-ink-soft">
                Raise complaints about academics, hostel, infrastructure, library, canteen, transport, examinations, fees, ragging or harassment online.
                Every complaint gets a tracking ID, a responsible person in the grievance cell and a deadline, and you can follow it until it is resolved.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={raise} className="btn btn-primary">
                  Raise a complaint
                </Link>
                {!user && (
                  <Link to="/student" className="btn btn-secondary">
                    Track an existing complaint
                  </Link>
                )}
              </div>
            </section>

            <section id="portals" className="surface lg:col-start-3 lg:row-start-1" aria-labelledby="portals-h">
              <h2 id="portals-h" className="panel-head">
                Log in
              </h2>
              <div className="space-y-3 p-5">
                <Link to="/student" className="btn btn-primary w-full">
                  Student Login
                </Link>
                <Link to="/admin" className="btn btn-secondary w-full">
                  Admin Login
                </Link>
                <p className="pt-1 text-center text-sm text-ink-soft">
                  New student?{" "}
                  <Link to="/register" className="link">
                    Create an account
                  </Link>
                </p>
              </div>
            </section>

            <section id="how" className="surface lg:col-span-2" aria-labelledby="how-h">
              <h2 id="how-h" className="panel-head">
                How it works
              </h2>
              <ol className="divide-y divide-line">
                {STEPS.map(([title, text], i) => (
                  <li key={title} className="flex gap-4 px-5 py-3.5">
                    <span className="grid h-7 w-7 flex-none place-items-center rounded-full border border-line-strong text-sm font-semibold tabular text-ink-soft" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p className="text-sm text-ink-soft">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section id="statuses" className="surface overflow-hidden lg:col-span-2" aria-labelledby="statuses-h">
              <h2 id="statuses-h" className="panel-head">
                Complaint statuses
              </h2>
              <div className="relative overflow-x-auto">
                <table className="ledger">
                  <thead>
                    <tr>
                      <th scope="col">Status</th>
                      <th scope="col">Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STATUS_ORDER.map((key) => (
                      <tr key={key}>
                        <td className="w-40">
                          <StatusBadge status={key} size="sm" />
                        </td>
                        <td>{STATUS[key].hint}.</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section id="privacy" className="surface lg:col-start-3 lg:row-start-2 lg:row-span-2" aria-labelledby="notices-h">
              <h2 id="notices-h" className="panel-head">
                Important information
              </h2>
              <ul className="list-disc space-y-2 py-4 pl-9 pr-5 text-sm marker:text-ink-soft">
                {NOTICES.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </section>
        </div>
      </main>

      <footer className="border-t border-line bg-panel">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-ink-soft md:flex-row md:items-center md:justify-between md:px-6">
          <p>CampusVoice · Student complaint and grievance management</p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              <li>
                <Link to="/student" className="link">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/admin" className="link">
                  Admin Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="link">
                  Create a student account
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
