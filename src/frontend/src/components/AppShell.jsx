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
  STAFF: [
    { to: "/app/staff", label: "My queue", end: true },
    { to: "/app/complaints", label: "All assigned" },
  ],
  ADMIN: [
    { to: "/app/admin", label: "Overview", end: true },
    { to: "/app/complaints", label: "Complaints" },
    { to: "/app/admin/reports", label: "Reports" },
    { to: "/app/admin/users", label: "People" },
    { to: "/app/admin/categories", label: "Categories" },
  ],
};

function navClass({ isActive }) {
  return [
    "rounded-full px-3.5 py-1.5 text-[0.92rem] transition-colors",
    isActive ? "bg-paper/10 font-semibold text-tangerine" : "text-ice/80 hover:bg-paper/5 hover:text-paper",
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
      <button type="button" className="btn btn-quiet gap-2.5 px-1.5" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-mist text-sm font-semibold text-navy" aria-hidden="true">
          {initials(user.name)}
        </span>
        <span className="sr-only">Account menu for {user.name}</span>
      </button>
      {open && (
        <div id={id} className="pop-in surface absolute right-0 z-40 mt-3 w-64 overflow-hidden text-navy">
          <div className="border-b border-line px-5 py-4">
            <p className="font-semibold">{user.name}</p>
            <p className="text-sm text-navy-soft">{ROLE_LABEL[user.role]}</p>
          </div>
          <button type="button" className="block w-full px-5 py-3 text-left text-sm hover:bg-ice/60" onClick={() => (setOpen(false), navigate("/app/profile"))}>
            Profile and password
          </button>
          <button type="button" className="block w-full border-t border-line px-5 py-3 text-left text-sm hover:bg-ice/60" onClick={onLogout}>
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
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-paper focus:px-4 focus:py-2 focus:font-semibold">
        Skip to content
      </a>
      <header className="on-navy sticky top-0 z-30 bg-navy text-paper shadow-[0_10px_30px_-18px_rgb(15_30_51/0.8)]">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
          <BrandLockup to={`/app`} />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            {user.role === "STUDENT" && (
              <NavLink to="/app/complaints/new" className="btn btn-primary btn-sm mr-2 hidden sm:inline-flex">
                Raise a complaint
              </NavLink>
            )}
            <NotificationPanel />
            <div className="hidden lg:block">
              <UserMenu user={user} onLogout={doLogout} />
            </div>
            <button type="button" className="btn btn-quiet h-11 w-11 px-0 lg:hidden" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((o) => !o)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
              </svg>
              <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-menu" aria-label="Main" className="drop-in border-t border-paper/15 px-5 pb-6 pt-2 lg:hidden">
            <ul>
              {links.map((l) => (
                <li key={l.to}>
                  <NavLink to={l.to} end={l.end} className={({ isActive }) => `flex items-center justify-between border-b border-paper/15 py-3.5 text-lg ${isActive ? "font-semibold text-tangerine" : "text-paper"}`}>
                    {({ isActive }) => (
                      <>
                        {l.label}
                        {isActive && <span className="dot-accent" aria-hidden="true" />}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/app/profile" className="block border-b border-paper/15 py-3.5 text-lg text-paper">
                  Profile and password
                </NavLink>
              </li>
            </ul>
            <div className="mt-5 flex items-center justify-between gap-4">
              <p className="text-sm text-ice/80">
                {user.name} · {ROLE_LABEL[user.role]}
              </p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={doLogout}>
                Log out
              </button>
            </div>
            {user.role === "STUDENT" && (
              <NavLink to="/app/complaints/new" className="btn btn-primary mt-5 w-full sm:hidden">
                Raise a complaint
              </NavLink>
            )}
          </nav>
        )}
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 md:px-8 md:py-16" key={location.pathname}>
        <div className="page-in-fast">
          <Outlet />
        </div>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-sm text-navy-soft md:flex-row md:justify-between md:px-8">
          <p>CampusVoice · Complaint and grievance tracking</p>
          <p>Every complaint has a tracking ID, an owner and a deadline.</p>
        </div>
      </footer>
    </div>
  );
}
