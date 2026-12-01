import { FileDown } from "lucide-react";
import { Button, SearchField } from "@/shared";
import ListPageHeader from "@/shared/components/ListPageHeader";
import { numberFormat } from "../data/orderList";

export function OrderSearch({ value, onChange }) {
  return (
    <SearchField
      value={value}
      onChange={onChange}
      placeholder="Buscar órdenes, mesa o cliente…"
      ariaLabel="Buscar por número de orden, mesa o cliente"
      variant="outlined"
      fullWidth
      className="min-w-0 max-w-3xl rounded-xl! border-border-clear/45! bg-background-div! shadow-sm sm:rounded-full! [&_input]:min-w-0 [&_input]:placeholder-text-secondary! [&_svg]:text-text-brand!"
    />
  );
}

export function OrderBoardHeader({ total, onReport, onCreate }) {
  return (
    <div className="@container [&_header]:mb-0 [&_header>div:last-child]:w-full [&_header>div:last-child]:gap-2 @md:[&_header>div:last-child]:w-auto [&_header_h1]:text-title @md:[&_header_h1]:text-main">
      <ListPageHeader title="Todas las órdenes" description={total == null ? "— total" : `${numberFormat.format(total)} total`}>
        <Button variant="tertiary" disabled={!total} onClick={onReport} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-border-clear px-2 text-medium font-medium-custom enabled:cursor-pointer enabled:hover:border-brand focus-visible:outline-2 focus-visible:outline-focus-ring disabled:opacity-50 @xs:w-auto @xs:px-3">
          <FileDown size={17} className="shrink-0" aria-hidden="true" /> Reportar orden
        </Button>
        {onCreate && (
          <Button onClick={onCreate} className="min-h-10 w-full cursor-pointer rounded-xl bg-brand-hover px-2 text-medium font-medium-custom text-text-inverse hover:bg-brand-emphasis focus-visible:outline-2 focus-visible:outline-focus-ring @xs:w-auto @xs:px-3">
            Crear orden
          </Button>
        )}
      </ListPageHeader>
    </div>
  );
}
