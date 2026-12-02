import { useEffect, useMemo, useState } from "react";
import { DollarSign, Receipt, Banknote, CreditCard, Calendar, FileText } from "lucide-react";
import { Button, StatusBadge } from "@/shared";
import { salesService } from "../services/salesService";
import InvoiceModal from "./InvoiceModal";

const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value || 0);

const getTodayISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split("T")[0];
};

export default function DailySalesPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayISO);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  useEffect(() => {
    let active = true;

    const loadSales = async () => {
      setLoading(true);
      try {
        const response = await salesService.getDailySales(selectedDate);
        const list = Array.isArray(response)
          ? response
          : response.sales || response.data || [];
        if (active) setSales(list);
      } catch (err) {
        console.error("Error al cargar ventas del día:", err);
        if (active) setSales([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSales();
    window.addEventListener("sales:updated", loadSales);
    return () => {
      active = false;
      window.removeEventListener("sales:updated", loadSales);
    };
  }, [selectedDate]);

  const summary = useMemo(() => {
    return sales.reduce(
      (acc, sale) => {
        const amount = Number(sale.total || 0);
        const method = sale.paymentMethod || sale.metodo_pago;
        acc.total += amount;
        acc.count += 1;
        if (Array.isArray(sale.payments) && sale.payments.length > 0) {
          for (const p of sale.payments) {
            const pAmount = Number(p.amount || 0);
            if (p.method === "efectivo") {
              acc.cash += pAmount;
            } else {
              acc.digital += pAmount;
            }
          }
        } else if (method === "efectivo") {
          acc.cash += amount;
        } else {
          acc.digital += amount;
        }
        return acc;
      },
      { total: 0, count: 0, cash: 0, digital: 0 }
    );
  }, [sales]);

  return (
    <section className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-main font-title font-heading text-text-primary">
            Ventas del Día
          </h1>
          <p className="text-small text-text-secondary">
            Resumen automático de mesas cerradas y cobros registrados.
          </p>
        </div>

        <label className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-border-clear bg-background-div px-3.5 text-small text-text-primary">
          <Calendar size={18} aria-hidden="true" className="text-text-brand" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-text-primary focus:outline-none"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-border-clear bg-background-div p-5">
          <div className="flex items-center justify-between text-text-secondary">
            <span className="text-small font-medium-custom">Total recaudado</span>
            <DollarSign size={20} aria-hidden="true" className="text-text-brand" />
          </div>
          <p className="mt-2 text-large font-heading text-text-primary">
            {formatCOP(summary.total)}
          </p>
        </article>

        <article className="rounded-2xl border border-border-clear bg-background-div p-5">
          <div className="flex items-center justify-between text-text-secondary">
            <span className="text-small font-medium-custom">Mesas cobradas</span>
            <Receipt size={20} aria-hidden="true" className="text-text-brand" />
          </div>
          <p className="mt-2 text-large font-heading text-text-primary">
            {summary.count}
          </p>
        </article>

        <article className="rounded-2xl border border-border-clear bg-background-div p-5">
          <div className="flex items-center justify-between text-text-secondary">
            <span className="text-small font-medium-custom">Ingresos en efectivo</span>
            <Banknote size={20} aria-hidden="true" className="text-text-brand" />
          </div>
          <p className="mt-2 text-large font-heading text-text-primary">
            {formatCOP(summary.cash)}
          </p>
        </article>

        <article className="rounded-2xl border border-border-clear bg-background-div p-5">
          <div className="flex items-center justify-between text-text-secondary">
            <span className="text-small font-medium-custom">Tarjeta / Transferencia</span>
            <CreditCard size={20} aria-hidden="true" className="text-text-brand" />
          </div>
          <p className="mt-2 text-large font-heading text-text-primary">
            {formatCOP(summary.digital)}
          </p>
        </article>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border-clear bg-background-div">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-small">
            <thead className="border-b border-border-clear bg-surface-muted text-text-secondary">
              <tr>
                <th className="px-4 py-3.5 font-heading">Factura</th>
                <th className="px-4 py-3.5 font-heading">Hora</th>
                <th className="px-4 py-3.5 font-heading">Mesa</th>
                <th className="px-4 py-3.5 font-heading">Mesero</th>
                <th className="px-4 py-3.5 font-heading">Método de pago</th>
                <th className="px-4 py-3.5 font-heading">Productos</th>
                <th className="px-4 py-3.5 text-right font-heading">Total</th>
                <th className="px-4 py-3.5 text-right font-heading">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-clear">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-text-secondary">
                    Cargando ventas del día...
                  </td>
                </tr>
              ) : sales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-text-secondary">
                    Aún no se han registrado cierres de mesa en esta fecha.
                  </td>
                </tr>
              ) : (
                sales.map((sale) => {
                  const createdAt = sale.paidAt || sale.createdAt || sale.created_at;
                  const tableName = sale.tableName || sale.mesa_nombre || "Mesa";
                  const waiterName = sale.waiterName || "Sin asignar";
                  const paymentMethod = sale.paymentMethod || sale.metodo_pago || "efectivo";
                  const items = Array.isArray(sale.items) ? sale.items : [];
                  const itemsCount =
                    sale.itemsCount ?? items.length ?? sale.detalles?.length ?? 0;

                  return (
                    <tr key={sale.id} className="hover:bg-surface-muted/60">
                      <td className="px-4 py-3.5 font-heading text-text-brand">
                        {sale.invoiceNumber || `FAC-${String(sale.id).padStart(5, "0")}`}
                      </td>
                      <td className="px-4 py-3.5 text-text-secondary">
                        {createdAt
                          ? new Date(createdAt).toLocaleTimeString("es-CO", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "--:--"}
                      </td>
                      <td className="px-4 py-3.5 font-medium-custom text-text-primary">
                        {tableName}
                      </td>
                      <td className="px-4 py-3.5 text-text-secondary">
                        {waiterName}
                      </td>
                      <td className="px-4 py-3.5 capitalize">
                        <StatusBadge
                          label={paymentMethod}
                          tone={paymentMethod === "efectivo" ? "success" : "warning"}
                          className="px-2.5 py-1 font-medium-custom capitalize"
                        />
                      </td>
                      <td className="px-4 py-3.5 text-text-secondary">
                        {itemsCount} ítems
                      </td>
                      <td className="px-4 py-3.5 text-right font-heading text-text-primary">
                        {formatCOP(sale.total)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          type="button"
                          variant="tertiary"
                          className="min-h-9 px-3 text-xs"
                          onClick={() => setSelectedInvoice(sale)}
                        >
                          <FileText className="mr-1.5 size-3.5" aria-hidden="true" />
                          Ver factura
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoiceModal
        isOpen={Boolean(selectedInvoice)}
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </section>
  );
}