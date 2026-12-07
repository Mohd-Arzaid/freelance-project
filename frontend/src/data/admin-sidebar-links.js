// Admin sidebar links — backend-ready routes only
export const adminSidebarLinks = [
  {
    title: "MAIN",
    items: [
      {
        to: "/admin",
        label: "Dashboard",
        icon: "FiHome",
        end: true,
      },
    ],
  },
  {
    title: "CATALOG",
    items: [
      {
        to: "/admin/categories",
        label: "Categories",
        icon: "FiGrid",
      },
      {
        to: "/admin/products",
        label: "Products",
        icon: "FiPackage",
      },
    ],
  },
  {
    title: "ORDERS",
    items: [
      {
        to: "/admin/orders",
        label: "Orders",
        icon: "FiShoppingBag",
      },
    ],
  },
];
