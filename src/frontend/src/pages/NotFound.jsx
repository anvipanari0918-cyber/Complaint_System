import { Link } from "react-router";
import AuthLayout from "./AuthLayout";

export default function NotFound() {
  return (
    <AuthLayout title="Page not found" lead="The link may be mistyped, or the page may have moved.">
      <Link to="/" className="btn btn-primary">
        Go to the home page
      </Link>
    </AuthLayout>
  );
}
