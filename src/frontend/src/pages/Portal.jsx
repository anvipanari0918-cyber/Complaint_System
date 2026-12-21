// Separate login pages for students (/student), staff (/staff) and the grievance cell (/admin).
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
      "Choose to stay anonymous: staff never see your name.",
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
  staff: {
    eyebrow: "Staff Login",
    roles: ["STAFF"],
    emailLabel: "Staff email",
    title: "Complaints sent to you.",
    lead: "Log in to see the complaints assigned to you, most urgent first.",
    side: "Every complaint has an owner and a deadline.",
    stepsTitle: "What you can do here",
    steps: [
      "See your queue of open complaints, sorted by deadline.",
      "Update the status with a remark the student can read.",
      "Reply to the student, or add internal notes that only staff and the grievance cell see.",
      "Overdue complaints are escalated to the grievance cell.",
    ],
    footer: <p className="text-center text-sm text-navy-soft">Faculty and staff accounts are created by the grievance cell. Ask them if you do not have one.</p>,
    other: { to: "/login", text: "Not staff? Choose another login" },
  },
  admin: {
    eyebrow: "Admin Login",
    roles: ["ADMIN"],
    emailLabel: "Admin email",
    title: "Grievance cell.",
    lead: "Log in to oversee every complaint, the people who handle them and the reports.",
    side: "Every complaint is seen through to the end.",
    stepsTitle: "What you can do here",
    steps: [
      "See open, overdue and escalated complaints at a glance.",
      "Assign complaints and take over escalated ones.",
      "Add staff accounts and set categories and deadlines.",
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
