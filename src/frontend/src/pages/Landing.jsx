// Public landing page.
import { Link } from "react-router";
import { BrandLockup } from "../components/Brand";
import { LetterSketch, ConversationSketch } from "../components/Illustrations";
import { StatusBadge, StatusTrack, PriorityTag } from "../components/status";
import Reveal from "../components/Reveal";
import { HeroDecor, DecorLayer, QMark, Bubble } from "../components/Decor";
import { useAuth, HOME_BY_ROLE } from "../lib/auth";
import { STATUS } from "../lib/format";

function PublicNav() {
  const { user } = useAuth();
  return (
    <header className="on-navy bg-navy text-paper">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-paper focus:px-4 focus:py-2 focus:font-semibold focus:text-navy">
        Skip to content
      </a>
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
        <BrandLockup />
        <nav aria-label="Main" className="flex items-center gap-2 md:gap-1">
          {[
            ["#how", "How it works"],
            ["#statuses", "Tracking"],
            ["#privacy", "Privacy"],
          ].map(([href, label]) => (
            <a key={href} href={href} className="hidden rounded-full px-3.5 py-1.5 text-[0.92rem] text-ice/80 transition-colors hover:bg-paper/5 hover:text-paper md:inline">
              {label}
            </a>
          ))}
          {user ? (
            <Link to={HOME_BY_ROLE[user.role]} className="btn btn-secondary btn-sm md:ml-3">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm md:ml-3">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm hidden sm:inline-flex">
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

// The dashboard preview in the hero. Sample content, drawn with the real components.
function DashboardPreview() {
  return (
    <figure className="relative mx-auto w-full max-w-[31rem] lg:mx-0">
      <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-line bg-paper shadow-[var(--shadow-lift)]">
        <div className="flex items-center justify-between bg-navy px-4 py-3.5 text-paper min-[360px]:px-5">
          <span className="font-display text-xl">My complaints</span>
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-paper/30" />
            <span className="h-2 w-2 rounded-full bg-paper/30" />
            <span className="h-2 w-2 rounded-full bg-tangerine" />
          </span>
        </div>
        <div className="px-4 pb-6 pt-5 min-[360px]:px-6">
          <p className="code-tag text-xs text-navy-soft">CV-2027-000184</p>
          <p className="mt-1 font-display text-[1.75rem] leading-tight">Projector in room 204 is not working</p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <StatusBadge status="IN_PROGRESS" size="sm" />
            <PriorityTag priority="MEDIUM" />
            <span className="text-navy-soft">Due in 2 days</span>
          </div>
          <div className="mt-5">
            <StatusTrack status="IN_PROGRESS" />
          </div>
          <div className="mt-6 rounded-[var(--radius-ui)] bg-ice/60 px-4 py-3.5">
            <p className="eyebrow text-[0.65rem]">Latest update · Grievance cell</p>
            <p className="mt-1 font-display text-[1.15rem] italic leading-snug">“Technician booked for tomorrow, 10 am. The spare lamp is in stock.”</p>
          </div>
        </div>
        <ul className="divide-y divide-line border-t border-line text-sm">
          <li className="flex items-center justify-between gap-3 px-4 py-3 min-[360px]:px-6">
            <span className="truncate">Wi-Fi drops in hostel block C</span>
            <StatusBadge status="UNDER_REVIEW" size="sm" />
          </li>
          <li className="flex items-center justify-between gap-3 px-4 py-3 min-[360px]:px-6">
            <span className="truncate">Library closes before posted time</span>
            <StatusBadge status="RESOLVED" size="sm" />
          </li>
        </ul>
      </div>
      {/* A small floating card: the deadline promise. */}
      <div className="absolute -bottom-7 -left-6 hidden items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-paper shadow-[var(--shadow-lift)] sm:flex" aria-hidden="true">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-tangerine font-display text-lg text-navy">2</span>
        <span className="text-sm leading-tight">
          days to act on
          <br />
          urgent complaints
        </span>
      </div>
      <figcaption className="mt-10 text-right text-xs text-navy-soft">Sample view of a student dashboard</figcaption>
    </figure>
  );
}

// Two clear entry points for visitors who are not logged in.
function PortalChoice() {
  const doors = [
    { to: "/student", eyebrow: "For students", title: "Student Login", text: "Raise a complaint, get a tracking ID and follow it to resolution.", action: "Open student login" },
    { to: "/admin", eyebrow: "For the grievance cell", title: "Admin Login", text: "See every complaint, resolve it and keep students informed.", action: "Open admin login" },
  ];
  return (
    <section id="portals" aria-labelledby="portals-h" className="relative z-10 mx-auto max-w-6xl px-5 pb-16 md:px-8 md:pb-20">
      <h2 id="portals-h" className="text-4xl md:text-5xl">
        Who are you?
      </h2>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {doors.map((d) => (
          <Link key={d.to} to={d.to} className="surface card-lift group flex flex-col p-7 md:p-9">
            <span className="eyebrow">{d.eyebrow}</span>
            <span className="mt-3 font-display text-3xl md:text-[2.4rem]">{d.title}</span>
            <span className="mt-3 text-navy-soft">{d.text}</span>
            <span className="mt-6 inline-flex items-center gap-2 font-semibold">
              {d.action}
              <span className="btn-arrow" aria-hidden="true">
                →
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Minimal line icons for the commitment cards (decorative; the title carries the meaning).
function Icon({ name }) {
  const common = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  if (name === "Confidential")
    return (
      <svg {...common}>
        <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
        <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
        <path d="M12 14.6v2.2" />
      </svg>
    );
  if (name === "Accountable")
    return (
      <svg {...common}>
        <circle cx="10" cy="8" r="3.2" />
        <path d="M4 19.5c.6-3.3 3-5.2 6-5.2 1.3 0 2.5.3 3.4 1" />
        <circle cx="17.5" cy="16.5" r="3.5" />
        <path d="M17.5 14.9v1.8l1.2.8" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6Z" />
      <circle cx="12" cy="12" r="2.8" />
    </svg>
  );
}

const TRUST = [
  { title: "Confidential", text: "Raise sensitive issues anonymously. The grievance cell never sees your name, roll number or email." },
  { title: "Accountable", text: "Each complaint has a named owner and a deadline: 2, 5 or 7 days by priority." },
  { title: "Transparent", text: "Every status change is recorded with a remark you can read, from first report to fix." },
];

const STEPS = [
  { n: "01", title: "Raise it in two minutes", text: "Choose a category, describe what happened, add up to three photos or documents. You get a tracking ID at once." },
  { n: "02", title: "It reaches the right person", text: "Each category has a member of the grievance cell responsible for it. Nobody has to forward your message by hand." },
  { n: "03", title: "Follow every step", text: "See who is handling it, what they have done and when it is due. You are notified at every change." },
  { n: "04", title: "Close the loop", text: "Rate the fix, or reopen within seven days if the problem comes back. Overdue complaints rise to the grievance cell." },
];

export default function Landing() {
  const { user } = useAuth();
  const cta = user?.role === "STUDENT" ? "/app/complaints/new" : user ? HOME_BY_ROLE[user.role] : "/register";

  return (
    <div className="flex min-h-dvh flex-col">
      <PublicNav />
      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <HeroDecor />
          <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 gap-16 px-5 pb-20 pt-16 md:px-8 md:pt-24 lg:grid-cols-12 lg:gap-10 lg:pb-28">
            <div className="min-w-0 lg:col-span-7 lg:pr-4">
              <p className="page-in inline-flex items-center gap-2.5 rounded-full border border-line bg-paper/70 px-3.5 py-1.5 text-sm font-medium">
                <span className="dot-accent" aria-hidden="true" />
                Complaint &amp; grievance tracking
              </p>
              <h1 className="page-in mt-8 text-[3.3rem] leading-[0.98] sm:text-7xl lg:text-[5.6rem]">
                Every voice on campus deserves <em className="text-navy-soft">an answer.</em>
              </h1>
              <p className="page-in mt-8 max-w-xl text-lg leading-relaxed text-navy-soft md:text-xl" style={{ animationDelay: "80ms" }}>
                Raise a complaint in under two minutes, get a tracking ID, and follow it from <span className="font-medium text-navy">Submitted</span> to{" "}
                <span className="font-medium text-navy">Resolved</span>, knowing exactly who is handling it and by when. Built for students and the college's grievance cell.
              </p>
              <div className="page-in mt-10 flex flex-wrap items-center gap-x-7 gap-y-4" style={{ animationDelay: "140ms" }}>
                <Link to={cta} className="btn btn-primary px-7 py-3.5 text-base">
                  Raise a complaint
                  <span className="btn-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
                {!user && (
                  <Link to="/student" className="link text-[0.95rem] font-medium">
                    Track an existing complaint
                  </Link>
                )}
              </div>
            </div>
            <div className="page-in min-w-0 lg:col-span-5 lg:pt-4" style={{ animationDelay: "200ms" }}>
              <DashboardPreview />
            </div>
          </div>
        </section>

        {/* Two front doors: Student Login and Admin Login */}
        {!user && <PortalChoice />}

        {/* Trust bar */}
        <section aria-label="Our commitments" className="relative z-10 mx-auto max-w-6xl px-5 md:px-8">
          <ul className="grid gap-4 md:grid-cols-3">
            {TRUST.map((t, i) => (
              <Reveal as="li" key={t.title} delay={[0, 50, 90, 120][i] ?? i * 40} className="surface card-lift group h-full px-6 py-7 md:px-7">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-ice text-navy transition-colors duration-300 group-hover:bg-tangerine/35">
                  <Icon name={t.title} />
                </span>
                <p className="mt-5 font-display text-[1.75rem] leading-none">{t.title}</p>
                <p className="mt-3 text-[0.95rem] text-navy-soft">{t.text}</p>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* How it works: heading column left, steps right. */}
        <div className="relative">
        <DecorLayer>
          <QMark size="6rem" tone="slate" opacity={0.18} at={{ right: "2%", top: "6%" }} rotate={10} motion="c" delay={4} show="wide" />
          <QMark size="2.4rem" tone="peach" opacity={0.5} at={{ left: "3%", top: "12%" }} rotate={-12} motion="a" delay={8} show="wide" />
          <Bubble w={74} h={44} kind="lines" glass opacity={0.8} at={{ left: "2%", bottom: "10%" }} motion="b" delay={6} show="wide" />
          <QMark size="2rem" tone="navy" opacity={0.16} at={{ right: "5%", bottom: "6%" }} rotate={-8} motion="d" delay={2} show="wide" />
        </DecorLayer>
        <section id="how" className="relative z-10 mx-auto grid max-w-6xl gap-12 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="eyebrow">How it works</p>
            <h2 className="mt-4 text-5xl md:text-6xl">From a corridor conversation to a record.</h2>
            <p className="mt-5 text-navy-soft">Complaints told in person are easily forgotten. Written down here, they are routed, timed and answered.</p>
            <LetterSketch className="mt-10 hidden w-56 lg:block" />
          </Reveal>
          <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.n} delay={[0, 40, 70, 110, 140][i] ?? i * 35} className={`surface card-lift p-6 md:p-7 ${i % 2 ? "sm:translate-y-8" : ""}`}>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ice font-semibold tabular text-navy" aria-hidden="true">
                  {s.n}
                </span>
                <h3 className="mt-5 text-[1.9rem]">{s.title}</h3>
                <p className="mt-2 text-[0.95rem] text-navy-soft">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </section>
        </div>

        {/* Statuses */}
        <section id="statuses" className="on-navy relative bg-navy text-paper">
          <DecorLayer>
            <QMark size="9rem" tone="paper" opacity={0.06} at={{ right: "1%", top: "4%" }} rotate={12} motion="e" show="wide" />
            <QMark size="2.6rem" tone="peach" opacity={0.4} at={{ left: "2.5%", top: "10%" }} rotate={-10} motion="a" delay={5} show="wide" />
            <Bubble w={64} h={38} kind="dots" tone="ice" opacity={0.18} at={{ left: "3%", bottom: "8%" }} motion="c" delay={9} show="wide" />
          </DecorLayer>
          <div className="relative z-10 mx-auto max-w-6xl px-5 py-24 md:px-8 md:py-28">
            <Reveal className="grid gap-6 md:grid-cols-12">
              <div className="md:col-span-6">
                <p className="eyebrow text-mist">Tracking</p>
                <h2 className="mt-4 text-5xl md:text-6xl">Seven words, one clear meaning each.</h2>
              </div>
              <p className="self-end text-ice/80 md:col-span-5 md:col-start-8">
                Each status has its own label, colour and mark, so you can read where a complaint stands at a glance, on any screen.
              </p>
            </Reveal>
            <dl className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Object.entries(STATUS).map(([key, s], i) => (
                <Reveal key={key} delay={(i % 4) * 70} className="flex flex-col gap-3 rounded-[var(--radius-card)] bg-paper/[0.06] p-5 ring-1 ring-paper/10">
                  <dt>
                    <StatusBadge status={key} />
                  </dt>
                  <dd className="text-[0.95rem] text-ice/80">{s.hint}.</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>

        {/* Students and the grievance cell: two unequal columns. */}
        <section className="mx-auto grid max-w-6xl gap-8 px-5 py-24 md:px-8 md:py-32 lg:grid-cols-12">
          <Reveal className="surface card-lift p-8 md:p-10 lg:col-span-7">
            <p className="eyebrow">For students</p>
            <h2 className="mt-4 text-5xl md:text-[3.4rem]">Say it once. Follow it to the end.</h2>
            <ul className="mt-8 space-y-3 text-[1.02rem]">
              {[
                "One form for hostel, academics, library, transport, exams, fees and more.",
                "A tracking ID like a courier number, and a timeline of every action taken.",
                "Mark something urgent with a reason, and it moves to the 2-day deadline.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-2 h-2 w-2 flex-none rounded-full bg-tangerine ring-1 ring-navy/20" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120} className="card-lift rounded-[var(--radius-card)] bg-mist/45 p-8 md:p-10 lg:col-span-5">
            <ConversationSketch className="mb-8 w-48" />
            <p className="eyebrow text-navy">For the grievance cell</p>
            <h2 className="mt-4 text-5xl md:text-[3.4rem]">A queue, not an inbox.</h2>
            <p className="mt-5">
              Complaints arrive already sorted by category and deadline. Update the status, reply to the student, keep internal notes private, and share the work among the members of the cell.
            </p>
          </Reveal>
        </section>

        {/* Privacy pledge */}
        <section id="privacy" className="mx-auto max-w-6xl px-5 pb-28 md:px-8">
          <Reveal className="relative overflow-hidden rounded-[28px] bg-tangerine px-6 py-14 md:px-16 md:py-20">
            <span className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-paper/25" aria-hidden="true" />
            <div className="relative grid gap-10 md:grid-cols-12">
              <blockquote className="md:col-span-7">
                <p className="font-display text-4xl leading-tight md:text-[3.1rem]">
                  Ragging and harassment complaints go straight to the grievance cell, always at the highest priority, and can be raised anonymously.
                </p>
              </blockquote>
              <div className="flex flex-col justify-end gap-6 md:col-span-4 md:col-start-9">
                <p>Anonymous complaints stay linked to your account only so that you can track them. No grievance cell page, notification or report shows who raised them.</p>
                <Link to={cta} className="btn self-start bg-navy text-paper hover:-translate-y-px hover:bg-navy-deep">
                  Raise a complaint
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="on-navy bg-navy text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-12 md:px-8">
          <div className="md:col-span-6">
            <BrandLockup />
            <p className="mt-5 max-w-sm text-sm text-ice/75">An online complaint and grievance tracking system for students and the college's grievance cell.</p>
          </div>
          <nav aria-label="Footer" className="text-sm md:col-span-3 md:col-start-10">
            <ul className="space-y-2.5">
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
              <li>
                <a href="#privacy" className="link">
                  Privacy and anonymity
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
