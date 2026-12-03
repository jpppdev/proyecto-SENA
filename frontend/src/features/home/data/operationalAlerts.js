const orderList = "/dashboard/orderList";
const numberFormat = new Intl.NumberFormat("es");

const orderAlerts = {
  "new-order": ["Nueva orden recibida", "órdenes nuevas", "orange"],
  "ready-order": ["Orden lista para entregar", "órdenes listas para entregar", "amber"],
  "cancelled-order": ["Orden cancelada", "órdenes canceladas", "red"],
};

export function buildOperationalAlerts(notifications = [], { admin = false, canViewOrders = false } = {}) {
  const alerts = [];
  for (const { kind, count, reference, detail } of notifications) {
    const formattedCount = numberFormat.format(count);
    if (Object.hasOwn(orderAlerts, kind) && canViewOrders) {
      const [title, plural, tone] = orderAlerts[kind];
      alerts.push({
        title, tone, icon: "orders",
        description: count === 1 ? `Orden #${reference}` : `${formattedCount} ${plural}.`,
        to: count === 1 ? `/dashboard/orderView/${reference}` : orderList,
      });
    } else if (kind === "unavailable-dish") {
      alerts.push({
        title: "Platillo no disponible", tone: "amber", icon: "menu",
        description: count === 1 ? detail : `${formattedCount} platillos no disponibles para pedidos.`,
        to: admin ? "/dashboard/menuList" : "/dashboard/Dishes",
      });
    } else if (kind === "ending-contract") {
      alerts.push({
        title: "Contrato próximo a finalizar", tone: "amber", icon: "users",
        description: count === 1 ? detail : `${formattedCount} contratos finalizan en los próximos 30 días.`,
        to: count === 1 ? `/dashboard/userView/${reference}` : "/dashboard/userList",
      });
    } else if (kind === "suspicious-login") {
      alerts.push({
        title: "Intentos de acceso sospechosos", tone: "red", icon: "review", to: "/dashboard/userList",
        description: count === 1
          ? "Una cuenta registró intentos fallidos repetidos en los últimos 15 minutos."
          : `${formattedCount} cuentas registraron intentos fallidos repetidos en los últimos 15 minutos.`,
      });
    }
  }
  return alerts;
}
