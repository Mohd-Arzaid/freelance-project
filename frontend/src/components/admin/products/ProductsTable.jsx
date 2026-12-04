import { FiPackage } from "react-icons/fi";

import Button from "@/components/ui/button";

// Products table — overflow clipped; scroll inside
export default function ProductsTable({
  products,
  pendingId,
  onEdit,
  onDeactivate,
}) {
  return (
    <div className="mt-8 w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse">
          <thead className="border-b border-border bg-surface">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Product
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Category
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Price
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                Stock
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
            {products.map((product) => {
              const categoryName =
                product.category && typeof product.category === "object"
                  ? product.category.name
                  : null;
              const isPending = pendingId === product.id;

              return (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-0 hover:bg-surface/50"
                >
                  <td className="max-w-[240px] px-6 py-5">
                    <div className="flex min-w-0 items-center gap-4">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-14 w-14 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-surface text-muted-foreground">
                          <FiPackage size={18} />
                        </span>
                      )}
                      <p className="truncate font-medium text-foreground">
                        {product.name}
                      </p>
                    </div>
                  </td>
                  <td className="max-w-[180px] px-6 py-5">
                    <span className="block truncate text-muted-foreground">
                      {categoryName || "—"}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-foreground">
                    ₹{product.price}
                  </td>
                  <td className="px-6 py-5 text-foreground">{product.stock}</td>
                  <td className="px-6 py-5">
                    <span
                      className={
                        product.isActive
                          ? "rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700"
                          : "rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted-foreground"
                      }
                    >
                      {product.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-9 shrink-0 px-3 text-sm"
                        disabled={isPending}
                        onClick={() => onEdit(product)}
                      >
                        Edit
                      </Button>
                      {product.isActive && (
                        <Button
                          type="button"
                          variant="outline"
                          className="h-9 shrink-0 px-3 text-sm text-destructive hover:bg-destructive/5 hover:text-destructive"
                          disabled={isPending}
                          onClick={() => onDeactivate(product)}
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
