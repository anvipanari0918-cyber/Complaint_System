import { createContext, useCallback, useContext, useRef, useState } from "react";

// Short confirmations ("Status updated") in a polite live region, so screen readers announce them.
const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const timer = useRef(null);
  const announce = useCallback((text) => {
    clearTimeout(timer.current);
    setMsg({ text, key: Date.now() });
    timer.current = setTimeout(() => setMsg(null), 4500);
  }, []);
  return (
    <ToastContext.Provider value={announce}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-5 z-50 flex justify-center md:inset-x-auto md:right-6 md:justify-end">
        {msg && (
          <p key={msg.key} className="pop-in surface flex items-center gap-3 px-4 py-3 text-sm font-semibold">
            <span className="dot-accent" aria-hidden="true" />
            {msg.text}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
