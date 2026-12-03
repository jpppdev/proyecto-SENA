import { useState } from "react";
import { API_URL } from "@/features/config";

const labels = {
  "new-order": "Nueva orden recibida",
  "ready-order": "Orden lista para entregar",
  "cancelled-order": "Orden cancelada",
  "unavailable-dish": "Platillo no disponible",
  "ending-contract": "Contrato próximo a finalizar",
  "suspicious-login": "Intentos de acceso sospechosos",
  exhausted: "Productos agotados",
  "low-stock": "Inventario próximo a agotarse",
  expired: "Productos vencidos",
  expiring: "Productos próximos a vencer",
  damaged: "Productos averiados",
  "order-shortage": "Faltantes al modificar una orden",
  "delayed-order": "Órdenes pendientes con demora",
  "blocked-account": "Cuentas bloqueadas",
};

const dateFormat = new Intl.DateTimeFormat("es", { dateStyle: "short", timeStyle: "short" });

export default function NotificationHistory() {
  const [rows, setRows] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const url = `${API_URL}/notifications/history`;

  async function refresh(markRead = false) {
    setPending(true);
    setError("");
    const headers = { Authorization: `Bearer ${sessionStorage.getItem("token")}` };
    try {
      if (markRead) {
        const response = await fetch(`${url}/read`, { method: "PATCH", headers });
        if (!response.ok) throw new Error("No se pudieron marcar las notificaciones.");
      }
      const response = await fetch(url, { headers });
      if (!response.ok) throw new Error("No se pudo cargar el historial.");
      setRows(await response.json());
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <details className="mt-2 border-t border-menu-border px-2 py-2 text-sm"
      onToggle={(event) => { if (event.currentTarget.open && !rows && !pending) refresh(); }}>
      <summary className="cursor-pointer font-semibold">Historial</summary>
      {pending && <p role="status">Cargando historial…</p>}
      {error && (
        <p role="alert">{error} <button type="button" onClick={() => refresh()} className="underline">Reintentar</button></p>
      )}
      {rows?.length > 0 && (
        <>
          {rows.some(({ readAt }) => !readAt) && (
            <button type="button" disabled={pending} onClick={() => refresh(true)} className="my-2 underline">
              Marcar todo como leído
            </button>
          )}
          <ul className="space-y-1">
            {rows.map(({ id, kind, count, createdAt, readAt }) => (
              <li key={id} className="rounded-lg px-2 py-1.5">
                <p className={readAt ? "" : "font-semibold"}>{labels[kind] ?? "Notificación"} ({count})</p>
                <time className="text-xs" dateTime={createdAt}>{dateFormat.format(new Date(createdAt))}</time>
                {!readAt && <span className="ml-2 text-xs">Sin leer</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      {rows?.length === 0 && <p className="mt-1">El historial está vacío.</p>}
    </details>
  );
}
