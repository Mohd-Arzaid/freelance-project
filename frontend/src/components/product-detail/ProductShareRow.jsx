import { useState } from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaWhatsapp,
} from "react-icons/fa6";
import { FiLink } from "react-icons/fi";

/**
 * ProductShareRow
 * Elite share chips — fa6 brand icons (si LinkedIn missing in this react-icons build).
 */
export default function ProductShareRow({ product }) {
  const [status, setStatus] = useState("");

  const pageUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://elitenonveg.com/products/${product.slug}`;

  const shareText = `${product.name} | Elite Nonveg`;

  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`;
  const linkedInHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`;
  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${pageUrl}`)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setStatus("Link copied");
      window.setTimeout(() => setStatus(""), 2000);
    } catch {
      setStatus("Could not copy");
      window.setTimeout(() => setStatus(""), 2000);
    }
  };

  const chipClass =
    "inline-grid size-10 place-items-center rounded-full border border-[#eddee1] bg-white text-[#555] shadow-sm transition hover:border-[#d32323] hover:bg-[#fff0f2] hover:text-[#d32323] hover:shadow";

  return (
    <div
      className="mt-6 flex flex-wrap items-center gap-2.5"
      aria-label="Share this product"
    >
      <b className="mr-1 text-sm font-semibold text-foreground">Share</b>

      <a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className={chipClass}
      >
        <FaFacebookF size={16} />
      </a>
      <a
        href={linkedInHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        className={chipClass}
      >
        <FaLinkedinIn size={16} />
      </a>
      <a
        href={whatsAppHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className={chipClass}
      >
        <FaWhatsapp size={17} />
      </a>
      <button
        type="button"
        onClick={copyLink}
        aria-label="Copy product link for Instagram"
        title="Copy link for Instagram"
        className={chipClass}
      >
        <FaInstagram size={17} />
      </button>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#eddee1] bg-white px-3.5 text-sm font-medium text-[#444] shadow-sm transition hover:border-[#d32323] hover:bg-[#fff0f2] hover:text-[#d32323]"
      >
        <FiLink size={15} aria-hidden="true" />
        Copy link
      </button>

      {status ? (
        <small className="text-xs text-[#d32323]" role="status">
          {status}
        </small>
      ) : null}
    </div>
  );
}
