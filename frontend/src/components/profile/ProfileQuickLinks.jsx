import { Link } from "react-router-dom";
import { FiChevronRight, FiMapPin, FiPackage } from "react-icons/fi";

const LINKS = [
  {
    to: "/orders",
    title: "My Orders",
    description: "Track cuts from place to delivery",
    icon: FiPackage,
  },
  {
    to: "/addresses",
    title: "Addresses",
    description: "Manage Home, Work, and Other",
    icon: FiMapPin,
  },
];

// Hub tiles — Orders + Addresses
export default function ProfileQuickLinks() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {LINKS.map((link) => {
        const Icon = link.icon;

        return (
          <Link
            key={link.to}
            to={link.to}
            className="group flex items-center gap-4 rounded-3xl border border-[#eddee1] bg-white p-4 shadow-[0_8px_24px_rgba(40,28,32,0.04)] transition hover:border-[#d32323] sm:p-5"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fff0f2] text-[#d32323]">
              <Icon size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[#281c20]">{link.title}</p>
              <p className="mt-0.5 text-sm text-[#594950]">{link.description}</p>
            </div>
            <FiChevronRight
              size={18}
              className="shrink-0 text-[#594950] transition group-hover:text-[#d32323]"
              aria-hidden="true"
            />
          </Link>
        );
      })}
    </div>
  );
}
