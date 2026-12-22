// "Check your inbox" panel with a resend button, used after registration and when an
// unconfirmed student tries to log in (FR-1).
import { useState } from "react";
import { api } from "../lib/api";
import { FormError } from "../components/ui";

export default function CheckEmail({ email, intro }) {
  const [state, setState] = useState("idle"); // idle | busy | sent
  const [error, setError] = useState(null);

  const resend = async () => {
    setState("busy");
    setError(null);
    try {
      await api("/auth/resend-verification", { method: "POST", body: { email } });
      setState("sent");
    } catch (err) {
      setError(err);
      setState("idle");
    }
  };

  return (
    <div className="space-y-4" role="status">
      <p className="rounded-[var(--radius-ui)] border border-success/30 bg-success-bg px-4 py-2.5 text-sm font-semibold text-success">Check your inbox</p>
      <p>
        {intro} We sent a confirmation link to <strong className="break-all">{email}</strong>.
      </p>
      <p className="text-ink-soft">Open the link within 48 hours to confirm your account. If it is not in your inbox, look in the spam folder.</p>
      <FormError error={error} />
      {state === "sent" ? (
        <p className="font-semibold">A new link is on its way. Earlier links no longer work.</p>
      ) : (
        <button type="button" className="btn btn-secondary" onClick={resend} disabled={state === "busy"}>
          {state === "busy" ? "Sending…" : "Send the link again"}
        </button>
      )}
    </div>
  );
}
