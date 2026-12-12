import { Link } from "react-router";
import { Ornament } from "../components/ui";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-6 text-center">
      <Ornament className="mb-8" />
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-4 text-5xl">Nothing filed under this address.</h1>
      <p className="mt-4 text-navy-soft">The link may be mistyped, or the page may have moved.</p>
      <Link to="/" className="btn btn-primary mt-8">
        Go to the home page
      </Link>
    </main>
  );
}
