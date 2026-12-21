import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { AuthProvider, RequireAuth, useAuth, HOME_BY_ROLE } from "./lib/auth";
import { ToastProvider } from "./components/Toast";
import AppShell from "./components/AppShell";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Portal from "./pages/Portal";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import Profile from "./pages/Profile";
import ComplaintList from "./pages/ComplaintList";
import ComplaintDetail from "./pages/ComplaintDetail";
import StudentDashboard from "./pages/student/StudentDashboard";
import NewComplaint from "./pages/student/NewComplaint";
import StaffDashboard from "./pages/staff/StaffDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminReports from "./pages/admin/AdminReports";

function Home() {
  const { user } = useAuth();
  return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
}

// Logged-in users who open a login page go straight to their dashboard, or, right after logging
// in, to the page that sent them to log in (state.from, an in-app path).
function GuestOnly({ children }) {
  const { user, ready } = useAuth();
  const { state } = useLocation();
  if (ready && user) {
    const from = typeof state?.from === "string" && state.from.startsWith("/app") ? state.from : null;
    return <Navigate to={from || HOME_BY_ROLE[user.role]} replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
            <Route path="/student" element={<GuestOnly><Portal kind="student" /></GuestOnly>} />
            <Route path="/staff" element={<GuestOnly><Portal kind="staff" /></GuestOnly>} />
            <Route path="/admin" element={<GuestOnly><Portal kind="admin" /></GuestOnly>} />
            <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route
              path="/app"
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<Home />} />
              <Route path="student" element={<RequireAuth roles={["STUDENT"]}><StudentDashboard /></RequireAuth>} />
              <Route path="staff" element={<RequireAuth roles={["STAFF"]}><StaffDashboard /></RequireAuth>} />
              <Route path="admin" element={<RequireAuth roles={["ADMIN"]}><AdminDashboard /></RequireAuth>} />
              <Route path="admin/users" element={<RequireAuth roles={["ADMIN"]}><AdminUsers /></RequireAuth>} />
              <Route path="admin/categories" element={<RequireAuth roles={["ADMIN"]}><AdminCategories /></RequireAuth>} />
              <Route path="admin/reports" element={<RequireAuth roles={["ADMIN"]}><AdminReports /></RequireAuth>} />
              <Route path="complaints" element={<ComplaintList />} />
              <Route path="complaints/new" element={<RequireAuth roles={["STUDENT"]}><NewComplaint /></RequireAuth>} />
              <Route path="complaints/:code" element={<ComplaintDetail />} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
