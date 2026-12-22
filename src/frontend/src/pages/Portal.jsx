// Separate login pages for students (/student) and the grievance cell (/admin).
// Each explains its side and accepts only its own role (see LoginForm); /login links to them.
import { Link } from "react-router";
import AuthLayout from "./AuthLayout";
import LoginForm from "../components/LoginForm";

const PORTALS = {
  student: {
    roles: ["STUDENT"],
    emailLabel: "College email",
    title: "Student Login",
    lead: "Log in with your college email to raise a new complaint or track an earlier one.",
    stepsTitle: "Student services",
    steps: [
      "Raise a complaint in any category, with up to three photos or documents.",
      "Get a tracking ID at once and follow every status change.",
      "Choose to stay anonymous: the grievance cell never sees your name.",
      "Rate the fix, or reopen the complaint within seven days.",
    ],
    footer: (
      <p className="text-center text-sm text-ink-soft">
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
    roles: ["ADMIN"],
    emailLabel: "Admin email",
    title: "Admin Login",
    lead: "For members of the college grievance cell.",
    stepsTitle: "Grievance cell services",
    steps: [
      "See open, overdue and escalated complaints at a glance.",
      "Update the status, reply to the student and keep internal notes.",
      "Assign complaints within the grievance cell; add members, categories and deadlines.",
      "Read reports and download them as CSV or PDF.",
    ],
    footer: <p className="text-center text-sm text-ink-soft">Admin accounts are created by an existing admin. There is no sign-up here.</p>,
    other: { to: "/login", text: "Not an admin? Choose another login" },
  },
};

export default function Portal({ kind }) {
  const p = PORTALS[kind];
  return (
    <AuthLayout
      title={p.title}
      lead={p.lead}
      after={
        <>
          <section aria-labelledby="portal-steps" className="surface mt-4">
            <h2 id="portal-steps" className="panel-head">
              {p.stepsTitle}
            </h2>
            <ul className="list-disc space-y-1.5 py-3 pl-9 pr-5 text-sm marker:text-ink-soft">
              {p.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
          <p className="mt-4 text-sm">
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
