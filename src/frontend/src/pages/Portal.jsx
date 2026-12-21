// Separate login pages for students (/student) and the grievance cell (/admin).
// Each explains its side and accepts only its own role (see LoginForm); /login links to them.
import { Link } from "react-router";
import AuthLayout from "./AuthLayout";
import LoginForm from "../components/LoginForm";

const PORTALS = {
  student: {
    eyebrow: "Student Login",
    roles: ["STUDENT"],
    emailLabel: "College email",
    title: "Raise and track your complaints.",
    lead: "Log in to raise a new complaint or see where an earlier one stands.",
    side: "Say it once, in writing, and follow it to the end.",
    stepsTitle: "What you can do here",
    steps: [
      "Raise a complaint in any category, with up to three photos or documents.",
      "Get a tracking ID at once and follow every status change.",
      "Choose to stay anonymous: the grievance cell never sees your name.",
      "Rate the fix, or reopen the complaint within seven days.",
    ],
    footer: (
      <p className="text-center text-sm text-navy-soft">
        No account yet?{" "}
        <Link to="/register" className="link font-semibold">
          Create a student account
        </Link>
        .
      </p>
    ),
    other: { to: "/login", text: "Not a student? Choose another login" },
  },
  admin: {
    eyebrow: "Admin Login",
    roles: ["ADMIN"],
    emailLabel: "Admin email",
    title: "Grievance cell.",
    lead: "Log in to receive, resolve and report on every complaint.",
    side: "Every complaint is seen through to the end.",
    stepsTitle: "What you can do here",
    steps: [
      "See open, overdue and escalated complaints at a glance.",
      "Update the status, reply to the student and keep internal notes.",
      "Assign complaints within the grievance cell; add members, categories and deadlines.",
      "Read reports and download them as CSV or PDF.",
    ],
    footer: <p className="text-center text-sm text-navy-soft">Admin accounts are created by an existing admin. There is no sign-up here.</p>,
    other: { to: "/login", text: "Not an admin? Choose another login" },
  },
};

export default function Portal({ kind }) {
  const p = PORTALS[kind];
  return (
    <AuthLayout
      eyebrow={p.eyebrow}
      title={p.title}
      lead={p.lead}
      side={p.side}
      after={
        <>
          <section aria-labelledby="portal-steps" className="mt-10">
            <h2 id="portal-steps" className="text-2xl">
              {p.stepsTitle}
            </h2>
            <ul className="mt-4 space-y-3 text-navy-soft">
              {p.steps.map((s) => (
                <li key={s} className="flex gap-3">
                  <span className="dot-accent mt-2.5 shrink-0" aria-hidden="true" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>
          <p className="mt-10 text-sm">
            <Link to={p.other.to} className="link">
              {p.other.text}
            </Link>
          </p>
        </>
      }
    >
      <LoginForm emailLabel={p.emailLabel} footer={p.footer} allowedRoles={p.roles} />
    </AuthLayout>
  );
}
