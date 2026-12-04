import { FiGrid } from "react-icons/fi";

import Button from "@/components/ui/button";

// Fashion products visuals + fixed overflow (min-w-0 / inner scroll)
export default function CategoriesTable({
  categories,
  pendingId,
  onEdit,
  onDeactivate,
}) {
  return (
    <div className="mt-8 w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse">
          <thead className="border-b border-border bg-surface">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Category
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Slug
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Sort
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Status
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => {
              const isPending = pendingId === category.id;

              return (
                <tr
                  key={category.id}
                  className="border-b border-border last:border-0 hover:bg-surface/50"
                >
                  <td className="max-w-[240px] px-6 py-5">
                    <div className="flex min-w-0 items-center gap-4">
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.name}
                          className="h-14 w-14 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-surface text-muted-foreground">
                          <FiGrid size={18} />
                        </span>
                      )}
                      <p className="truncate font-medium text-foreground">
                        {category.name}
                      </p>
                    </div>
                  </td>
                  <td className="max-w-[180px] px-6 py-5">
                    <span className="block truncate text-muted-foreground">
                      {category.slug}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-foreground">
                    {category.sortOrder}
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={
                        category.isActive
                          ? "rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                          : "rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground"
                      }
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9 shrink-0 px-3 text-sm"
                        disabled={isPending}
                        onClick={() => onEdit(category)}
                      >
                        Edit
                      </Button>
                      {category.isActive && (
                        <Button
                          type="button"
                          variant="outline"
                          className="h-9 shrink-0 px-3 text-sm text-destructive hover:bg-destructive/5 hover:text-destructive"
                          disabled={isPending}
                          onClick={() => onDeactivate(category)}
                        >
                          {isPending ? "..." : "Deactivate"}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
