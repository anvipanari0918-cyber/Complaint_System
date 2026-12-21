// Shared layout for login, registration and password pages: a navy side panel and the form card.
import { Link } from "react-router";
import { BrandLockup, Mark } from "../components/Brand";

export default function AuthLayout({ eyebrow, title, lead, side, children, after }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="on-navy bg-navy text-paper">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-5 md:px-8">
          <BrandLockup />
          <Link to="/" className="link text-sm">
            Back to home
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-12">
        <aside className="hidden lg:col-span-5 lg:block">
          <div className="on-navy sticky top-10 overflow-hidden rounded-[28px] bg-navy p-10 text-paper shadow-[var(--shadow-lift)]">
            <span className="absolute -right-14 -top-14 h-40 w-40 rounded-full bg-tangerine" aria-hidden="true" />
            <span className="absolute -bottom-24 -left-16 h-60 w-60 rounded-full bg-mist/20" aria-hidden="true" />
            <Mark className="relative h-12 w-12" />
            <p className="relative mt-24 font-display text-[2.6rem] leading-[1.08]">{side}</p>
            <p className="relative mt-8 text-sm text-ice/75">Confidential · Accountable · Transparent</p>
          </div>
        </aside>
        <section className="page-in lg:col-span-6 lg:col-start-7">
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="text-5xl md:text-6xl">{title}</h1>
          {lead && <p className="mt-4 text-lg text-navy-soft">{lead}</p>}
          <div className="surface mt-10 p-6 md:p-10">{children}</div>
          {after}
        </section>
      </main>
    </div>
  );
}
