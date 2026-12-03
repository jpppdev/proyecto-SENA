export function getPdfTheme(doc) {
  const styles = getComputedStyle(document.documentElement);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("No se pudo preparar el tema del PDF.");

  function rgb(role) {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = styles.getPropertyValue(`--semantic-print-${role}`).trim();
    context.fillRect(0, 0, 1, 1);
    return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
  }

  const text = rgb("text");
  const muted = rgb("muted");
  const accent = rgb("accent");
  const border = rgb("border");
  const paper = rgb("paper");
  const onAccent = rgb("on-accent");
  doc.setTextColor(...text);

  return {
    text, muted, accent, border,
    table: {
      styles: { textColor: text, lineColor: border, fillColor: paper },
      headStyles: { fillColor: accent, textColor: onAccent },
      alternateRowStyles: { fillColor: paper },
    },
  };
}
