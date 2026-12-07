import { FiX } from "react-icons/fi";

/**
 * CatalogFilterChips
 * “Current Search” strip — removable chips for active filters.
 */
export default function CatalogFilterChips({ chips = [], onClearChip }) {
  if (!chips.length) {
    return (
      <div className="mb-4">
        <h3 className="mb-2 text-sm font-semibold text-foreground">
          Current Search
        </h3>
        <p className="text-sm text-muted-foreground">All products</p>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <h3 className="mb-2 text-sm font-semibold text-foreground">
        Current Search
      </h3>
      <div className="flex flex-wrap gap-1.5" id="filterChips">
        {chips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => {
              if (typeof onClearChip === "function") {
                onClearChip(chip.id);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#efdee1] bg-[#fff0f2] px-2.5 py-1 text-xs font-medium text-[#d32323] transition hover:bg-[#ffe0e5]"
            aria-label={`Clear ${chip.label}`}
          >
            {chip.label}
            <FiX size={12} aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
