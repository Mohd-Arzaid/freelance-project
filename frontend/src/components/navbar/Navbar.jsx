import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FiChevronDown,
  FiLogOut,
  FiMenu,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { FaShoppingBag, FaUser, FaWallet } from "react-icons/fa";

import { getActiveCategories } from "@/api-services/category.service";
import useLogout from "@/hooks/useLogout";
import {
  buildProductParams,
  parseCuttingOptionParam,
  parsePriceParam,
} from "@/lib/product-query-params";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const { handleLogout, isLoggingOut } = useLogout({ redirectTo: "/" });

  const [categories, setCategories] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [searchCategory, setSearchCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const shopRef = useRef(null);
  const accountRef = useRef(null);

  const closeMenu = () => setIsMenuOpen(false);
  const closeShop = () => setIsShopOpen(false);
  const closeAccount = () => setIsAccountOpen(false);

  const isHomeActive = location.pathname === "/";
  const isShopActive = location.pathname.startsWith("/products");
  const isContactActive = location.pathname === "/contact";

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getActiveCategories();
        setCategories(response?.data || []);
      } catch (error) {
        console.error(
          "GET ACTIVE CATEGORIES API ERROR............",
          error.response?.data || error.message,
        );
      }
    };

    loadCategories();
  }, []);

  // Close shop / account dropdowns on outside click
  useEffect(() => {
    const onPointerDown = (event) => {
      if (!shopRef.current?.contains(event.target)) {
        closeShop();
      }
      if (!accountRef.current?.contains(event.target)) {
        closeAccount();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Close menus on route change
  useEffect(() => {
    closeMenu();
    closeShop();
    closeAccount();
  }, [location.pathname, location.search]);

  // Sync header search UI from /products URL
  useEffect(() => {
    if (!location.pathname.startsWith("/products")) return;

    const params = new URLSearchParams(location.search);
    setSearchCategory(params.get("category")?.trim() || "all");
    setSearchQuery(params.get("search")?.trim() || "");
  }, [location.pathname, location.search]);

  const runHeaderSearch = (overrides = {}) => {
    const nextCategory =
      overrides.category !== undefined ? overrides.category : searchCategory;
    const nextQuery =
      overrides.search !== undefined ? overrides.search : searchQuery;
    const trimmed = String(nextQuery || "").trim();
    const category =
      nextCategory && nextCategory !== "all" ? nextCategory : "";

    let minPrice = null;
    let maxPrice = null;
    let cuttingOption = null;

    // Preserve price/cut filters when already browsing the catalog
    if (location.pathname.startsWith("/products")) {
      const current = new URLSearchParams(location.search);
      minPrice = parsePriceParam(current.get("minPrice"));
      maxPrice = parsePriceParam(current.get("maxPrice"));
      cuttingOption = parseCuttingOptionParam(current.get("cuttingOption"));
    }

    const params = buildProductParams({
      category,
      search: trimmed,
      minPrice,
      maxPrice,
      cuttingOption,
    });
    const query = new URLSearchParams(params).toString();

    navigate(query ? `/products?${query}` : "/products");
    closeMenu();
  };

  const handleCategoryChange = (event) => {
    const nextCategory = event.target.value;
    setSearchCategory(nextCategory);
    runHeaderSearch({ category: nextCategory });
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    runHeaderSearch();
  };

  const handleComingSoon = (label) => {
    toast(`${label} coming soon`);
    closeMenu();
    closeShop();
    closeAccount();
  };

  const navLinkClass =
    "relative text-sm font-semibold uppercase text-white transition-colors hover:text-white";

  const mobileLinkClass =
    "rounded-md px-2 py-3 text-[#38252a] transition hover:bg-[#fff0f2] hover:text-[#d32323]";

  const dropdownLinkClass =
    "block rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap text-[#444] transition hover:bg-[#fff0f2] hover:text-[#d32323]";

  const iconBtnClass =
    "relative rounded-full p-2 text-white transition-colors hover:bg-white/10";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-brand bg-brand font-sans">
      <div
        className={cn(
          "relative mx-auto grid w-full max-w-7xl items-center",
          "grid-cols-[auto_minmax(0,1fr)_auto] gap-2 px-4 py-2",
          "min-[651px]:grid-cols-[auto_auto_minmax(170px,1fr)_auto] min-[651px]:gap-3",
          "sm:px-6 lg:grid-cols-[auto_minmax(max-content,1fr)_minmax(260px,320px)_auto] lg:gap-4 lg:px-8",
        )}
      >
        {/* Hamburger — mobile / tablet */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
          className="cursor-pointer text-2xl text-white lg:hidden"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <FiX /> : <FiMenu />}
        </button>

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center"
          aria-label="Elite NonVeg home"
        >
          <img
            src="/images/elite-logo.png"
            alt="Elite Non-Veg"
            className="h-12 w-auto object-contain sm:h-16"
          />
        </Link>

        {/* Desktop nav */}
        <nav
          className="hidden items-center gap-8 lg:flex"
          aria-label="Main menu"
        >
          <span className="grow-3 basis-0" aria-hidden="true" />

          <Link to="/" className={navLinkClass}>
            Home
            {isHomeActive ? (
              <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-white" />
            ) : null}
          </Link>
          <Link to="/#about" className={navLinkClass}>
            About
          </Link>

          <div ref={shopRef} className="relative">
            <button
              type="button"
              onClick={() => setIsShopOpen((open) => !open)}
              className={cn(navLinkClass, "inline-flex items-center gap-1")}
              aria-expanded={isShopOpen}
            >
              Shop
              <FiChevronDown
                className={cn(
                  "size-4 transition-transform",
                  isShopOpen && "rotate-180",
                )}
              />
              {isShopActive ? (
                <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-white" />
              ) : null}
            </button>

            {isShopOpen ? (
              <div
                className="absolute top-full left-0 z-50 mt-2 min-w-40 rounded-[10px] border border-[#f0e3e3] bg-white p-1 shadow-[0_12px_28px_rgba(31,15,15,0.14)]"
                aria-label="Shop categories"
              >
                <Link
                  to="/products"
                  onClick={closeShop}
                  className={dropdownLinkClass}
                >
                  All products
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category.id || category.slug}
                    to={`/products?category=${encodeURIComponent(category.slug)}`}
                    onClick={closeShop}
                    className={dropdownLinkClass}
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => handleComingSoon("Blog")}
            className={navLinkClass}
          >
            Blog
          </button>
          <Link to="/contact" className={navLinkClass}>
            Contact
            {isContactActive ? (
              <span className="absolute -bottom-2 left-0 h-0.5 w-full rounded-full bg-white" />
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => handleComingSoon("FAQ")}
            className={navLinkClass}
          >
            FAQ
          </button>

          <span className="grow-7 basis-0" aria-hidden="true" />
        </nav>

        {/* Search */}
        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className={cn(
            "flex h-10 w-full overflow-hidden rounded-xl border border-[#e7e7e7] bg-white",
            "max-[650px]:col-span-full max-[650px]:row-start-2",
            "focus-within:ring-2 focus-within:ring-white/80",
          )}
        >
          <div className="relative shrink-0 border-r border-[#eee]">
            <select
              value={searchCategory}
              onChange={handleCategoryChange}
              className="h-full appearance-none bg-white py-0 pl-3 pr-7 text-sm font-medium text-[#555] outline-none max-[650px]:pl-2.5 max-[650px]:pr-6 max-[650px]:text-xs"
              aria-label="Search category"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option
                  key={category.id || category.slug}
                  value={category.slug}
                >
                  {category.name}
                </option>
              ))}
            </select>
            <FiChevronDown
              size={14}
              className="pointer-events-none absolute top-1/2 right-1.5 -translate-y-1/2 text-[#555] max-[650px]:right-1"
              aria-hidden="true"
            />
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-1 px-1.5 text-brand">
            <button
              type="submit"
              className="grid size-8 shrink-0 place-items-center rounded-lg text-brand transition hover:bg-[#fff0f2]"
              aria-label="Search products"
            >
              <FiSearch size={16} aria-hidden="true" />
            </button>
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search products"
              className="w-full min-w-0 bg-transparent text-sm text-[#1a1a1a] outline-none placeholder:text-[#62585a]"
              aria-label="Search products"
            />
          </div>
        </form>

        {/* Actions */}
        <div
          className={cn(
            "flex items-center gap-2",
            "max-[650px]:col-start-3 max-[650px]:row-start-1",
          )}
        >
          {user ? (
            <div ref={accountRef} className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setIsAccountOpen((open) => !open)}
                className={iconBtnClass}
                title="My Account"
                aria-label="Account menu"
                aria-expanded={isAccountOpen}
              >
                <FaUser size={22} />
              </button>

              {isAccountOpen ? (
                <div
                  className="absolute top-full right-0 z-50 mt-2 min-w-44 rounded-[10px] border border-[#f0e3e3] bg-white p-1 shadow-[0_12px_28px_rgba(31,15,15,0.14)]"
                  aria-label="Account menu"
                >
                  <Link
                    to="/profile"
                    onClick={closeAccount}
                    className={dropdownLinkClass}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/orders"
                    onClick={closeAccount}
                    className={dropdownLinkClass}
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/addresses"
                    onClick={closeAccount}
                    className={dropdownLinkClass}
                  >
                    Addresses
                  </Link>
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => {
                      closeAccount();
                      handleLogout();
                    }}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-md border-t border-[#f0e3e3] px-3 py-2 text-sm font-semibold text-[#d32323] transition hover:bg-[#fff0f2] disabled:opacity-60"
                  >
                    <FiLogOut size={14} aria-hidden="true" />
                    {isLoggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className={cn(iconBtnClass, "hidden lg:inline-flex")}
              title="Sign in"
              aria-label="Sign in"
            >
              <FaUser size={22} />
            </Link>
          )}

          {/* Mobile / tablet account — menu panel has full links */}
          <Link
            to={user ? "/profile" : "/login"}
            onClick={closeMenu}
            className={cn(iconBtnClass, "lg:hidden")}
            title="My Account"
            aria-label={user ? "Profile" : "Sign in"}
          >
            <FaUser size={22} />
          </Link>

          <button
            type="button"
            onClick={() => handleComingSoon("Wallet")}
            className={iconBtnClass}
            title="Wallet"
            aria-label="Wallet"
          >
            <FaWallet size={22} />
          </button>

          <Link
            to="/cart"
            onClick={closeMenu}
            className={iconBtnClass}
            title="View Cart"
            aria-label="Cart"
          >
            <FaShoppingBag size={22} />
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#75122b] px-1 text-[10px] font-semibold text-white">
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          </Link>
        </div>

        {/* Mobile / tablet menu panel */}
        {isMenuOpen ? (
          <div className="absolute inset-x-0 top-full z-50 max-h-[65vh] overflow-y-auto border-t border-[#ececec] bg-white px-4 py-4 shadow-lg lg:hidden">
            <div className="flex flex-col">
              <Link to="/" onClick={closeMenu} className={mobileLinkClass}>
                Home
              </Link>
              <Link
                to="/#about"
                onClick={closeMenu}
                className={mobileLinkClass}
              >
                About
              </Link>

              <p className="px-2 pt-2 pb-1 text-xs font-semibold tracking-wide text-brand uppercase">
                Shop
              </p>
              <Link
                to="/products"
                onClick={closeMenu}
                className={cn(mobileLinkClass, "pl-4")}
              >
                All products
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id || category.slug}
                  to={`/products?category=${encodeURIComponent(category.slug)}`}
                  onClick={closeMenu}
                  className={cn(mobileLinkClass, "pl-4")}
                >
                  {category.name}
                </Link>
              ))}

              <button
                type="button"
                onClick={() => handleComingSoon("Blog")}
                className={cn(mobileLinkClass, "w-full text-left")}
              >
                Blog
              </button>
              <Link
                to="/contact"
                onClick={closeMenu}
                className={mobileLinkClass}
              >
                Contact
              </Link>
              <button
                type="button"
                onClick={() => handleComingSoon("FAQ")}
                className={cn(mobileLinkClass, "w-full text-left")}
              >
                FAQ
              </button>

              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className={mobileLinkClass}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/orders"
                    onClick={closeMenu}
                    className={mobileLinkClass}
                  >
                    My Orders
                  </Link>
                  <Link
                    to="/addresses"
                    onClick={closeMenu}
                    className={mobileLinkClass}
                  >
                    Addresses
                  </Link>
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
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="mt-4 block rounded-lg bg-brand py-3 text-center text-sm font-medium text-white transition hover:bg-brand-hover"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
