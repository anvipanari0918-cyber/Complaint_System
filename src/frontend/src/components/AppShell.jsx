// Layout for signed-in pages: navigation by role, notifications, user menu, mobile menu.
import { useEffect, useId, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth, ROLE_LABEL } from "../lib/auth";
import { BrandLockup } from "./Brand";
import NotificationPanel from "./NotificationPanel";

const LINKS = {
  STUDENT: [
    { to: "/app/student", label: "Overview", end: true },
    { to: "/app/complaints", label: "My complaints" },
  ],
  ADMIN: [
    { to: "/app/admin", label: "Overview", end: true },
    { to: "/app/complaints", label: "Complaints" },
    { to: "/app/admin/reports", label: "Reports" },
    { to: "/app/admin/users", label: "People" },
    { to: "/app/admin/categories", label: "Categories" },
  ],
};

// Module tabs in the white menu bar under the header: the current one is underlined in blue.
function navClass({ isActive }) {
  return [
    "-mb-px inline-flex items-center border-b-2 px-3 py-3 text-sm transition-colors",
    isActive ? "border-brand font-semibold text-brand" : "border-transparent text-ink hover:border-line-strong hover:text-brand",
  ].join(" ");
}

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "mousedown" && ref.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("mousedown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("mousedown", close);
    };
  }, [open]);
  return (
    <div className="relative" ref={ref}>
      <button type="button" className="btn btn-quiet gap-2 px-2 font-normal" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-xs font-semibold text-brand" aria-hidden="true">
          {initials(user.name)}
        </span>
        <span className="max-w-[12rem] truncate text-sm" aria-hidden="true">
          {user.name}
        </span>
        <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="sr-only">Account menu for {user.name}</span>
      </button>
      {open && (
        <div id={id} className="pop-in surface absolute right-0 z-40 mt-2 w-64 overflow-hidden text-ink shadow-[var(--shadow-pop)]">
          <div className="border-b border-line px-4 py-3">
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-ink-soft">{ROLE_LABEL[user.role]}</p>
          </div>
          <button type="button" className="block w-full px-4 py-2.5 text-left text-sm hover:bg-page" onClick={() => (setOpen(false), navigate("/app/profile"))}>
            Profile and password
          </button>
          <button type="button" className="block w-full border-t border-line px-4 py-2.5 text-left text-sm hover:bg-page" onClick={onLogout}>
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const links = LINKS[user.role];

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const doLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-panel focus:px-4 focus:py-2 focus:font-semibold">
        Skip to content
      </a>
      <header className="sticky top-0 z-30">
        <div className="on-navy bg-brand text-white">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <BrandLockup to={`/app`} />
              <span className="hidden border-l border-white/40 pl-3 text-sm text-white/90 md:inline">{user.role === "ADMIN" ? "Grievance Cell" : "Student Portal"}</span>
            </div>
            <div className="flex items-center gap-1">
              <NotificationPanel />
              <div className="hidden lg:block">
                <UserMenu user={user} onLogout={doLogout} />
              </div>
              <button type="button" className="btn btn-quiet h-10 w-10 px-0 lg:hidden" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((o) => !o)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                  {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
                </svg>
                <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
              </button>
            </div>
          </div>
        </div>
        <div className="hidden border-b border-line bg-panel lg:block">
          <nav aria-label="Main" className="mx-auto flex max-w-7xl gap-1 px-4 md:px-6">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {menuOpen && (
          <nav id="mobile-menu" aria-label="Main" className="drop-in border-b border-line bg-panel px-4 pb-4 lg:hidden">
            <ul>
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => `block border-b border-line py-3 ${isActive ? "font-semibold text-brand" : "text-ink"}`}>
                    {l.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/app/profile" className="block border-b border-line py-3 text-ink">
                  Profile and password
                </NavLink>
              </li>
            </ul>
            <div className="mt-4 flex items-center justify-between gap-4">
              <p className="text-sm text-ink-soft">
                {user.name} · {ROLE_LABEL[user.role]}
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={doLogout}>
                Log out
              </button>
            </div>
            {user.role === "STUDENT" && (
              <NavLink to="/app/complaints/new" className="btn btn-primary mt-4 w-full">
                Raise a complaint
              </NavLink>
            )}
          </nav>
        )}
      </header>
      <main id="main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-6 md:py-8" key={location.pathname}>
        <div className="page-in-fast">
          <Outlet />
        </div>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-ink-soft md:flex-row md:justify-between md:px-6">
          <p>CampusVoice · Student complaint and grievance management</p>
          <p>For help, contact the college grievance cell.</p>
        </div>
      </footer>
    </div>
  );
}
