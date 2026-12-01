export default function StatusBadge({
  label,
  tone = "success",
  onClick,
  title = "Haz clic para cambiar el estado",
  outlined = false,
  className = "",
}) {
  const tones = {
    success: outlined
      ? "bg-positive-soft text-positive border border-positive-border"
      : "bg-positive-soft text-positive",
    warning: "bg-pending-soft text-pending-text",
    danger: outlined
      ? "bg-danger-soft text-danger border border-danger-border"
      : "bg-danger-soft text-danger",
  };

  const Component = onClick ? "button" : "span";

  return (
    <Component
      {...(onClick ? { type: "button", onClick, title } : {})}
      className={`rounded-full text-xs transition-opacity ${
        onClick ? "cursor-pointer hover:opacity-80" : ""
      } ${tones[tone] ?? tones.success} ${className || "px-2 py-1 font-semibold"}`}
    >
      {label}
    </Component>
  );
}
