import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// Short confirmations ("Status updated") in a polite live region, so screen readers announce them.
// The toast rises from the bottom and leaves the same way; its timer pauses while it is hovered or
// the tab is hidden, so nobody loses a message they are still reading.
const ToastContext = createContext(() => {});
const SHOW_MS = 4500;
const LEAVE_MS = 180;

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(null);
  const remaining = useRef(SHOW_MS);
  const started = useRef(0);
  const paused = useRef(false);

  const clear = () => clearTimeout(timer.current);
  const run = useCallback((ms) => {
    clear();
    paused.current = false;
    started.current = Date.now();
    remaining.current = ms;
    timer.current = setTimeout(() => {
      setLeaving(true);
      timer.current = setTimeout(() => (setMsg(null), setLeaving(false)), LEAVE_MS);
    }, ms);
  }, []);
  const pause = useCallback(() => {
    if (!timer.current || leaving || paused.current) return;
    clear();
    paused.current = true;
    remaining.current = Math.max(800, remaining.current - (Date.now() - started.current));
  }, [leaving]);
  const resume = useCallback(() => {
    if (msg && !leaving && paused.current) run(remaining.current);
  }, [msg, leaving, run]);

  const announce = useCallback(
    (text) => {
      setLeaving(false);
      setMsg({ text, key: Date.now() });
      run(SHOW_MS);
    },
    [run]
  );

  useEffect(() => {
    const onVisibility = () => (document.hidden ? pause() : resume());
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [pause, resume]);
  useEffect(() => clear, []);

  return (
    <ToastContext.Provider value={announce}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center md:inset-x-auto md:right-6 md:justify-end">
        {msg && (
          <p
            key={msg.key}
            className={`toast pointer-events-auto flex items-center gap-3 rounded-[var(--radius-ui)] border border-success/30 bg-success-bg px-4 py-2.5 text-sm font-semibold text-success shadow-[var(--shadow-pop)] ${leaving ? "is-leaving" : ""}`}
            onPointerEnter={pause}
            onPointerLeave={resume}
          >
            {msg.text}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
