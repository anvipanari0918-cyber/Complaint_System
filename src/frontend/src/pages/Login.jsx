import { Link } from "react-router";
import AuthLayout from "./AuthLayout";
import LoginForm from "../components/LoginForm";

export default function Login() {
  return (
    <AuthLayout title="Welcome back." lead="Log in to raise a complaint or see where yours stands." side="A complaint that is written down can be followed up.">
      <LoginForm
        footer={
          <p className="text-center text-sm text-navy-soft">
            New here?{" "}
            <Link to="/register" className="link font-semibold">
              Create a student account
            </Link>
            . Faculty and staff accounts are created by the grievance cell. You can also use the{" "}
            <Link to="/student" className="link">
              student portal
            </Link>{" "}
            or the{" "}
            <Link to="/staff" className="link">
              staff portal
            </Link>
            .
          </p>
        }
      />
    </AuthLayout>
  );
}
