import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer>
      <div className="mx-auto mt-16 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-border px-4 py-10 text-sm text-muted-foreground sm:px-6 md:flex-row lg:px-8">
        <div className="text-center md:text-left">
          <p className="font-semibold text-foreground">Elite.</p>
          <p className="mt-1">
            &copy; {new Date().getFullYear()} Elite Nonveg. Fresh meat &amp;
            seafood · Hyderabad.
          </p>
        </div>

        <div className="flex gap-6">
          <Link to="/" className="transition hover:text-foreground">
            Home
          </Link>
          <Link to="/addresses" className="transition hover:text-foreground">
            Addresses
          </Link>
          <Link to="/profile" className="transition hover:text-foreground">
            Profile
          </Link>
        </div>
      </div>
    </footer>
  );
}
