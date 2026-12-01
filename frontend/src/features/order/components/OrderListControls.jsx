import { Button } from "@/shared";
import { CheckCircle2, ChefHat, CircleX, HandPlatter, ReceiptText } from "lucide-react";
import { matchesOrderFilter, numberFormat, orderFilters, orderStates } from "../data/orderList";

const statisticsIcons = {
  pending: ReceiptText,
  preparing: ChefHat,
  ready: HandPlatter,
  delivered: CheckCircle2,
  cancelled: CircleX,
};

export function OrderStatistics({ orders }) {
  const counts = orders?.reduce((result, { stage }) => {
    result[stage] = (result[stage] ?? 0) + 1;
    return result;
  }, {});

  return (
    <section aria-label="Estadísticas de órdenes" className="@container">
      <div className="grid grid-cols-2 gap-2 @sm:grid-cols-3 @3xl:grid-cols-5 @3xl:gap-2.5">
        {Object.entries(statisticsIcons).map(([id, Icon]) => (
          <div key={id} className="flex min-w-0 items-center gap-3 rounded-2xl border border-border-clear2 bg-background-div/95 p-3 shadow-sm @md:p-5">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-2xl bg-border-clear2 text-brand-accent @md:size-12">
              <Icon aria-hidden="true" className="size-5 @md:size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-text-secondary wrap-anywhere">{orderStates[id].plural}</h2>
              <div className="mt-1">
                <strong className="text-3xl font-bold tabular-nums text-text-primary wrap-anywhere">{counts ? numberFormat.format(counts[id] ?? 0) : "—"}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function OrderFilters({ orders, filter, onChange }) {
  return (
    <div role="group" aria-label="Filtrar órdenes" className="@container">
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-background-clear/55 p-1 @sm:grid-cols-3 @4xl:grid-cols-6 @4xl:rounded-full">
        {orderFilters.map(({ id, label }) => {
          const count = orders?.filter((order) => matchesOrderFilter(order, id)).length;
          const selected = filter === id;
          return (
            <Button
              key={id}
              aria-pressed={selected}
              onClick={() => onChange(id)}
              className={`min-h-11 min-w-0 cursor-pointer rounded-2xl px-1.5 py-1 text-small font-medium-custom wrap-anywhere transition-colors focus-visible:outline-2 focus-visible:outline-focus-ring @sm:rounded-full @sm:px-2 @sm:text-medium ${selected ? "bg-brand-hover text-text-inverse shadow-sm" : "hover:bg-brand-soft/30"}`}
            >
              {label}{count != null && ` (${numberFormat.format(count)})`}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
