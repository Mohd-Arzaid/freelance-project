import Button from "@/components/ui/button";

export default function CategoriesTable({
  categories,
  pendingId,
  onEdit,
  onDeactivate,
}) {
  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-background p-8 text-center">
        <p className="text-muted-foreground">No categories yet.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-background">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-surface">
          <tr className="border-b border-border">
            <th className="px-4 py-3 font-medium text-foreground">Name</th>
            <th className="px-4 py-3 font-medium text-foreground">Slug</th>
            <th className="px-4 py-3 font-medium text-foreground">Sort</th>
            <th className="px-4 py-3 font-medium text-foreground">Status</th>
            <th className="px-4 py-3 font-medium text-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => {
            const isPending = pendingId === category.id;

            return (
              <tr
                key={category.id}
                className="border-b border-border last:border-b-0 hover:bg-surface/50"
              >
                <td className="px-4 py-3 font-medium text-foreground">
                  {category.name}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {category.slug}
                </td>
                <td className="px-4 py-3 text-foreground">
                  {category.sortOrder}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      category.isActive
                        ? "font-medium text-success"
                        : "font-medium text-muted-foreground"
                    }
                  >
                    {category.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3">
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
  );
}
