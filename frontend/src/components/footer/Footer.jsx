import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FaEnvelope,
  FaLocationDot,
  FaPhone,
  FaTruckFast,
} from "react-icons/fa6";
import { SiFacebook, SiInstagram, SiX, SiYoutube } from "react-icons/si";

import { cn } from "@/lib/utils";

const OUR_LINKS = [
  { label: "Home", to: "/#hero" },
  { label: "Explore Categories", to: "/#explore-categories" },
  { label: "Today's Menu", to: "/#today-menu" },
  { label: "Best Deals", to: "/#best-selling" },
  { label: "About Elite Nonveg", to: "/#about" },
];

const OUR_SERVICES = [
  { label: "Fresh Meat & Seafood", to: "/#services" },
  { label: "Ready-to-Cook & Pickles", to: "/#ready-to-cook-pickles" },
  { label: "How to Order", to: "/#how-to-order" },
  { label: "Customer Testimonials", to: "/#testimonials" },
];

const HELP_LINKS = [
  "FAQ & Support",
  "Privacy Policy",
  "Terms & Conditions",
  "Delivery Locations",
  "Delivery Careers",
];

const SOCIALS = [
  { label: "Facebook", href: "#", Icon: SiFacebook },
  { label: "Instagram", href: "#", Icon: SiInstagram },
  { label: "Twitter", href: "#", Icon: SiX },
  { label: "YouTube", href: "#", Icon: SiYoutube },
];

const navLinkClass =
  "relative font-sans text-sm font-semibold normal-case text-white/85 transition-colors hover:text-white focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function ColumnTitle({ children }) {
  return (
    <h5 className="mb-5 font-sans text-base font-semibold tracking-wide text-white uppercase">
      {children}
    </h5>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleNewsletter = (event) => {
    event.preventDefault();
    const value = email.trim();
    if (!value) return;

    console.log("NEWSLETTER SUBSCRIBE............", value);
    toast.success(`Subscribed ${value} to weekly Sunday meat offers!`);
    setEmail("");
  };

  const handleHelpClick = (label) => {
    toast(`${label} coming soon`);
  };

  return (
    <footer
      id="contact"
      className="relative border-t border-white/10 pt-14 font-sans text-white"
      style={{
        background:
          "radial-gradient(ellipse at top left, #0f2f45, #071521 72%)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        {/* Top: brand + subscribe */}
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:justify-between lg:gap-12">
          <div className="max-w-md text-left">
            <Link to="/" className="mb-4 inline-flex">
              <img
                src="/images/elite-logo.png"
                alt="Elite Non-Veg"
                width={112}
                height={48}
                className="block h-auto w-28 rounded-xl bg-white p-2"
              />
            </Link>
            <p className="m-0 font-sans text-base leading-relaxed text-white">
              <strong className="font-semibold">Elite Non-Veg</strong> is one of
              the best online markets for fresh fish, chicken, mutton, crabs,
              prawns and more — at fair prices, prepared to high hygiene
              standards.
            </p>
          </div>

          <div className="w-full max-w-md shrink-0 text-left">
            <h4 className="mb-4 font-sans text-lg font-medium tracking-tight text-white">
              Subscribe for weekly offers
            </h4>
            <form
              className="flex w-full flex-row items-center gap-2"
              onSubmit={handleNewsletter}
              noValidate
            >
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                aria-label="Email address"
                autoComplete="email"
                required
                className="h-10 min-w-0 flex-1 rounded-xl border-0 bg-white/95 px-4 font-sans text-sm text-[#1a1a1a] outline-none placeholder:text-[#62585a] focus-visible:ring-2 focus-visible:ring-white/40"
              />
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-brand px-4 font-sans text-sm font-medium text-white transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:px-5"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div aria-hidden="true" className="my-10 h-px bg-white/10" />

        {/* Contact + link columns: mobile 2-col links, lg 4-col with contact */}
        <div className="grid grid-cols-2 items-start gap-x-6 gap-y-8 text-left lg:grid-cols-[minmax(0,1.35fr)_repeat(3,minmax(0,1fr))] lg:gap-10">
          <div id="footer-contact" className="col-span-2 lg:col-span-1">
            <ColumnTitle>Contact Info</ColumnTitle>
            <address className="m-0 not-italic">
              <ul className="m-0 flex list-none flex-col gap-4 p-0">
                <li className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
                    <FaLocationDot size={20} aria-hidden="true" />
                  </span>
                  <span className="font-sans text-base leading-relaxed text-white">
                    Plot No 12, Road No 36, Jubilee Hills, Hyderabad, Telangana
                    500033
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
                    <FaPhone size={20} aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1 font-sans text-base">
                    <a
                      href="tel:+919470040004"
                      className="text-white transition-colors hover:text-white/90 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      +91 947 004 0004
                    </a>
                    <a
                      href="tel:+918886522260"
                      className="text-white transition-colors hover:text-white/90 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      +91 888 652 2260
                    </a>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
                    <FaEnvelope size={20} aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-1 font-sans text-base">
                    <a
                      href="mailto:support@elitenonveg.com"
                      className="break-all text-white transition-colors hover:text-white/90 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      support@elitenonveg.com
                    </a>
                    <a
                      href="mailto:orders@elitenonveg.com"
                      className="break-all text-white transition-colors hover:text-white/90 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      orders@elitenonveg.com
                    </a>
                  </div>
                </li>
                <li className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
                    <FaTruckFast size={20} aria-hidden="true" />
                  </span>
                  <span className="font-sans text-base leading-relaxed text-white">
                    Hyderabad doorstep delivery
                  </span>
                </li>
              </ul>
            </address>
          </div>

          <div>
            <ColumnTitle>Our Links</ColumnTitle>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {OUR_LINKS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={navLinkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ColumnTitle>Our Services</ColumnTitle>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {OUR_SERVICES.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={navLinkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <ColumnTitle>Help Center</ColumnTitle>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {HELP_LINKS.map((label) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => handleHelpClick(label)}
                    className={cn(
                      navLinkClass,
                      "cursor-pointer border-0 bg-transparent p-0 text-left",
                    )}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-start gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-sans text-base text-white/70">
            © 2026 Elite Non-Veg. All rights reserved.
          </span>
          <div className="flex items-center gap-2">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                title={label}
                aria-label={label}
                className={cn(
                  "grid size-10 place-items-center rounded-xl bg-white/10 text-white transition-colors",
                  "hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
                )}
              >
                <Icon size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
