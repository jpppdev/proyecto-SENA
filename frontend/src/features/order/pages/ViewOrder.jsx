import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Utensils,
  User,
  Hash,
  ClipboardList,
  MessageSquare,
  ToggleRight,
  Package,
  DollarSign,
  Edit,
  Ban,
} from "lucide-react";

import { Breadcrumbs, Button } from "@/shared";
import { usePermissions } from "@/features/permissions";
import { getOrderById, updateOrderStatus, disableOrder } from "../services/orderServices";
import { showSuccessAlert, showErrorAlert, showDisableAlert } from "@/shared/services/alertService";

export default function OrderViewPage() {
  const { id } = useParams();
  return <OrderDetails key={id} id={id} />;
}

function OrderDetails({ id }) {
  const { can } = usePermissions();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getOrderById(id)
      .then((data) => {
        if (!active) return;
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.error("Error al cargar la orden:", err);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleToggleStatus = async () => {
    if (!order) return;
    try {
      const nextStatus = order.status === "Deshabilitada" ? "En preparación" : "Deshabilitada";
      await updateOrderStatus(order.id, nextStatus);
      setOrder((prev) => ({ ...prev, status: nextStatus }));
      await showSuccessAlert({
        title: "Estado actualizado",
        text: `El estado de la orden #${order.id} cambió a ${nextStatus}.`,
        timer: 2000,
      });
    } catch (err) {
      await showErrorAlert({
        title: "Error",
        text: err.message || "No se pudo cambiar el estado de la orden.",
      });
    }
  };

  const handleDisableOrder = async () => {
    if (!order) return;
    const confirm = await showDisableAlert({
      title: "¿Deshabilitar orden?",
      text: `¿Deseas deshabilitar la orden #${order.id}?`,
      confirmButtonText: "Sí, deshabilitar",
    });
    if (!confirm.isConfirmed) return;

    try {
      await disableOrder(order.id);
      setOrder((prev) => ({ ...prev, status: "Deshabilitada" }));
      await showSuccessAlert({
        title: "Orden deshabilitada",
        text: `La orden #${order.id} fue deshabilitada correctamente.`,
        timer: 2000,
      });
    } catch (err) {
      await showErrorAlert({
        title: "Error",
        text: err.message || "No se pudo deshabilitar la orden.",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-clear text-text-secondary">
        Cargando datos...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-clear text-text-secondary">
        <p className="text-title font-title font-heading text-text-primary">
          Orden no encontrada
        </p>
      </div>
    );
  }

  const isDisabled = order.status === "Deshabilitada";

  return (
    <div className="contenedor-1 @container mx-auto min-h-screen w-full min-w-0 max-w-410 px-2 py-4 font-title text-medium text-text-coffee sm:px-4 lg:px-8 lg:py-7">
      <Breadcrumbs
        items={[
          { label: "Inicio", to: "/dashboard/home" },
          { label: "Órdenes", to: "/dashboard/orderList" },
          { label: "Visualizar orden" },
        ]}
      />

      {/* HEADER */}
      <header className="contenedor-2 mt-5 mb-6 flex flex-col items-start justify-between gap-3 @xl:flex-row @xl:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <div>
            <h1 className="text-title leading-tight font-medium-custom tracking-tight text-text-primary @xl:text-main">
              Visualizar Orden
            </h1>
            <p className="mt-1 text-medium text-text-coffee">
              Consulta la información detallada de la orden, los platillos solicitados y su estado en el sistema.
            </p>
          </div>
        </div>

        <Link to="/dashboard/orderList" className="w-full @xs:w-auto">
          <Button className="inline-flex min-h-10 w-full items-center justify-center rounded-[10px] border border-brand px-5 py-2.5 text-medium font-medium-custom text-text-coffee transition-colors hover:bg-border-clear2/60 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus-ring">
            Volver a la lista
          </Button>
        </Link>
      </header>

      {/* TARJETA PRINCIPAL */}
      <section className="contenedor-3 @container mb-6 min-w-0 rounded-xl border border-background-clear bg-background-positive/72 p-3 shadow-[0_4px_18px] shadow-text-coffee/3 sm:p-5">
        <div className="contenedor-4 grid items-center gap-3 @xs:grid-cols-[auto_minmax(0,1fr)] @3xl:gap-5 @5xl:grid-cols-[auto_minmax(0,1.65fr)_minmax(0,0.7fr)_minmax(0,1fr)]">
          {/* ICONO PRINCIPAL */}
          <div className="contenedor-5 shrink-0">
            <div className="flex size-18 items-center justify-center rounded-full bg-border-clear2 text-brand-hover @xs:size-24 @3xl:size-36">
              <ClipboardList size={45} />
            </div>
          </div>

          {/* INFORMACIÓN */}
          <div className="contenedor-6 min-w-0">
            <h2 className="contenedor-6.1 mb-2 text-title leading-tight font-medium-custom tracking-tight text-text-primary wrap-anywhere @xl:text-main">
              Orden #{order.id}
            </h2>

            <div className="contenedor-6.2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-border-clear2 text-brand-hover text-small font-normal mb-4">
              <Utensils size={20} />
              Pedido de restaurante
            </div>

            <div className="contenedor-6.3 space-y-3 text-medium text-text-secondary wrap-anywhere">
              <div className="flex items-center gap-2">
                <Hash size={20} className="shrink-0 text-text-brand" />
                <span>Mesa: {order.table || "No registrada"}</span>
              </div>

              <div className="flex items-center gap-2">
                <User size={20} className="shrink-0 text-text-brand" />
                <span>Mesero: {order.waiter || "No registrado"}</span>
              </div>
            </div>
          </div>

          {/* ID */}
          <div className="self-stretch border-background-clear @5xl:border-l @5xl:pl-6">
            <p className="text-small text-text-muted mb-2">
              ID de orden
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-background-clear/75">
              <Hash size={20} className="text-text-secondary" />

              <span className="text-small font-medium-custom text-text-coffee">
                ORD-{String(order.id).padStart(5, "0")}
              </span>
            </div>
          </div>

          {/* ESTADO */}
          <div className="self-stretch border-background-clear @5xl:border-l @5xl:pl-6">
            <p className="text-small text-text-muted mb-2">
              Estado de la orden
            </p>

            <span
              className={`inline-flex max-w-full items-center gap-2 rounded-full px-3 py-2 text-medium font-medium-custom wrap-anywhere @sm:px-4 ${
                !isDisabled
                  ? "bg-surface-muted/55 text-text-secondary"
                  : "bg-brand-soft/30 text-text-coffee"
              }`}
            >
              <span className="order-last size-2.5 shrink-0 rounded-full bg-current"></span>
              {order.status || "Activo"}
            </span>
          </div>
        </div>
      </section>

      {/* PESTAÑAS */}
      <div className="my-4 overflow-x-auto rounded-xl border border-background-clear bg-background-positive/68 px-1">
        <div className="flex items-center">
          <div className="flex min-w-0 items-center gap-2 border-b-3 border-brand px-2 py-3 font-medium-custom text-text-brand wrap-anywhere @sm:px-4 @xl:gap-4 @xl:px-6">
            <ClipboardList size={20} />
            Información General
          </div>

        </div>
      </div>

      {/* CONTENIDO */}
      <div className="grid grid-cols-1 gap-3 @4xl:grid-cols-[minmax(0,1.86fr)_minmax(0,1fr)] @4xl:gap-4">
        {/* COLUMNA PRINCIPAL */}
        <div className="min-w-0 space-y-4">
          {/* DATOS DE LA ORDEN */}
          <div className="@container min-w-0 rounded-xl border border-background-clear bg-background-positive/72 p-3 shadow-[0_4px_18px] shadow-text-coffee/3 sm:p-5">
            <div className="mb-5 flex items-center gap-4">
              <ClipboardList size={20} className="shrink-0 text-text-brand" />

              <div>
                <h2 className="text-body font-medium-custom text-text-primary">
                  Datos de la orden
                </h2>

                <p className="text-medium text-text-secondary">
                  Información general de la orden
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-4 gap-y-3 @sm:grid-cols-2 @md:gap-x-9 @md:gap-y-6">
              {/* NÚMERO DE MESA */}
              <div className="flex min-w-0 items-start gap-3 [&>div]:min-w-0">
                <Hash
                  className="box-content shrink-0 rounded-full bg-border-clear2/45 p-2 text-text-brand"
                  size={20}
                />

                <div>
                  <p className="text-small text-text-muted">
                    Número de mesa
                  </p>

                  <p className="mt-1 text-medium text-text-secondary wrap-anywhere">
                    {order.table || "No registrado"}
                  </p>
                </div>
              </div>

              {/* MESERO RESPONSABLE */}
              <div className="flex min-w-0 items-start gap-3 [&>div]:min-w-0">
                <User
                  className="box-content shrink-0 rounded-full bg-border-clear2/45 p-2 text-text-brand"
                  size={20}
                />

                <div>
                  <p className="text-small text-text-muted">
                    Mesero responsable
                  </p>

                  <p className="mt-1 text-medium text-text-secondary wrap-anywhere">
                    {order.waiter || "No registrado"}
                  </p>
                </div>
              </div>

              {/* ESTADO */}
              <div className="flex min-w-0 items-start gap-3 [&>div]:min-w-0">
                <ToggleRight
                  className="box-content shrink-0 rounded-full bg-border-clear2/45 p-2 text-text-brand"
                  size={20}
                />

                <div>
                  <p className="text-small text-text-muted">
                    Estado
                  </p>

                  <p className="mt-1 text-medium text-text-secondary wrap-anywhere">
                    {order.status || "Activo"}
                  </p>
                </div>
              </div>

              {/* OBSERVACIONES */}
              <div className="flex min-w-0 items-start gap-3 [&>div]:min-w-0">
                <MessageSquare
                  className="box-content shrink-0 rounded-full bg-border-clear2/45 p-2 text-text-brand"
                  size={20}
                />

                <div>
                  <p className="text-small text-text-muted">
                    Observaciones especiales
                  </p>

                  <p className="mt-1 text-medium text-text-secondary wrap-anywhere">
                    {order.observations || "Sin observaciones"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* PLATILLOS SELECCIONADOS */}
          <div className="@container min-w-0 rounded-xl border border-background-clear bg-background-positive/72 p-3 shadow-[0_4px_18px] shadow-text-coffee/3 sm:p-5">
            <div className="mb-5 flex items-center gap-4">
              <Utensils size={20} className="shrink-0 text-text-brand" />

              <div>
                <h2 className="text-body font-medium-custom text-text-primary">
                  Platillos seleccionados
                </h2>

                <p className="text-medium text-text-secondary">
                  Platillos incluidos en la orden
                </p>
              </div>
            </div>

            {order.dishes && order.dishes.length > 0 ? (
              <div className="space-y-3">
                {order.dishes.map((dish, index) => (
                  <div
                    key={index}
                    className="@container min-w-0 rounded-xl border border-background-clear bg-background-clear/45 p-2.5 @sm:p-4"
                  >
                    <div className="grid grid-cols-1 gap-2 @2xs:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] @sm:gap-4">
                      {/* PLATILLO */}
                      <div className="flex min-w-0 items-start gap-3 [&>div]:min-w-0">
                        <Utensils
                          className="shrink-0 text-text-brand mt-0.5"
                          size={20}
                        />

                        <div>
                          <p className="text-small text-text-muted">
                            Platillo
                          </p>

                          <p className="mt-1 text-medium text-text-secondary wrap-anywhere">
                            {dish.name || "No registrado"}
                          </p>
                        </div>
                      </div>

                      {/* CANTIDAD */}
                      <div className="flex min-w-0 items-start gap-3 [&>div]:min-w-0">
                        <Package
                          className="shrink-0 text-text-brand mt-0.5"
                          size={20}
                        />

                        <div>
                          <p className="text-small text-text-muted">
                            Cantidad
                          </p>

                          <p className="mt-1 text-medium text-text-secondary wrap-anywhere">
                            {dish.quantity || "No registrado"}
                          </p>
                        </div>
                      </div>

                      {/* PRECIO */}
                      <div className="flex min-w-0 items-start gap-3 [&>div]:min-w-0">
                        <DollarSign
                          className="shrink-0 text-text-brand mt-0.5"
                          size={20}
                        />

                        <div>
                          <p className="text-small text-text-muted">
                            Precio
                          </p>

                          <p className="mt-1 text-medium text-text-secondary wrap-anywhere">
                            ${dish.price || "0"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-medium text-text-secondary">
                No hay platillos registrados en esta orden.
              </p>
            )}
          </div>
        </div>

        {/* COLUMNA DERECHA */}
        <div className="min-w-0 space-y-4">
          {/* RESUMEN */}
          <div className="@container min-w-0 rounded-xl border border-background-clear bg-background-positive/72 p-3 shadow-[0_4px_18px] shadow-text-coffee/3 sm:p-5">
            <div className="flex items-center gap-3 mb-5">
              <h2 className="text-body font-medium-custom text-text-primary">
                Resumen
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-small text-text-muted">
                  Número de orden
                </p>

                <p className="mt-1 text-medium text-text-secondary">
                  #{order.id}
                </p>
              </div>

              <div>
                <p className="text-small text-text-muted">
                  Total de platillos
                </p>

                <p className="mt-1 text-medium text-text-secondary">
                  {order.dishes?.length || 0}
                </p>
              </div>

              <div>
                <p className="text-small text-text-muted mb-2">
                  Total de la orden
                </p>

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-border-clear2 text-brand-hover font-medium-custom text-medium">
                  <DollarSign size={18} />
                  {order.total || "0"}
                </div>
              </div>
            </div>
          </div>

          {/* ACCIONES */}
          {(can("orders", "edit") || can("orders", "delete")) && (
            <div className="@container min-w-0 rounded-xl border border-background-clear bg-background-positive/72 p-3 shadow-[0_4px_18px] shadow-text-coffee/3 sm:p-5">
              <div className="grid gap-2.5 @lg:grid-cols-2 [&>button]:min-w-0 [&>button]:whitespace-normal">
                {can("orders", "edit") && (
                  <>
                    <Link to={`/dashboard/orders/${order.id}/edit`}>
                      <Button className="flex min-h-10 w-full items-center rounded-lg border border-background-clear bg-border-clear2/30 px-4 py-2.5 text-left text-medium text-text-coffee transition-colors hover:bg-border-clear2/70 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-focus-ring">
                        <span className="flex w-full items-center gap-2 wrap-anywhere [&>svg]:shrink-0 @sm:gap-4 [&>svg]:text-text-brand">
                          <Edit size={20} />
                          Editar orden
                        </span>
                      </Button>
                    </Link>

                    <Button onClick={handleToggleStatus}>
                      <span className="flex items-center justify-center gap-2 wrap-anywhere [&>svg]:shrink-0">
                        <ToggleRight size={20} />
                        Cambiar estado
                      </span>
                    </Button>
                  </>
                )}

                {can("orders", "delete") && (
                  <Button onClick={handleDisableOrder}>
                    <span className="flex items-center justify-center gap-2 wrap-anywhere [&>svg]:shrink-0">
                      <Ban size={20} />
                      Deshabilitar orden
                    </span>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}