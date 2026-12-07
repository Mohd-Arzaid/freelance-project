import { useEffect, useId, useState } from "react";

import {
  DELIVERY_CARDS,
  QUALITY_POINTS,
  REVIEW_STARTERS,
  getMealGuideForProduct,
  getQualityCardForProduct,
  reviewsStorageKey,
} from "@/components/product-detail/product-detail-content";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "description", label: "Description" },
  { id: "delivery", label: "Shipping & Delivery" },
  { id: "reviews", label: "Reviews" },
];

function loadReviews(productId) {
  try {
    const raw = localStorage.getItem(reviewsStorageKey(productId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveReviews(productId, reviews) {
  localStorage.setItem(reviewsStorageKey(productId), JSON.stringify(reviews));
}

/**
 * ProductInfoTabs
 * Elite info tabs — Description (quality + meal) / Delivery / Reviews (localStorage).
 */
export default function ProductInfoTabs({ product }) {
  const baseId = useId();
  const [activeTab, setActiveTab] = useState("description");
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState("");
  const [note, setNote] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");

  const mealGuide = getMealGuideForProduct(product);
  const qualityCard = getQualityCardForProduct(product);
  const QualityIcon = qualityCard.icon;

  useEffect(() => {
    setReviews(loadReviews(product.id));
  }, [product.id]);

  const handleSubmitReview = (event) => {
    event.preventDefault();
    const text = note.trim();

    if (!text) {
      setReviewStatus("Please write a comment.");
      return;
    }

    if (text.includes("...")) {
      setReviewStatus("Finish the writing suggestion before saving.");
      return;
    }

    const next = [
      {
        text,
        rating: rating ? Number(rating) : null,
        createdAt: Date.now(),
      },
      ...reviews,
    ];

    setReviews(next);
    saveReviews(product.id, next);
    setNote("");
    setRating("");
    setReviewStatus("Review saved in this browser.");
  };

  return (
    <section
      id="product-information"
      className="mt-10 scroll-mt-28 rounded-3xl border border-[#eddee1] bg-white p-4 shadow-[0_10px_30px_rgba(40,28,32,0.06)] sm:p-6"
      aria-label="Product information"
    >
      {/* Tab list */}
      <div
        className="flex gap-1 overflow-x-auto border-b border-[#eddee1] pb-px [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Product information"
      >
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`${baseId}-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "shrink-0 rounded-t-lg px-3 py-2.5 text-sm font-medium transition sm:px-4",
                selected
                  ? "border-b-2 border-[#d32323] bg-[#fff2f4] text-[#d32323]"
                  : "text-[#594950] hover:bg-[#fff7f8] hover:text-[#d32323]",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Description panel */}
      <div
        role="tabpanel"
        id={`${baseId}-panel-description`}
        aria-labelledby={`${baseId}-description`}
        hidden={activeTab !== "description"}
        className="pt-6"
      >
        <div className="product-quality">
          <h2 className="text-lg font-semibold text-[#17364a]">
            Our Quality Standards
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {QUALITY_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <li
                  key={point.title}
                  className="flex gap-3 rounded-xl border border-[#eddee1] bg-[#faf7f6] p-3"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#ffedf0] text-[#d32323]">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <strong className="text-sm text-[#281c20]">
                      {point.title}
                    </strong>
                    {point.detail ? (
                      <small className="mt-1 block text-xs text-[#594950]">
                        {point.detail}
                      </small>
                    ) : null}
                  </div>
                </li>
              );
            })}

            <li className="flex gap-3 rounded-xl border border-[#eddee1] bg-[#faf7f6] p-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#ffedf0] text-[#d32323]">
                <QualityIcon size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <strong className="text-sm text-[#281c20]">
                  {qualityCard.title}
                </strong>
                <small className="mt-1 block text-xs text-[#594950]">
                  {qualityCard.detail}
                </small>
              </div>
            </li>
          </ul>
        </div>

        {/* Meal guide */}
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
          {product.image ? (
            <figure className="overflow-hidden rounded-2xl bg-[#f4eaeb]">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              <figcaption className="px-3 py-2 text-center text-sm text-[#594950]">
                {product.name} cut reference
              </figcaption>
            </figure>
          ) : null}

          <div>
            <h2 className="text-lg font-semibold text-[#17364a]">
              {mealGuide.heading}
            </h2>
            <div className="mt-4 space-y-3">
              {mealGuide.tips.map((tip) => {
                const Icon = tip.icon;
                return (
                  <article
                    key={tip.title}
                    className="flex gap-3 rounded-xl border border-[#eddee1] bg-white p-3"
                  >
                    <Icon
                      size={18}
                      className="mt-0.5 shrink-0 text-[#d32323]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="text-sm font-semibold text-[#281c20]">
                        {tip.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#594950]">{tip.copy}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Delivery panel */}
      <div
        role="tabpanel"
        id={`${baseId}-panel-delivery`}
        aria-labelledby={`${baseId}-delivery`}
        hidden={activeTab !== "delivery"}
        className="pt-6"
      >
        <h2 className="text-lg font-semibold text-[#17364a]">
          Delivery in Hyderabad
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {DELIVERY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.id}
                className={cn(
                  "rounded-2xl border p-5",
                  card.dark
                    ? "border-[#173c59] bg-[#173c59] text-white"
                    : "border-[#f3dce2] bg-[#fff7f8] text-[#281c20]",
                )}
              >
                <span
                  className={cn(
                    "inline-grid size-10 place-items-center rounded-full",
                    card.dark ? "bg-white/15 text-white" : "bg-[#ffedf0] text-[#d32323]",
                  )}
                >
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "mt-3 block text-[11px] font-semibold tracking-wide uppercase",
                    card.dark ? "text-white/80" : "text-[#8a7a7e]",
                  )}
                >
                  {card.kicker}
                </span>
                <h3 className="mt-2 text-lg font-semibold">{card.title}</h3>
                {card.strong ? (
                  <p className="mt-2 text-sm">
                    <strong>{card.strong}</strong>{" "}
                    <span className={card.dark ? "text-white/80" : "text-[#594950]"}>
                      {card.rest}
                    </span>
                  </p>
                ) : null}
                {card.copy ? (
                  <p
                    className={cn(
                      "mt-2 text-sm",
                      card.dark ? "text-white/85" : "text-[#594950]",
                    )}
                  >
                    {card.copy}
                  </p>
                ) : null}
                {card.slots ? (
                  <ul className="mt-3 space-y-2">
                    {card.slots.map((slot) => (
                      <li
                        key={slot.label}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <strong>{slot.label}</strong>
                        <span className={card.dark ? "text-white/80" : "text-[#594950]"}>
                          {slot.time}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>

      {/* Reviews panel */}
      <div
        role="tabpanel"
        id={`${baseId}-panel-reviews`}
        aria-labelledby={`${baseId}-reviews`}
        hidden={activeTab !== "reviews"}
        className="pt-6"
      >
        <h2 className="text-lg font-semibold text-[#17364a]">
          Reviews & Comments
        </h2>
        <p className="mt-1 text-sm text-[#8a7a7e]">
          Preview reviews are saved in this browser.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_1fr]">
          <form
            onSubmit={handleSubmitReview}
            className="rounded-2xl border border-[#f3dce2] bg-[#fff7f8] p-4 sm:p-5"
          >
            <h3 className="text-base font-semibold text-[#281c20]">
              Write a Review
            </h3>

            <fieldset className="mt-4 border-0 p-0">
              <legend className="text-sm font-medium text-[#281c20]">
                Your Rating <span className="text-[#8a7a7e]">(optional)</span>
              </legend>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label key={value} className="cursor-pointer">
                    <input
                      type="radio"
                      name="rating"
                      value={value}
                      checked={String(rating) === String(value)}
                      onChange={() => setRating(String(value))}
                      className="sr-only"
                      aria-label={`${value} out of 5 stars`}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "text-2xl leading-none",
                        Number(rating) >= value
                          ? "text-[#d32323]"
                          : "text-[#eddee1]",
                      )}
                    >
                      ★
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label
              htmlFor={`${baseId}-note`}
              className="mt-4 block text-sm font-medium text-[#281c20]"
            >
              Your comment
            </label>
            <div
              className="mt-2 flex flex-wrap gap-1.5"
              aria-label="Writing suggestions"
            >
              {REVIEW_STARTERS.map((starter) => (
                <button
                  key={starter.label}
                  type="button"
                  onClick={() => setNote(starter.text)}
                  className="rounded-lg border border-[#eddee1] bg-white px-2.5 py-1 text-xs font-medium text-[#444] transition hover:border-[#d32323] hover:text-[#d32323]"
                >
                  {starter.label}
                </button>
              ))}
            </div>
            <textarea
              id={`${baseId}-note`}
              required
              maxLength={800}
              rows={4}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Tell us about your order in your own words."
              className="mt-3 w-full rounded-lg border border-[#eddee1] bg-white px-3 py-2 text-sm text-[#281c20] outline-none placeholder:text-[#8a7a7e] focus:border-[#d32323]"
            />
            <button
              type="submit"
              className="mt-3 rounded-lg bg-[#d32323] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#b71c1c]"
            >
              Save review
            </button>
            {reviewStatus ? (
              <p className="mt-2 text-sm text-[#594950]" role="status">
                {reviewStatus}
              </p>
            ) : null}
          </form>

          <div>
            <h3 className="text-base font-semibold text-[#281c20]">
              Customer Reviews
            </h3>
            <div className="mt-3 space-y-3">
              {reviews.length === 0 ? (
                <p className="text-sm text-[#8a7a7e]">No reviews yet.</p>
              ) : (
                reviews.map((review, index) => (
                  <article
                    key={`${review.createdAt}-${index}`}
                    className="rounded-xl border border-[#eddee1] bg-white p-3"
                  >
                    {review.rating ? (
                      <p
                        className="text-sm text-[#d32323]"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {"★".repeat(review.rating)}
                        {"☆".repeat(5 - review.rating)}
                      </p>
                    ) : null}
                    <p className="mt-1 text-sm text-[#281c20]">{review.text}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
