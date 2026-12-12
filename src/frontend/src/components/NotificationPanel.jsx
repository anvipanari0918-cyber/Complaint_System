// Bell button with unread count and a popover list of the user's notifications (FR-26, FR-27).
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { api } from "../lib/api";
import { relative } from "../lib/format";

const POLL_MS = 60000;

export function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15Z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

export function useNotifications() {
  const [data, setData] = useState({ items: [], unreadCount: 0 });
  const load = useCallback(() => api("/notifications?limit=15").then(setData).catch(() => {}), []);
  useEffect(() => {
    load();
    const t = setInterval(load, POLL_MS);
    return () => clearInterval(t);
  }, [load]);
  const markRead = async (n) => {
    if (n.isRead) return;
    await api(`/notifications/${n.id}/read`, { method: "PATCH" }).catch(() => {});
    setData((d) => ({ items: d.items.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)), unreadCount: Math.max(0, d.unreadCount - 1) }));
  };
  const markAll = async () => {
    await api("/notifications/read-all", { method: "PATCH" }).catch(() => {});
    setData((d) => ({ items: d.items.map((x) => ({ ...x, isRead: true })), unreadCount: 0 }));
  };
  return { ...data, load, markRead, markAll };
}

export function NotificationList({ items, onOpen, compact = false }) {
  if (!items.length) return <p className="px-5 py-8 text-center text-sm text-navy-soft">No notifications yet. Updates on your complaints will appear here.</p>;
  return (
    <ul className="divide-y divide-line">
      {items.map((n) => (
        <li key={n.id}>
          <button
            type="button"
            onClick={() => onOpen(n)}
            className={`flex w-full gap-3 text-left transition-colors hover:bg-ice/60 ${compact ? "px-4 py-3" : "px-5 py-4"}`}
          >
            <span className={`mt-2 h-2 w-2 flex-none rounded-full ${n.isRead ? "border border-navy/40" : "bg-tangerine"}`} aria-hidden="true" />
            <span className="min-w-0">
              <span className={`block text-sm ${n.isRead ? "" : "font-semibold"}`}>
                {n.message}
                {!n.isRead && <span className="sr-only"> (unread)</span>}
              </span>
              <span className="mt-0.5 block text-xs text-navy-soft">{relative(n.createdAt)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function NotificationPanel() {
  const { items, unreadCount, markRead, markAll, load } = useNotifications();
  const [open, setOpen] = useState(false);
  const btn = useRef(null);
  const panel = useRef(null);
  const panelId = useId();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    load();
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onClick = (e) => {
      if (!panel.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, load]);

  const openItem = async (n) => {
    await markRead(n);
    setOpen(false);
    if (n.complaintCode) navigate(`/app/complaints/${n.complaintCode}`);
  };

  return (
    <div className="relative">
      <button
        ref={btn}
        type="button"
        className="btn btn-quiet relative h-11 w-11 px-0"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <BellIcon />
        <span className="sr-only">Notifications{unreadCount ? `, ${unreadCount} unread` : ""}</span>
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-tangerine px-1 text-[0.65rem] font-bold text-navy tabular" aria-hidden="true">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div ref={panel} id={panelId} role="region" aria-label="Notifications" className="pop-in surface absolute right-0 z-40 mt-3 w-[min(24rem,calc(100vw-2rem))] overflow-hidden text-navy">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
            <h2 className="text-xl">Notifications</h2>
            {unreadCount > 0 && (
              <button type="button" className="link text-sm" onClick={markAll}>
                Mark all as read
              </button>
            )}
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            <NotificationList items={items} onOpen={openItem} compact />
          </div>
        </div>
      )}
    </div>
  );
}
