import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { api, hasToken, setToken, setUnauthorizedHandler } from "./api";

const AuthContext = createContext(null);

export const HOME_BY_ROLE = { STUDENT: "/app/student", STAFF: "/app/staff", ADMIN: "/app/admin" };
export const ROLE_LABEL = { STUDENT: "Student", STAFF: "Faculty / staff", ADMIN: "Grievance cell" };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!hasToken());

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!hasToken()) return;
    api("/me")
      .then((d) => setUser(d.user))
      .catch(() => logout())
      .finally(() => setReady(true));
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const d = await api("/auth/login", { method: "POST", body: { email, password } });
    setToken(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  // Returns { user, verificationRequired }. Without verification the student is logged in at once.
  const register = useCallback(async (fields) => {
    const d = await api("/auth/register", { method: "POST", body: fields });
    if (d.token) {
      setToken(d.token);
      setUser(d.user);
    }
    return d;
  }, []);

  // FR-1: the link in the confirmation email logs the student in.
  const verifyEmail = useCallback(async (emailToken) => {
    const d = await api("/auth/verify-email", { method: "POST", body: { token: emailToken } });
    setToken(d.token);
    setUser(d.user);
    return d.user;
  }, []);

  const value = useMemo(() => ({ user, ready, login, register, verifyEmail, logout, setUser }), [user, ready, login, register, verifyEmail, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

// Route guard: sends visitors to login, and users without the role to their own home.
export function RequireAuth({ roles, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <p className="px-6 py-24 text-center text-navy-soft">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
  return children;
}
