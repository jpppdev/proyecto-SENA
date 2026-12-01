import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared";
import { usePermissions } from "@/features/permissions";
import { OrderBoardHeader, OrderSearch } from "../components/OrderBoardToolbar";
import OrderCard from "../components/OrderCard";
import { OrderFilters, OrderStatistics } from "../components/OrderListControls";
import OrderPagination from "../components/OrderPagination";
import { describeOrder, matchesOrderFilter, matchesOrderSearch, numberFormat } from "../data/orderList";
import OrderReportConfigModal from "../reports/components/OrderReportConfigModal";
import { getOrders } from "../services/orderServices";

export default function OrderBoardPage() {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [ordersData, setOrdersData] = useState(null);
  const [error, setError] = useState("");
  const [request, setRequest] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(6);

  useEffect(() => {
    let controller;
    async function loadOrders() {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      try {
        const data = await getOrders(signal, { includeDetails: true });
        if (!signal.aborted) {
          setOrdersData(data);
          setError("");
        }
      } catch (loadError) {
        if (!signal.aborted) setError(loadError.message);
      }
    }
    loadOrders();
    window.addEventListener("orders:updated", loadOrders);
    window.addEventListener("focus", loadOrders);
    return () => {
      controller?.abort();
      window.removeEventListener("orders:updated", loadOrders);
      window.removeEventListener("focus", loadOrders);
    };
  }, [request]);

  const orders = ordersData?.map(describeOrder);
  const results = orders?.filter((order) => matchesOrderFilter(order, filter) && matchesOrderSearch(order, search)) ?? [];
  const pageCount = Math.ceil(results.length / pageSize);
  const currentPage = Math.min(page, Math.max(0, pageCount - 1));
  const pageOrders = results.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  return (
    <div className="mx-auto w-full max-w-[1680px] space-y-4 px-2 py-3 text-text-primary sm:p-4 lg:p-6">
      <OrderSearch value={search} onChange={(value) => { setSearch(value); setPage(0); }} />

      <section className="min-w-0 space-y-4 rounded-2xl border border-border-clear/35 bg-background-div/55 p-2.5 shadow-sm sm:space-y-5 sm:rounded-3xl sm:p-4 lg:p-6">
        <OrderBoardHeader
          total={orders?.length}
          onReport={() => setIsReportModalOpen(true)}
          onCreate={can("orders", "create") ? () => navigate("/dashboard/orderCreate") : undefined}
        />

        <OrderStatistics orders={orders} />
        <OrderFilters orders={orders} filter={filter} onChange={(value) => { setFilter(value); setPage(0); }} />

        {error && (
          <div className="flex flex-wrap items-center gap-3">
            <p role="alert" className="text-medium text-error">{error}</p>
            <Button variant="tertiary" onClick={() => setRequest((previous) => previous + 1)}>Reintentar</Button>
          </div>
        )}
        {pageOrders.length > 0 ? (
          <>
            <p className="sr-only" role="status">{numberFormat.format(results.length)} órdenes encontradas</p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-2.5 lg:grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] lg:gap-3 2xl:grid-cols-3">
              {pageOrders.map((order) => <li key={order.id} className="min-w-0"><OrderCard order={order} /></li>)}
            </ul>
          </>
        ) : (
          <p role="status" className="rounded-2xl border border-border-clear/40 p-4 text-medium">
            {orders ? orders.length ? "No se encontraron órdenes con estos criterios." : "Todavía no hay órdenes registradas." : error ? "El listado de órdenes no está disponible." : "Cargando órdenes…"}
          </p>
        )}
        {results.length > 0 && (
          <OrderPagination
            page={currentPage}
            pageCount={pageCount}
            pageSize={pageSize}
            onPageChange={setPage}
            onSizeChange={(value) => { setPageSize(value); setPage(0); }}
          />
        )}
      </section>

      <OrderReportConfigModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        data={ordersData ?? []}
      />
    </div>
  );
}
