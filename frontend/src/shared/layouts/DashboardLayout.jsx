import { useState } from "react";
import { Outlet } from "react-router-dom";

import { Navbar, Sidenav, Footer } from "@/shared";
import { usePermissions } from "@/features/permissions";
import { buildDashboardSummary } from "@/features/home/data/dashboardSummary";
import { buildOperationalAlerts } from "@/features/home/data/operationalAlerts";
import useDashboardData from "@/features/home/hooks/useDashboardData";

export default function DashboardLayout() {
  const [sidenavOpen, setSidenavOpen] = useState(false);
  const { can, isAdmin } = usePermissions();
  const canViewOrders = can("orders", "view");
  const dashboard = useDashboardData({ canViewOrders, canViewInventory: can("inventory", "view"), isAdmin });
  const { orders, inventory, security, operational } = dashboard;
  const summary = buildDashboardSummary(orders.data, inventory.data, { blockedAccounts: security.data, showDelayedOrders: isAdmin });
  const alerts = [...summary.alerts, ...buildOperationalAlerts(operational.data ?? [], { admin: isAdmin, canViewOrders })];
  const alertsLoading = orders.data == null || inventory.data == null || security.data == null || operational.data == null;
  const alertsError = orders.error || inventory.error || security.error || operational.error;

  return (
    <div
      className="flex min-h-screen w-full flex-col overflow-x-clip bg-(image:--semantic-dashboard-background)"
    >
      <Navbar alerts={alerts} alertsLoading={alertsLoading} alertsError={alertsError} />

      <div className="flex flex-1 max-md:has-[#dashboard-sidebar]:pb-[calc(4.75rem+env(safe-area-inset-bottom))]">
        <div className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 md:sticky md:inset-x-auto md:bottom-auto md:top-0 md:flex md:h-[calc(100dvh-72px)] md:min-h-[452px] md:shrink-0 md:items-center md:self-start md:py-2 md:pr-2">
          <div
            onMouseEnter={() => setSidenavOpen(true)}
            onMouseLeave={() => setSidenavOpen(false)}
            onFocus={() => setSidenavOpen(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setSidenavOpen(false);
              }
            }}
          >
            <Sidenav collapsed={!sidenavOpen} />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="min-w-0 flex-1">
            <Outlet context={{ ...dashboard, ...summary, alerts, alertsLoading, alertsError }} />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}

