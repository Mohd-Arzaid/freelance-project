import { FiChevronDown } from "react-icons/fi";

/**
 * ProductSortSelect
 * Job-portal appearance-none select — Featured / low / high (client-side).
 */
export default function ProductSortSelect({ value = "", onChange }) {
  return (
    <label className="block text-sm text-foreground">
      <span className="mb-2 block font-semibold">Sort by</span>
      <div className="relative">
        <select
          name="sorting"
          value={value}
          onChange={(event) => {
            if (typeof onChange === "function") {
              onChange(event.target.value);
            }
          }}
          className="w-full appearance-none rounded-lg border border-[#e7e7e7] bg-white py-2.5 pl-3 pr-9 text-sm text-[#555] outline-none focus:border-[#d32323]"
        >
          <option value="">Featured</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
        <FiChevronDown
          size={14}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#555]"
          aria-hidden="true"
        />
      </div>
    </label>
  );
}
