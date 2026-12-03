import { Download, Printer, Receipt, X } from "lucide-react";
import { Button } from "@/shared";
import { generateInvoicePdf } from "../utils/generateInvoicePdf";

const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDateTime = (value) => {
  if (!value) return "--";
  return new Date(value).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function InvoiceModal({ isOpen, invoice, onClose }) {
  if (!isOpen || !invoice) return null;

  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const payments = Array.isArray(invoice.payments) ? invoice.payments : [];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop/60 px-4 py-6 backdrop-blur-xs"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col rounded-2xl border border-border-clear bg-background-div p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between border-b border-border-clear pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-brand/15 text-text-brand">
              <Receipt size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 id="invoice-modal-title" className="text-large font-heading text-text-primary">
                Factura {invoice.invoiceNumber}
              </h2>
              <p className="text-small text-text-secondary">
                Generada automáticamente al cerrar el pago
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="tertiary"
            onClick={onClose}
            aria-label="Cerrar factura"
            className="min-h-10 px-2.5"
          >
            <X size={18} />
          </Button>
        </div>

        <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-1 text-small">
          <div className="rounded-xl border border-border-clear bg-surface-muted/50 p-4 text-center">
            <p className="font-heading text-base text-text-primary">RESTAURANTE AURUM</p>
            <p className="text-text-secondary">NIT: 900.123.456-7 · Factura POS</p>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-border-clear p-3.5">
            <div>
              <span className="text-xs text-text-secondary">Mesa</span>
              <p className="font-medium-custom text-text-primary">{invoice.tableName}</p>
            </div>
            <div>
              <span className="text-xs text-text-secondary">Mesero</span>
              <p className="font-medium-custom text-text-primary">
                {invoice.waiterName || "Sin asignar"}
              </p>
            </div>
            <div>
              <span className="text-xs text-text-secondary">Fecha y hora</span>
              <p className="font-medium-custom text-text-primary">
                {formatDateTime(invoice.paidAt || invoice.createdAt)}
              </p>
            </div>
            <div>
              <span className="text-xs text-text-secondary">Método de pago</span>
              <p className="font-medium-custom capitalize text-text-primary">
                {invoice.paymentMethod}
              </p>
            </div>
            {invoice.customerName && (
              <div className="col-span-2">
                <span className="text-xs text-text-secondary">Cliente</span>
                <p className="font-medium-custom text-text-primary">{invoice.customerName}</p>
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-xl border border-border-clear">
            <table className="w-full text-left text-small">
              <thead className="border-b border-border-clear bg-surface-muted text-text-secondary">
                <tr>
                  <th className="px-3 py-2 font-heading">Producto</th>
                  <th className="px-3 py-2 text-center font-heading">Cant.</th>
                  <th className="px-3 py-2 text-right font-heading">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-clear">
                {items.map((item, idx) => {
                  const qty = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;
                  const subtotal = Number(item.subtotal) || qty * price;
                  return (
                    <tr key={`${item.id ?? item.name}-${idx}`}>
                      <td className="px-3 py-2 text-text-primary">
                        <div>{item.name}</div>
                        <div className="text-xs text-text-secondary">{formatCOP(price)} c/u</div>
                      </td>
                      <td className="px-3 py-2 text-center text-text-secondary">{qty}</td>
                      <td className="px-3 py-2 text-right font-medium-custom text-text-primary">
                        {formatCOP(subtotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {payments.length > 1 && (
            <div className="rounded-xl border border-border-clear p-3">
              <p className="mb-1.5 text-xs font-heading uppercase text-text-secondary">
                Desglose de pago
              </p>
              <div className="space-y-1">
                {payments.map((p, idx) => (
                  <div key={idx} className="flex justify-between capitalize">
                    <span className="text-text-secondary">{p.method}</span>
                    <span className="font-medium-custom text-text-primary">
                      {formatCOP(p.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5 rounded-xl border border-border-clear bg-surface-muted/40 p-3.5">
            <div className="flex justify-between text-base font-heading text-text-primary">
              <span>Total pagado</span>
              <span>{formatCOP(invoice.total)}</span>
            </div>
            {Number(invoice.receivedAmount) > 0 && (
              <div className="flex justify-between text-text-secondary">
                <span>Recibido</span>
                <span>{formatCOP(invoice.receivedAmount)}</span>
              </div>
            )}
            {Number(invoice.changeAmount) > 0 && (
              <div className="flex justify-between text-text-secondary">
                <span>Cambio devuelto</span>
                <span>{formatCOP(invoice.changeAmount)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2.5 border-t border-border-clear pt-4">
          <Button type="button" variant="tertiary" onClick={handlePrint}>
            <Printer className="mr-2 size-4" aria-hidden="true" />
            Imprimir
          </Button>
          <Button type="button" onClick={() => generateInvoicePdf(invoice)}>
            <Download className="mr-2 size-4" aria-hidden="true" />
            Descargar PDF
          </Button>
        </div>
      </div>
    </div>
  );
}
