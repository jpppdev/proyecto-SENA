import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, MessageSquare, Receipt } from "lucide-react";
import { Input, Button, Select } from "@/shared";
import { orderSchema } from "../schema/orderSchema";
import { createOrder, getAvailableTables, updateOrder } from "../services/orderServices";
import { MAX_ORDER_QUANTITY } from "../data/orderLimits";
import { getMenu } from "@/features/menu/services/menuServices";
import { showErrorAlert } from "@/shared/services/alertService";
import OrderCatalog from "./OrderCatalog";
import OrderSection from "./OrderSection";
import OrderSummary from "./OrderSummary";
import OrderTablePicker from "./OrderTablePicker";

const ORDER_TYPES = [
  { label: "Consumo en Mesa", value: "mesa" },
  { label: "Para Llevar", value: "llevar" },
  { label: "Domicilio", value: "domicilio" }
];

const menuPrice = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 });

export default function OrderForm({ order }) {
  const navigate = useNavigate();
  const editing = Boolean(order);
  const assignedTable = Number(order?.table) > 0 ? String(order.table) : "";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [tables, setTables] = useState(null);
  const [tablesError, setTablesError] = useState("");
  const [tablesRequest, setTablesRequest] = useState(0);
  const [menu, setMenu] = useState(null);
  const [menuError, setMenuError] = useState("");
  const [menuRequest, setMenuRequest] = useState(0);

  const [formData, setFormData] = useState({
    customerName: order?.customerName ?? "",
    orderType: order?.orderType ?? (editing && !assignedTable ? "domicilio" : "mesa"),
    tableNumber: assignedTable,
    observations: order?.observations ?? "",
  });

  const [orderItems, setOrderItems] = useState(() => (order?.dishes ?? []).map((dish) => ({
    ...dish,
    id: `detail-${dish.id}`,
    productId: String(dish.productId),
    price: Number(dish.price),
    quantity: Number(dish.quantity),
  })));

  const totalOrder = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const needsTable = formData.orderType === "mesa";
  const hasAvailableTable = tables?.some(({ status }) => status === "available");
  const canKeepTable = Boolean(assignedTable && formData.tableNumber === assignedTable);
  const locked = isSubmitting || isSuccess;

  useEffect(() => {
    let controller;
    const loadMenu = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setMenu(null);
      setMenuError("");

      try {
        const catalog = await getMenu(signal);
        if (signal.aborted) return;
        const activeItems = catalog.filter(({ isActive, isAvailable }) => isActive && isAvailable !== false);
        setMenu(activeItems);
      } catch (error) {
        if (!signal.aborted) setMenuError(error.message);
      }
    };

    loadMenu();
    window.addEventListener("menu:updated", loadMenu);
    window.addEventListener("focus", loadMenu);
    return () => {
      controller?.abort();
      window.removeEventListener("menu:updated", loadMenu);
      window.removeEventListener("focus", loadMenu);
    };
  }, [menuRequest]);

  useEffect(() => {
    if (!needsTable) return;

    let controller;
    const loadTables = async () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setTables(null);
      setTablesError("");

      try {
        const inventory = await getAvailableTables(signal, { includeUnavailable: true });
        if (signal.aborted) return;
        setTables(inventory);
        setFormData((previous) => {
          if (!previous.tableNumber || previous.tableNumber === assignedTable || inventory.some(({ tableNumber, status }) => status === "available" && String(tableNumber) === previous.tableNumber)) {
            return previous;
          }
          return { ...previous, tableNumber: "" };
        });
      } catch (error) {
        if (!signal.aborted) setTablesError(error.message);
      }
    };

    loadTables();
    window.addEventListener("focus", loadTables);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", loadTables);
    };
  }, [needsTable, tablesRequest, assignedTable]);

  const updateField = (name, value) => {
    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "orderType" ? { tableNumber: value === "mesa" ? assignedTable : "" } : {}),
    }));
    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
      ...(name === "orderType" ? { tableNumber: undefined } : {}),
    }));
  };

  const handleChange = ({ target: { name, value } }) => updateField(name, value);

  const changeItemQuantity = (lineId, delta, product) => {
    setOrderItems((previous) => {
      const productId = product ? String(product.id) : null;
      const existing = previous.find((item) => product
        ? item.productId === productId && item.price === Number(product.price)
        : item.id === lineId);
      if (existing) {
        const quantity = Math.min(MAX_ORDER_QUANTITY, Math.max(1, existing.quantity + delta));
        return previous.map((item) => item === existing ? { ...item, quantity } : item);
      }
      if (!product) return previous;

      return [...previous, {
        id: `menu-${productId}-${product.price}`,
        productId,
        name: product.menuName,
        price: Number(product.price),
        image: product.menuImage,
        quantity: 1,
      }];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || isSuccess) return;

    if (needsTable && !canKeepTable && !tables?.some(({ status, tableNumber }) => status === "available" && String(tableNumber) === formData.tableNumber)) {
      setErrors((previous) => ({ ...previous, tableNumber: "Selecciona una mesa disponible." }));
      return;
    }

    const result = orderSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);

      await showErrorAlert({
        title: editing ? "Error al actualizar orden" : "Error al crear orden",
        text: "Revisa los datos de la orden e inténtalo nuevamente.",
        timer: 3000,
      });

      return;
    }

    if (orderItems.length === 0) {
      await showErrorAlert({
        title: "Orden vacía",
        text: "Debes agregar al menos un producto a la orden.",
        timer: 2500,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const finalOrderData = {
        ...result.data,
        items: orderItems.map(({ id, productId, name, price, quantity }) => ({ id, productId, name, price, quantity })),
        total: totalOrder
      };

      if (editing) {
        await updateOrder(order.id, finalOrderData);
      } else {
        await createOrder(finalOrderData);
      }
      window.dispatchEvent(new CustomEvent("orders:updated"));

      setIsSuccess(true);
    } catch (error) {
      if (error.status === 409 && needsTable) {
        setFormData((previous) => ({ ...previous, tableNumber: assignedTable }));
        setErrors((previous) => ({ ...previous, tableNumber: error.message }));
        setTablesRequest((request) => request + 1);
        return;
      }
      if (error.status === 422) {
        setMenuRequest((request) => request + 1);
        await showErrorAlert({ title: "Revisa los productos de la orden", text: error.message });
        return;
      }
      console.error("Error:", error.message);
      await showErrorAlert({
        title: editing ? "Error al actualizar orden" : "Error al crear orden",
        text: error.message || "No se pudo guardar la orden.",
        timer: 3000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isSuccess) return;
    const timeout = setTimeout(() => {
      navigate("/dashboard/tables");
    }, 2500);
    return () => clearTimeout(timeout);
  }, [isSuccess, navigate]);

  return (
    <div className="@container relative mx-auto w-full max-w-[1680px] px-2 py-4 text-text-primary sm:p-4 lg:p-6">
      {isSuccess && (
        <div role="status" className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-background-inverse/50 p-3 backdrop-blur-sm">
          <div className="flex max-w-full flex-col items-center gap-3 rounded-3xl bg-background-div p-4 text-center text-text-primary shadow-xl sm:gap-4 sm:p-8">
            <span className="relative grid size-16 place-items-center rounded-2xl bg-background-clear text-text-brand">
              <Receipt size={34} aria-hidden="true" />
              <Check size={22} aria-hidden="true" className="absolute -right-2 -bottom-1 rounded-full bg-success-emblem p-1 text-text-inverse" />
            </span>
            <p className="text-title font-heading">{editing ? "¡Orden actualizada!" : "¡Orden procesada!"}</p>
          </div>
        </div>
      )}

      <header className="mb-5 flex flex-wrap items-center justify-between gap-4 sm:mb-6">
        <div className="min-w-0">
          <h1 className="text-title leading-tight font-heading sm:text-main">{editing ? `Editar Orden #${order.id}` : "Crear Nueva Orden"}</h1>
          <p className="mt-1 text-medium text-text-secondary sm:text-body">
            {editing ? "Actualiza los datos del servicio, la mesa y los productos del pedido." : "Registra un pedido, selecciona la mesa y agrega los productos."}
          </p>
        </div>
        <Button
           onClick={() => navigate(-1)}
            disabled={locked}
            type="button"
            variant="tertiary"
        >
          <span className="inline-flex items-center gap-2">
            <ArrowLeft
              size={18}
              aria-hidden="true"
              className="shrink-0 text-text-coffee"
            />
            Volver a Órdenes
          </span>
        </Button>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4" aria-busy={isSubmitting}>
        <div className="grid items-start gap-3 @5xl:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] @5xl:gap-4">
          <div className="min-w-0 space-y-4">
            <OrderSection id="order-service-heading" icon="1" title="Datos del Servicio">
              <div className="grid items-start gap-3 @sm:grid-cols-2 @sm:gap-4">
                <Select variant="create" label="Tipo de Servicio *" htmlFor="orderType" name="orderType" value={formData.orderType} onChange={handleChange} error={errors.orderType} options={ORDER_TYPES} disabled={locked} />
                <div className="[&>div]:w-full [&_label+div]:h-auto">
                  <Input
                    htmlFor="customerName"
                    name="customerName"
                    label={<span className="form-field-create-label">Nombre del Cliente <span className="font-normal">(opcional)</span></span>}
                    placeholder="Ej. Juan Pérez"
                    value={formData.customerName}
                    onChange={handleChange}
                    aria-invalid={!!errors.customerName}
                    aria-describedby={errors.customerName ? "order-customer-error" : undefined}
                    disabled={locked}
                    className="form-field-create-control relative"
                  />
                  {errors.customerName && <p id="order-customer-error" className="mt-1 text-small text-error">{errors.customerName}</p>}
                </div>
              </div>
            </OrderSection>

            <OrderTablePicker
              tables={tables}
              assignedTable={assignedTable}
              value={formData.tableNumber}
              needsTable={needsTable}
              disabled={locked}
              error={errors.tableNumber}
              loadError={tablesError}
              onChange={(value) => updateField("tableNumber", value)}
              onRetry={() => setTablesRequest((request) => request + 1)}
            />

            <OrderSection id="order-notes-heading" icon={<MessageSquare size={21} />} title="3. Notas del Pedido">
              <label htmlFor="observations" className="form-field-create-label">Observaciones del Pedido</label>
              <textarea
                id="observations"
                name="observations"
                value={formData.observations}
                onChange={handleChange}
                placeholder="Ej. Sin azúcar, extra salsa, etc."
                aria-invalid={!!errors.observations}
                aria-describedby={errors.observations ? "order-observations-error" : undefined}
                disabled={locked}
                className="form-field-create-control min-h-20 resize-y py-2"
              />
              {errors.observations && <p id="order-observations-error" role="alert" className="mt-1 text-small text-error">{errors.observations}</p>}
            </OrderSection>
          </div>

          <div className="min-w-0 space-y-4">
            <OrderCatalog
              menu={menu}
              error={menuError}
              disabled={locked}
              onRetry={() => setMenuRequest((request) => request + 1)}
              onAdd={(product) => changeItemQuantity(null, 1, product)}
              formatPrice={menuPrice.format}
            />
            <OrderSummary
              items={orderItems}
              total={totalOrder}
              formatPrice={menuPrice.format}
              disabled={locked}
              onQuantityChange={changeItemQuantity}
              onRemove={(lineId) => setOrderItems((previous) => previous.filter((item) => item.id !== lineId))}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 rounded-2xl border border-border-clear/40 bg-background-div/80 p-3 shadow-sm @xs:flex-row @xs:flex-wrap @xs:justify-end @md:p-5">

            <Button onClick={() => navigate(-1)} disabled={locked}
              type="button"
              variant="tertiary">
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={locked || (needsTable && !canKeepTable && !hasAvailableTable)}
              variant="primary"
              >
              {isSubmitting ? "Procesando…" : editing ? "Actualizar Orden" : "Confirmar Orden"}
            </Button>
        </div>
      </form>
    </div>
  );
}
