import { getPdfTheme } from "@/shared/services/pdfTheme";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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

export function generateInvoicePdf(invoice) {
  if (!invoice) return;

  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const { text, muted, accent, border, table } = getPdfTheme(doc);
  const invoiceNumber = invoice.invoiceNumber || `FAC-${String(invoice.id || 1).padStart(5, "0")}`;

  // Encabezado del restaurante
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...text);
  doc.text("RESTAURANTE AURUM", 14, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...muted);
  doc.text("NIT: 900.123.456-7 · Régimen Simple", 14, 26);
  doc.text("Factura de Venta POS", 14, 31);

  // Número de factura a la derecha
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...accent);
  doc.text(invoiceNumber, 196, 20, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...text);
  doc.text(`Fecha: ${formatDateTime(invoice.paidAt || invoice.createdAt)}`, 196, 27, {
    align: "right",
  });

  // Línea separadora
  doc.setDrawColor(...border);
  doc.line(14, 36, 196, 36);

  // Datos de la venta
  doc.setFontSize(10);
  doc.setTextColor(...text);
  doc.text(`Mesa: ${invoice.tableName || "Mesa"}`, 14, 44);
  doc.text(`Mesero: ${invoice.waiterName || "Sin asignar"}`, 14, 50);
  doc.text(`Cliente: ${invoice.customerName || "Cliente general"}`, 110, 44);
  doc.text(
    `Método de pago: ${String(invoice.paymentMethod || "efectivo").toUpperCase()}`,
    110,
    50
  );

  const items = Array.isArray(invoice.items) ? invoice.items : [];
  const rows = items.map((item) => {
    const qty = Number(item.quantity) || 1;
    const price = Number(item.price) || 0;
    const subtotal = Number(item.subtotal) || qty * price;
    return [item.name || "Producto", String(qty), formatCOP(price), formatCOP(subtotal)];
  });

  autoTable(doc, {
    startY: 58,
    head: [["Producto", "Cant.", "Precio Unit.", "Subtotal"]],
    body: rows,
    ...table,
    styles: {
      ...table.styles,
      fontSize: 9.5,
      cellPadding: 3,
    },
    headStyles: {
      ...table.headStyles,
      fontStyle: "bold",
    },
    columnStyles: {
      1: { halign: "center" },
      2: { halign: "right" },
      3: { halign: "right" },
    },
  });

  let y = (doc.lastAutoTable?.finalY || 90) + 10;

  if (Array.isArray(invoice.payments) && invoice.payments.length > 1) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Detalle de pagos:", 14, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    for (const p of invoice.payments) {
      doc.text(`- ${String(p.method || "").toUpperCase()}: ${formatCOP(p.amount)}`, 18, y);
      y += 5;
    }
    y += 3;
  }

  // Totales
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`Total pagado: ${formatCOP(invoice.total)}`, 196, y, { align: "right" });
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  if (Number(invoice.receivedAmount) > 0) {
    doc.text(`Recibido: ${formatCOP(invoice.receivedAmount)}`, 196, y, { align: "right" });
    y += 5;
  }
  if (Number(invoice.changeAmount) > 0) {
    doc.text(`Cambio devuelto: ${formatCOP(invoice.changeAmount)}`, 196, y, {
      align: "right",
    });
    y += 5;
  }

  y += 10;
  doc.setFontSize(9.5);
  doc.setTextColor(...muted);
  doc.text("¡Gracias por su visita a Restaurante Aurum!", 105, y, { align: "center" });

  doc.save(`Factura_${invoiceNumber}.pdf`);
}
