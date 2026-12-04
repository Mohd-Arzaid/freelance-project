import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiLogOut, FiMenu, FiShoppingBag, FiUser, FiX } from "react-icons/fi";

import useLogout from "@/hooks/useLogout";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

const publicNavLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/contact", label: "Contact" },
];

const accountNavLinks = [
  { href: "/profile", label: "Profile" },
  { href: "/addresses", label: "Addresses" },
];

export default function Navbar() {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { handleLogout, isLoggingOut } = useLogout({ redirectTo: "/" });

  const closeMenu = () => setIsMenuOpen(false);

  const navLinks = user
    ? [...publicNavLinks, ...accountNavLinks]
    : publicNavLinks;

  const isActive = (href) =>
    href === "/"
      ? location.pathname === "/"
      : location.pathname === href ||
        location.pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          Elite NonVeg.
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={cn(
                "relative text-sm font-medium uppercase transition-colors",
                isActive(link.href)
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-primary" />
              )}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/cart"
            onClick={closeMenu}
            className="relative rounded-full p-2 text-foreground transition-colors hover:bg-surface"
            aria-label="Cart"
          >
            <FiShoppingBag size={22} strokeWidth={1.75} />
            {itemCount > 0 ? (
              <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            ) : null}
          </Link>

          <Link
            to={user ? "/profile" : "/login"}
            onClick={closeMenu}
            className="rounded-full p-2 text-foreground transition-colors hover:bg-surface"
            aria-label={user ? "Profile" : "Sign in"}
          >
            <FiUser size={22} strokeWidth={1.75} />
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="cursor-pointer p-1 text-2xl text-foreground md:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </nav>

      {isMenuOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <div className="flex flex-col px-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={closeMenu}
                className="rounded-md px-2 py-3 text-muted-foreground transition hover:bg-surface hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}

            {user ? (
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => {
                  closeMenu();
                  handleLogout();
                }}
                className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border py-3 text-sm font-medium text-destructive transition hover:bg-surface disabled:opacity-60"
              >
                <FiLogOut size={16} />
                {isLoggingOut ? "Signing out..." : "Sign out"}
              </button>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="mt-4 block rounded-lg bg-primary py-3 text-center text-sm font-medium text-primary-foreground transition hover:bg-primary-hover"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
