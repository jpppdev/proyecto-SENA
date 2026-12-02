import { NavLink } from "react-router-dom";
import {
  Users,
  Truck,
  Utensils,
  ClipboardList,
  Package,
  Receipt,
} from "lucide-react";
import { usePermissions } from "@/features/permissions";

export default function Sidebar({ collapsed = false }) {
  const { can } = usePermissions();

  const modules = [
    {
      id: "users",
      name: "Usuarios",
      path: "/dashboard/userList",
      icon: Users,
    },
    {
      id: "providers",
      name: "Proveedores",
      path: "/dashboard/providerList",
      icon: Truck,
    },
    {
      id: "menu",
      name: "Menú",
      path: "/dashboard/menuList",
      icon: Utensils,
    },
    {
      id: "orders",
      name: "Órdenes",
      path: "/dashboard/orderList",
      icon: ClipboardList,
    },
    {
    id: "orders",
    name: "Ventas del día",
    path: "/dashboard/dailySales",
    icon: Receipt,
    },
    {
      id: "inventory",
      name: "Inventario",
      path: "/dashboard/inventoryList",
      icon: Package,
    },
  ];

  const visibleModules = modules.filter((module) => can(module.id, "view"));

  if (visibleModules.length === 0) {
    return null;
  }

  return (
    <aside
      id="dashboard-sidebar"
      className={`${collapsed ? "md:w-16 md:px-2" : "md:w-52 md:px-2.5"} flex w-full bg-linear-to-b from-brand to-brand-hover text-text-success max-md:mx-auto max-md:max-w-lg max-md:rounded-full max-md:p-2 max-md:shadow-lg md:min-h-[436px] md:rounded-[32px] md:pt-[27px] md:pb-6 md:shadow-md md:transition-[width] md:duration-300 motion-reduce:transition-none`}
    >

      {/* Navegación */}
      <nav aria-label="Menú del dashboard" className="flex w-full overflow-x-auto max-md:rounded-full md:flex-col md:gap-1.5 md:overflow-visible">
        {visibleModules.map((module) => {
          const Icon = module.icon;

          return (
            <NavLink
              key={module.path}
              title={module.name}
              aria-label={module.name}
              to={module.path}
              className={({ isActive }) =>
                `flex min-h-12 items-center overflow-hidden max-md:min-w-11 max-md:flex-1 max-md:justify-center max-md:rounded-full md:min-w-12 md:shrink-0 md:rounded-[17px] ${collapsed ? "md:w-12 md:justify-center" : "md:w-full md:gap-3 md:px-3"}
                transition-colors focus-visible:outline-2 focus-visible:outline-text-success max-md:focus-visible:-outline-offset-2 md:focus-visible:outline-offset-2
                ${
                  isActive
                    ? "bg-background-div text-text-brand shadow-sm"
                    : "text-text-success hover:bg-background-div/20"
                }`
              }
            >
              <Icon size={24} className="shrink-0" aria-hidden="true" />

              <span className={collapsed ? "sr-only" : "max-md:sr-only text-body whitespace-nowrap"}>
                {module.name}
              </span>
            </NavLink>
          );
        })}
      </nav>

    </aside>
  );
}
