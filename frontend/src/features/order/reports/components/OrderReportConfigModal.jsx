import { getPdfTheme } from "@/shared/services/pdfTheme";

import { useState } from "react";
import { Button } from "@/shared";
import { X, Check } from "lucide-react";
import {
  showSuccessAlert,
  showErrorAlert,
} from "@/shared/services/alertService";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function OrderReportConfigModal({
  isOpen,
  onClose,
  data = [],
}) {
  const [format, setFormat] = useState("PDF");
  const [scope, setScope] = useState("Todas las órdenes");

  const [fields, setFields] = useState({
    id: true,
    customerName: true,
    date: true,
    time: true,
    table: true,
    total: true,
    status: true,
  });

  if (!isOpen) return null;

  const toggleField = (fieldName) => {
    setFields((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!data || data.length === 0) {
      showErrorAlert({
        title: "Sin datos",
        text: "No hay órdenes registradas para exportar.",
      });
      return;
    }

    try {
      let filteredData = [...data];

      // Filtrar órdenes según su estado
      if (scope === "Solo pendientes") {
        filteredData = data.filter(
          (order) =>
            String(order.status || "Pendiente").toLowerCase() ===
            "pendiente"
        );
      } else if (scope === "Solo en preparación") {
        filteredData = data.filter(
          (order) =>
            String(order.status || "").toLowerCase() ===
            "en preparación"
        );
      } else if (scope === "Solo canceladas") {
        filteredData = data.filter(
          (order) =>
            String(order.status || "").toLowerCase() ===
            "cancelada"
        );
      } else if (scope === "Solo deshabilitadas") {
        filteredData = data.filter(
          (order) =>
            String(order.status || "").toLowerCase() ===
            "deshabilitada"
        );
      }

      if (filteredData.length === 0) {
        showErrorAlert({
          title: "Sin resultados",
          text: "No hay órdenes que coincidan con el alcance seleccionado.",
        });
        return;
      }

      // Preparar los datos para exportar
      const reportData = filteredData.map((order) => {
        const row = {};

        if (fields.id) {
          row["Id"] = order.id ?? "";
        }

        if (fields.customerName) {
          row["Cliente"] = order.customerName ?? "";
        }

        if (fields.date) {
          row["Fecha"] = order.date ?? "";
        }

        if (fields.time) {
          row["Hora"] = order.time ?? "";
        }

        if (fields.table) {
          row["Mesa"] = order.table ?? "";
        }

        if (fields.total) {
          row["Total"] = `$ ${Number(
            order.total || 0
          ).toLocaleString("es-CO")}`;
        }

        if (fields.status) {
          row["Estado"] = order.status || "Pendiente";
        }

        return row;
      });

      if (Object.keys(reportData[0]).length === 0) {
        showErrorAlert({
          title: "Error",
          text: "Debes seleccionar al menos un campo para exportar.",
        });
        return;
      }

      // Generar Excel
      if (format === "EXCEL") {
        const worksheet = XLSX.utils.json_to_sheet(reportData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          worksheet,
          "Ordenes Aurum"
        );

        XLSX.writeFile(
          workbook,
          "Reporte_Ordenes_Aurum.xlsx"
        );

      // Generar PDF
      } else if (format === "PDF") {
        const doc = new jsPDF();
        const { table } = getPdfTheme(doc);

        doc.setFontSize(18);
        doc.text("Reporte de Órdenes - Aurum", 14, 22);

        const headers = Object.keys(reportData[0]);
        const body = reportData.map((order) =>
          Object.values(order)
        );

        autoTable(doc, {
          startY: 30,
          head: [headers],
          body: body,
          theme: "grid",
          ...table,
        });

        doc.save("Reporte_Ordenes_Aurum.pdf");
      }

      onClose();

      await showSuccessAlert({
        title: "¡Reporte Generado!",
        text: `Tu archivo ${format} se ha descargado correctamente.`,
        timer: 2000,
      });

    } catch (error) {
      console.error("Error generando reporte:", error);

      showErrorAlert({
        title: "Error",
        text: "Hubo un problema al procesar los datos.",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[999] grid place-items-center overflow-y-auto overscroll-contain bg-background-inverse/60 p-2 backdrop-blur-sm sm:p-4">
      <form
        onSubmit={handleGenerate}
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-report-title"
        className="w-full min-w-0 max-w-lg max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-2xl bg-background-div p-3 shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-3xl sm:p-6"
      >
        <div className="mb-3 flex items-start justify-between gap-2 sm:mb-6">
          <h2 id="order-report-title" className="min-w-0 text-subtitle leading-tight font-heading text-text-negative sm:text-title">
            Generar reporte de órdenes
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reporte"
            className="grid size-10 shrink-0 place-items-center rounded-full text-text-secondary transition-colors hover:text-text-brand focus-visible:outline-2 focus-visible:outline-focus-ring"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        {/* Formato del reporte */}
        <div className="mb-3 sm:mb-6">
          <label htmlFor="order-report-format" className="mb-2 block text-medium font-medium-custom text-text-secondary">
            Formato del reporte
          </label>

          <select
            id="order-report-format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="h-11 w-full min-w-0 cursor-pointer rounded-xl border border-border-strong bg-transparent px-2.5 text-medium text-text-secondary focus:outline-2 focus:outline-focus-ring sm:h-14 sm:px-4 sm:text-body"
          >
            <option value="PDF">Documento PDF (.pdf)</option>
            <option value="EXCEL">Hoja de cálculo Excel (.xlsx)</option>
          </select>
        </div>

        {/* Campos a exportar */}
        <fieldset className="mb-3 min-w-0 sm:mb-6">
          <legend className="text-medium font-medium-custom text-text-secondary">
            Campos a exportar
          </legend>

          <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 sm:gap-3">
            {Object.entries({
              id: "Id",
              customerName: "Cliente",
              date: "Fecha",
              time: "Hora",
              table: "Mesa",
              total: "Total",
              status: "Estado",
            }).map(([key, label]) => (
              <label
                key={key}
                className="group flex min-h-10 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-1 transition-colors hover:bg-surface-muted/30 sm:min-h-12 sm:gap-3 sm:px-2"
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={fields[key]}
                  onChange={() => toggleField(key)}
                />
                <div
                  aria-hidden="true"
                  className={`grid size-5 shrink-0 place-items-center rounded border-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring ${
                    fields[key]
                      ? "border-brand bg-brand text-brand-button-text"
                      : "border-border-strong bg-transparent group-hover:border-brand"
                  }`}
                >
                  {fields[key] && (
                    <Check size={16} strokeWidth={3} />
                  )}
                </div>

                <span className="min-w-0 text-medium text-text-secondary wrap-anywhere sm:text-body">
                  {label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Alcance del reporte */}
        <div className="mb-3 sm:mb-6">
          <label htmlFor="order-report-scope" className="mb-2 block text-medium font-medium-custom text-text-secondary">
            Alcance del reporte
          </label>

          <select
            id="order-report-scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="h-11 w-full min-w-0 cursor-pointer rounded-xl border border-border-strong bg-transparent px-2.5 text-medium text-text-secondary focus:outline-2 focus:outline-focus-ring sm:h-14 sm:px-4 sm:text-body"
          >
            <option value="Todas las órdenes">
              Todas las órdenes
            </option>
            <option value="Solo pendientes">
              Solo pendientes
            </option>
            <option value="Solo en preparación">
              Solo en preparación
            </option>
            <option value="Solo canceladas">
              Solo canceladas
            </option>
            <option value="Solo deshabilitadas">
              Solo deshabilitadas
            </option>
          </select>
        </div>

        {/* Botones */}
        <div className="flex w-full flex-col-reverse gap-2 py-1 [&>button]:w-full sm:flex-row sm:justify-end sm:[&>button]:w-auto">
          <Button
            variant="tertiary"
            type="button"
            size="md"
            onClick={onClose}
          >
            Cancelar
          </Button>

          <Button
            variant="primary"
            type="submit"
            size="md"
          >
            Generar reporte
          </Button>
        </div>
      </form>
    </div>
  );
}
