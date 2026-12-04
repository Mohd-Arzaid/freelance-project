import { useRef } from "react";
import { FiPlus, FiX } from "react-icons/fi";
import toast from "react-hot-toast";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_BYTES = 5 * 1024 * 1024;

// Mid-form Fashion dashed tile — single category image
export default function CategoryImageField({ previewUrl, onSelect, onClear }) {
  const inputRef = useRef(null);

  const handlePick = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error("Only JPEG, PNG, WEBP, or GIF images are allowed");
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("Image must be 5MB or less");
      return;
    }

    onSelect(file);
  };

  return (
    <div className="w-full space-y-2">
      <p className="text-sm font-medium text-foreground">Image</p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handlePick}
      />

      {previewUrl ? (
        <div className="relative aspect-square max-w-[220px] overflow-hidden rounded-xl border border-border">
          <img
            src={previewUrl}
            alt="Category preview"
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClear}
            className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-background text-foreground shadow transition hover:bg-destructive hover:text-white"
            aria-label="Remove image"
          >
            <FiX size={16} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-square max-w-[220px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-4 transition hover:border-primary hover:bg-surface"
        >
          <FiPlus size={28} className="text-muted-foreground" />
          <span className="mt-3 text-sm text-muted-foreground">
            Upload image
          </span>
        </button>
      )}

      <p className="text-sm  text-muted-foreground">
        JPEG, PNG, WEBP or GIF up to 5MB (optional).
      </p>
    </div>
  );
}
