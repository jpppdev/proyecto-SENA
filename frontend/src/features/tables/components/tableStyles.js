import { CalendarClock, CircleCheck, CircleHelp, UsersRound } from "lucide-react";

export const panelClass = "min-w-0 rounded-2xl border border-border-clear2 bg-background-div shadow-sm";
export const secondaryText = "text-text-secondary";

export const tableStatuses = {
  available: { label: "Disponible", icon: CircleCheck, style: "bg-positive-soft text-positive-emphasis" },
  occupied: { label: "Ocupada", icon: UsersRound, style: "bg-brand-soft/50 text-text-coffee" },
  reserved: { label: "Reservada", icon: CalendarClock, style: "bg-reserved-soft text-reserved-text" },
  unknown: { label: "Sin confirmar", icon: CircleHelp, style: "bg-background-clear text-text-coffee" },
};

export function formatMoney(amount) {
  return Number(amount).toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
}
