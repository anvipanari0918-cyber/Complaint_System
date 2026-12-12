// FR-1: the confirmation link (/verify-email?token=…) confirms the account and logs the student in.
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import AuthLayout from "./AuthLayout";
import { useAuth, HOME_BY_ROLE } from "../lib/auth";
import { FormError, Loading } from "../components/ui";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const started = useRef(false); // a token works once, so post it only once (React may run effects twice)

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verifyEmail(token)
      .then((user) => navigate(HOME_BY_ROLE[user.role], { replace: true, state: { welcome: true } }))
      .catch(setError);
  }, [token, verifyEmail, navigate]);

  const side = "Your concerns, on record, with a name and a date beside every reply.";
  if (token && !error)
    return (
      <AuthLayout title="Confirming your email…" side={side}>
        <Loading label="Confirming" />
      </AuthLayout>
    );
  return (
    <AuthLayout title="This link did not work." side={side}>
      <div className="space-y-6">
        <FormError error={error || { message: "The link is incomplete. Open it again from the email." }} />
        <p>Links work once and for 48 hours. Log in with your email and password to get a new one.</p>
        <Link to="/login" className="btn btn-primary">
          Go to log in
        </Link>
      </div>
    </AuthLayout>
  );
}
