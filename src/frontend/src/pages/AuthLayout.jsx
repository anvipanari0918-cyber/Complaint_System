// Shared layout for login, registration and password pages: the blue header bar, then one centred
// form panel with its title strip. `side` is an optional short note shown under the panel.
import { Link } from "react-router";
import { BrandLockup } from "../components/Brand";

export default function AuthLayout({ title, lead, side, children, after, wide = false }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="on-navy bg-brand text-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6">
          <BrandLockup />
          <Link to="/" className="link text-sm">
            Back to home
          </Link>
        </div>
      </header>
      <main id="main" className={`page-in mx-auto w-full flex-1 px-4 py-8 md:py-12 ${wide ? "max-w-2xl" : "max-w-lg"}`}>
        <section className="surface">
          <div className="border-b border-line px-5 py-4 md:px-6">
            <h1 className="text-xl">{title}</h1>
            {lead && <p className="mt-1 text-sm text-ink-soft">{lead}</p>}
          </div>
          <div className="px-5 py-5 md:px-6 md:py-6">{children}</div>
        </section>
        {after}
        {side && <p className="mt-6 text-center text-xs text-ink-soft">{side}</p>}
      </main>
      <footer className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-ink-soft md:px-6">CampusVoice · Student complaint and grievance management</p>
      </footer>
    </div>
  );
}
