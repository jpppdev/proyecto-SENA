import { ReceiptText, Hourglass, Package, ClipboardList, Truck, Utensils, Users } from "lucide-react";

const icons = { orders: ReceiptText, pending: Hourglass, inventory: Package, review: ClipboardList, provider: Truck, menu: Utensils, users: Users };
const tones = {
  orange: "bg-border-clear2 text-brand-accent",
  amber: "bg-caution-soft text-caution",
  red: "bg-danger-soft text-danger-text",
  purple: "bg-reserved-soft text-reserved-accent",
};

export default function DashboardIcon({ name, tone = "orange" }) {
  const Icon = icons[name];
  return <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}><Icon size={24} aria-hidden="true" /></span>;
}
