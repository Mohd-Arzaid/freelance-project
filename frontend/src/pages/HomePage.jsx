import { Link } from "react-router-dom";
import { FiMapPin, FiUser } from "react-icons/fi";

import Button from "@/components/ui/button";
import SectionHeader from "@/components/ui/section-header";
import useLogout from "@/hooks/useLogout";
import { useAuthStore } from "@/store/auth.store";

const EXPLORE_CATEGORIES = [
  { name: "Chicken", image: "/images/category-hen.png" },
  { name: "Mutton", image: "/images/category-goat.png" },
  { name: "Seafood", image: "/images/category-seafood.png" },
  { name: "Fish", image: "/images/explore-fresh-water-fish.jpg" },
  { name: "Ready-to-Cook", image: "/images/explore-ready-to-cook.jpg" },
  { name: "Pickles", image: "/images/explore-pickles.jpg" },
];

export default function HomePage() {
  const user = useAuthStore((state) => state.user);
  const { handleLogout, isLoggingOut } = useLogout({ redirectTo: "/" });

  const scrollToCategories = () => {
    document
      .getElementById("explore-categories")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="w-full">
      {/* Hero */}
      <section>
        <div className="mx-auto mt-6 flex flex-col-reverse items-center gap-12 lg:mt-0 lg:grid lg:min-h-[calc(100vh-64px)] lg:grid-cols-2 lg:px-8">
          <div className="max-w-xl text-center lg:text-left">
            <span className="inline-flex rounded-full bg-surface px-4 py-2 text-sm font-medium text-muted-foreground">
              ✨ Fresh · Hyderabad
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Premium cuts, delivered fresh to your door
            </h1>

            <p className="mt-6 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Chicken, mutton, fish, and seafood — cut after you order, with
              hygienic packing and reliable Hyderabad delivery slots.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Button
                type="button"
                className="h-auto px-8 py-4 font-semibold"
                onClick={scrollToCategories}
              >
                Browse categories
              </Button>
              <Link to={user ? "/addresses" : "/login"}>
                <Button
                  type="button"
                  variant="outline"
                  className="h-auto w-full px-8 py-4 font-semibold sm:w-auto"
                >
                  {user ? "Manage addresses" : "Sign in"}
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative w-full max-w-md lg:max-w-none">
            <div className="absolute inset-0 rounded-3xl bg-surface" />

            <div className="relative overflow-hidden rounded-3xl">
              <img
                src="/images/hero-chicken.png"
                alt="Fresh chicken"
                className="h-auto w-full object-cover lg:h-130"
              />
            </div>

            <div className="absolute bottom-4 left-4 rounded-2xl bg-white p-4 shadow-xl sm:bottom-6 sm:left-6 sm:p-5">
              <p className="text-sm text-muted-foreground">Cut after order</p>
              <h3 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                Fresh daily
              </h3>
            </div>
          </div>
        </div>
      </section>

      {/* Explore */}
      <section id="explore-categories" className="scroll-mt-20">
        <SectionHeader
          title="Explore categories"
          subTitle="Curated selections for everyday cooking — products coming soon."
        />

        <div className="my-10">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {EXPLORE_CATEGORIES.map((category) => (
              <button
                key={category.name}
                type="button"
                onClick={scrollToCategories}
                className="group flex cursor-pointer flex-col items-center gap-3 text-center"
              >
                <span className="flex size-24 items-center justify-center overflow-hidden rounded-full border border-border bg-surface transition group-hover:border-primary sm:size-28">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </span>
                <span className="text-sm font-medium text-foreground">
                  {category.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Account strip */}
      <section className="border-t border-border bg-surface/60 py-16">
        <SectionHeader
          title="Your details"
          subTitle="Keep profile and delivery addresses ready for checkout."
        />

        <div className="mx-auto grid max-w-3xl gap-4 py-6 sm:grid-cols-2">
          <Link
            to={user ? "/profile" : "/login"}
            className="flex items-center gap-4 rounded-3xl border border-border bg-card p-6 transition hover:border-primary"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-primary">
              <FiUser size={20} />
            </span>
            <div>
              <p className="font-semibold text-foreground">
                {user?.fullName || "Complete profile"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Name, email &amp; phone
              </p>
            </div>
          </Link>

          <Link
            to={user ? "/addresses" : "/login"}
            className="flex items-center gap-4 rounded-3xl border border-border bg-card p-6 transition hover:border-primary"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-primary">
              <FiMapPin size={20} />
            </span>
            <div>
              <p className="font-semibold text-foreground">
                Delivery addresses
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Home, Work &amp; default
              </p>
            </div>
          </Link>
        </div>

        <div className="mx-auto mt-8 flex max-w-3xl justify-center">
          {user ? (
            <Button
              type="button"
              variant="outline"
              disabled={isLoggingOut}
              onClick={handleLogout}
            >
              {isLoggingOut ? "Signing out..." : "Sign out"}
            </Button>
          ) : (
            <Link to="/login">
              <Button type="button">Sign in</Button>
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
