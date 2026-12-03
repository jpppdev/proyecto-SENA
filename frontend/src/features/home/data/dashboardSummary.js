const orderList = "/dashboard/orderList";
const inventoryList = "/dashboard/inventoryList";
const pendingLimitSeconds = 15 * 60;
const number = new Intl.NumberFormat("es");
const dayMilliseconds = 86_400_000;
const expirationWarningDays = 7;

const orderStates = {
  pending: { label: "Pendiente", stage: "pending" },
  pendiente: { label: "Pendiente", stage: "pending" },
  preparing: { label: "En preparación", stage: "preparing" },
  "en preparación": { label: "En preparación", stage: "preparing" },
  "en preparacion": { label: "En preparación", stage: "preparing" },
  ready: { label: "Lista", stage: "ready" },
  lista: { label: "Lista", stage: "ready" },
  listo: { label: "Lista", stage: "ready" },
  servida: { label: "Servida", stage: "served" },
};

export function buildDashboardSummary(orders, inventory, { today = new Date(), blockedAccounts = 0, showDelayedOrders = true } = {}) {
  const normalizedOrders = orders?.map((order) => {
    const status = String(order.status ?? "").trim();
    const state = Object.hasOwn(orderStates, status.toLowerCase()) ? orderStates[status.toLowerCase()] : null;
    return { ...order, status: state?.label ?? (status || "Sin estado"), stage: state?.stage };
  });
  const pending = normalizedOrders?.filter(({ stage }) => stage === "pending");
  const inPreparation = normalizedOrders?.filter(({ stage }) => stage === "preparing");
  const ready = normalizedOrders?.filter(({ stage }) => stage === "ready");
  const delayed = pending?.filter(({ ageSeconds }) => ageSeconds >= pendingLimitSeconds);
  const exhausted = inventory?.filter(({ status }) => status === "agotado");
  const lowStock = inventory?.filter(({ status }) => status === "bajo stock");
  const todayStart = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const datedInventory = inventory?.filter(({ isActive, expirationDate }) => isActive && expirationDate) ?? [];
  const daysUntilExpiration = ({ expirationDate }) => (Date.parse(expirationDate) - todayStart) / dayMilliseconds;
  const expired = datedInventory.filter((item) => daysUntilExpiration(item) < 0);
  const expiring = datedInventory.filter((item) => {
    const days = daysUntilExpiration(item);
    return days >= 0 && days <= expirationWarningDays;
  });
  const damaged = inventory?.filter(({ isActive, isDamaged }) => isActive && isDamaged) ?? [];
  const shortages = normalizedOrders?.filter(({ stockShortage }) => stockShortage?.length) ?? [];

  const indicators = [
    { label: "Órdenes activas", count: pending && pending.length + inPreparation.length + ready.length, icon: "orders", tone: "orange", to: orderList },
    { label: "Órdenes pendientes", count: pending?.length, icon: "pending", tone: "amber", to: orderList },
    { label: "Productos agotados", count: exhausted?.length, icon: "inventory", tone: "red", to: inventoryList },
    { label: "Productos con stock bajo", count: lowStock?.length, icon: "review", tone: "amber", to: inventoryList },
  ].map(({ count, ...item }) => ({ ...item, value: count == null ? "—" : number.format(count) }));

  const alerts = [];
  if (blockedAccounts > 0) alerts.push({
    title: "Cuentas bloqueadas por intentos fallidos",
    description: blockedAccounts === 1
      ? "Una cuenta está bloqueada temporalmente tras tres intentos fallidos."
      : `${number.format(blockedAccounts)} cuentas están bloqueadas temporalmente tras tres intentos fallidos.`,
    icon: "review", tone: "red", to: "/dashboard/userList",
  });
  if (exhausted?.length) alerts.push({
    title: "Productos agotados", description: exhausted.length === 1 ? exhausted[0].productName : number.format(exhausted.length) + " productos sin existencias.",
    icon: "inventory", tone: "red", to: inventoryList,
  });
  if (lowStock?.length) alerts.push({
    title: "Inventario próximo a agotarse", description: lowStock.length === 1 ? lowStock[0].productName : number.format(lowStock.length) + " productos llegaron a su mínimo de inventario.",
    icon: "review", tone: "red", to: inventoryList,
  });
  for (const [items, title, tone, description] of [
    [expired, "Productos vencidos", "red", "productos pasaron su fecha de vencimiento."],
    [expiring, "Productos próximos a vencer", "amber", `productos vencen entre hoy y los próximos ${expirationWarningDays} días.`],
    [damaged, "Productos averiados", "amber", "productos están marcados como averiados."],
  ]) {
    if (items.length) alerts.push({
      title, tone, icon: "inventory", to: inventoryList,
      description: items.length === 1 ? items[0].productName : `${number.format(items.length)} ${description}`,
    });
  }
  if (shortages.length) alerts.push({
    title: "Productos sin existencia al modificar una orden",
    description: shortages.length === 1
      ? `Orden #${shortages[0].id}: ${shortages[0].stockShortage.join(", ")}.`
      : `${number.format(shortages.length)} órdenes tienen cambios rechazados por falta de existencias.`,
    icon: "orders", tone: "red",
    to: shortages.length === 1 ? `/dashboard/orderView/${shortages[0].id}` : orderList,
  });
  if (showDelayedOrders && delayed?.length) alerts.push({
    title: "Órdenes pendientes con demora", description: delayed.length === 1 ? "La orden #" + delayed[0].id + " lleva al menos 15 minutos pendiente." : number.format(delayed.length) + " órdenes llevan al menos 15 minutos pendientes.",
    icon: "pending", tone: "orange", to: delayed.length === 1 ? orderList.replace("orderList", "orderView/" + delayed[0].id) : orderList,
  });

  const recentOrders = normalizedOrders?.sort((first, second) =>
    (first.ageSeconds ?? Infinity) - (second.ageSeconds ?? Infinity) || Number(second.id) - Number(first.id)
  ).slice(0, 5);

  return { indicators, recentOrders, alerts };
}
