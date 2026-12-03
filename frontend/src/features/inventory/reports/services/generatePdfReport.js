import { getPdfTheme } from "@/shared/services/pdfTheme";
// Libreria para generacion de PDFs en el cliente
import jsPDF from "jspdf";

// Plugin para creacion de tablas dentro del PDF
import autoTable from "jspdf-autotable";

// Funcion utilitaria para generar un reporte en PDF
// Patron: exportacion de datos (dataset -> documento estructurado)
export function generatePdfReport({
  headers, // Encabezados de la tabla (columnas)
  rows, // Datos (array de filas)
  fileName = "user-report.pdf", // Nombre del archivo de salida
  title = "Reporte de Inventario", // Titulo del documento
}) {
  // Inicializa el documento PDF
  const doc = new jsPDF();
  const { table } = getPdfTheme(doc);

  // Configuracion del titulo
  doc.setFontSize(16);
  doc.text(title, 14, 20); // Posicion (x, y)

  // Generacion de tabla automatica
  autoTable(doc, {
    startY: 30, // Posicion inicial debajo del titulo
    head: [headers], // Encabezados (debe ser array de arrays)
    body: rows, // Filas del reporte
    theme: "grid", // Estilo visual de la tabla

    ...table,
    // Estilos del encabezado
    headStyles: {
      ...table.headStyles,
      fontSize: 11,
    },

    // Estilos globales de las celdas
    styles: {
      ...table.styles,
      fontSize: 10,
    },

    // Margenes del documento
    margin: {
      left: 14,
      right: 14,
    },
  });

  // Genera y descarga el archivo PDF
  doc.save(fileName);
}
