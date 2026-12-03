import Button from "@/components/ui/button";

// Fashion products table — call only when categories.length > 0
export default function CategoriesTable({
  categories,
  pendingId,
  onEdit,
  onDeactivate,
}) {
  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-background">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="border-b border-border bg-surface">
            <tr>
              <th className="px-6 py-4 text-sm font-semibold text-foreground">
                Name
              </th>
              <th className="px-6 py-4 text-sm font-semibold text-foreground">
                Slug
              </th>
              <th className="px-6 py-4 text-sm font-semibold text-foreground">
                Sort
              </th>
              <th className="px-6 py-4 text-sm font-semibold text-foreground">
                Status
              </th>
              <th className="px-6 py-4 text-sm font-semibold text-foreground">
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
                  <td className="px-6 py-5 font-medium text-foreground">
                    {category.name}
                  </td>
                  <td className="px-6 py-5 text-muted-foreground">
                    {category.slug}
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
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-10 px-3 text-sm"
                        disabled={isPending}
                        onClick={() => onEdit(category)}
                      >
                        Edit
                      </Button>
                      {category.isActive && (
                        <Button
                          type="button"
                          variant="ghost"
                          className="h-10 px-3 text-sm text-destructive hover:text-destructive"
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
