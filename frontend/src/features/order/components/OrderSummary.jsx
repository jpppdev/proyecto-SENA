import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/shared";
import { MAX_ORDER_QUANTITY } from "../data/orderLimits";
import OrderProductImage from "./OrderProductImage";
import OrderSection from "./OrderSection";

const actionClass = "grid size-10 shrink-0 place-items-center rounded-lg text-text-brand enabled:hover:bg-brand-soft/30 focus-visible:outline-2 focus-visible:outline-focus-ring disabled:opacity-50 @md:size-8";
const rowLayout = "grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 @md:grid-cols-[minmax(0,2fr)_auto_minmax(0,1fr)_minmax(0,1fr)_auto] @md:gap-x-1";

export default function OrderSummary({ items, total, formatPrice, disabled, onQuantityChange, onRemove }) {
  return (
    <OrderSection id="order-summary-heading" icon={<ShoppingCart size={22} />} title="Resumen del Pedido">
      {items.length ? (
        <div className="min-w-0 rounded-xl border border-border-clear/40">
          <table role="table" className="block w-full text-left text-medium">
            <thead role="rowgroup" className="sr-only rounded-t-xl bg-background-clear text-text-primary @md:not-sr-only @md:block">
              <tr role="row" className={`${rowLayout} px-2 py-2`}>
                <th role="columnheader" scope="col">Producto</th>
                <th role="columnheader" scope="col" className="min-w-24 text-center">Cantidad</th>
                <th role="columnheader" scope="col" className="text-right">Precio</th>
                <th role="columnheader" scope="col" className="text-right">Subtotal</th>
                <th role="columnheader" scope="col" className="w-8"><span className="sr-only">Eliminar</span></th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block">
              {items.map((item) => (
                <tr role="row" key={item.id} className={`${rowLayout} gap-y-1.5 border-t border-border-clear/30 p-2 first:border-t-0 @md:first:border-t`}>
                  <th role="rowheader" scope="row" className="min-w-0 font-medium-custom">
                    <div className="flex items-center gap-2">
                      <OrderProductImage src={item.image} className="hidden h-8 w-10 rounded-md @lg:grid" />
                      <div className="min-w-0 wrap-anywhere">
                        {item.name}
                        <span className="block text-small font-normal @md:hidden">{formatPrice(item.price)} c/u</span>
                      </div>
                    </div>
                  </th>
                  <td role="cell" className="col-start-1 row-start-2 @md:col-auto @md:row-auto">
                    <div className="flex w-fit items-center rounded-xl border border-border-clear/60 @md:mx-auto">
                      <Button aria-label={`Reducir cantidad de ${item.name}`} disabled={disabled || item.quantity <= 1} onClick={() => onQuantityChange(item.id, -1)} className={actionClass}>
                        <Minus size={16} aria-hidden="true" />
                      </Button>
                      <span className="min-w-4 text-center font-medium-custom tabular-nums">{item.quantity}</span>
                      <Button aria-label={`Aumentar cantidad de ${item.name}`} disabled={disabled || item.quantity >= MAX_ORDER_QUANTITY} onClick={() => onQuantityChange(item.id, 1)} className={actionClass}>
                        <Plus size={16} aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                  <td role="cell" className="hidden min-w-0 text-right wrap-anywhere @md:block">{formatPrice(item.price)}</td>
                  <td role="cell" className="col-span-2 min-w-0 text-right font-heading wrap-anywhere @md:col-span-1">
                    <span className="mr-1 text-small font-normal @md:hidden">Subtotal</span>{formatPrice(item.price * item.quantity)}
                  </td>
                  <td role="cell" className="col-start-2 row-start-1 justify-self-end @md:col-auto @md:row-auto">
                    <Button aria-label={`Eliminar ${item.name}`} disabled={disabled} onClick={() => onRemove(item.id)} className={actionClass}>
                      <Trash2 size={17} aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-xl border border-border-clear/40 p-4 text-center text-medium">No hay productos en la orden.</p>
      )}
      <div role="status" aria-atomic="true" className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-strong px-4 py-3 font-heading text-text-inverse">
        <span className="text-subtitle">TOTAL</span>
        <span className="min-w-0 text-subtitle wrap-anywhere tabular-nums @sm:text-title">{formatPrice(total)}</span>
      </div>
    </OrderSection>
  );
}
