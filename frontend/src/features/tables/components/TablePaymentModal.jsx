import { useMemo, useState } from "react";
import {
  Banknote,
  CreditCard,
  Smartphone,
  CheckCircle2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Button, Input } from "@/shared";

const PAYMENT_METHODS = [
  { id: "efectivo", label: "Efectivo", icon: Banknote },
  { id: "tarjeta", label: "Tarjeta", icon: CreditCard },
  { id: "transferencia", label: "Transferencia", icon: Smartphone },
];

const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value || 0);

const roundMoney = (value) => Math.round(value * 100) / 100;

export default function TablePaymentModal({
  isOpen,
  table,
  orderItems = [],
  onClose,
  onConfirmPayment,
  isSubmitting = false,
}) {
  const total = useMemo(
    () =>
      roundMoney(orderItems.reduce(
        (acc, item) => acc + roundMoney(Number(item.price || 0) * Number(item.quantity || 1)),
        0
      )),
    [orderItems]
  );

  const [payments, setPayments] = useState([
    { id: 1, method: "efectivo", amount: total > 0 ? String(total) : "" },
  ]);
  const [error, setError] = useState("");

  const { totalEntered, cashEntered, nonCashEntered, remaining, changeAmount } =
    useMemo(() => {
      const entered = roundMoney(payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0));
      const cash = roundMoney(payments
        .filter((p) => p.method === "efectivo")
        .reduce((sum, p) => sum + (Number(p.amount) || 0), 0));
      const nonCash = roundMoney(entered - cash);
      const rem = Math.max(0, roundMoney(total - entered));
      const excess = Math.max(0, roundMoney(entered - total));

      return {
        totalEntered: entered,
        cashEntered: cash,
        nonCashEntered: nonCash,
        remaining: rem,
        changeAmount: excess > 0 && cash >= excess ? excess : 0,
      };
    }, [payments, total]);

  if (!isOpen || !table) return null;

  const handleMethodChange = (id, method) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, method } : p))
    );
    if (error) setError("");
  };

  const handleAmountChange = (id, amount) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, amount } : p))
    );
    if (error) setError("");
  };

  const handleAddPayment = () => {
    const usedMethods = new Set(payments.map((p) => p.method));
    const nextMethod =
      PAYMENT_METHODS.find((m) => !usedMethods.has(m.id))?.id || "tarjeta";

    setPayments((prev) => [
      ...prev,
      {
        id: Date.now() + Math.random(),
        method: nextMethod,
        amount: remaining > 0 ? String(remaining) : "",
      },
    ]);
    if (error) setError("");
  };

  const handleRemovePayment = (id) => {
    if (payments.length <= 1) return;
    setPayments((prev) => prev.filter((p) => p.id !== id));
    if (error) setError("");
  };

  const handleConfirm = async () => {
    setError("");

    if (total <= 0) {
      setError("La mesa no tiene consumos registrados para cobrar.");
      return;
    }

    if (payments.some((p) => !/^\d+(\.\d{1,2})?$/.test(p.amount) || Number(p.amount) <= 0)) {
      setError("Cada pago debe ser mayor a $0 y tener hasta dos decimales.");
      return;
    }

    if (nonCashEntered > total) {
      setError("El monto en tarjeta o transferencia no puede superar el total a pagar.");
      return;
    }

    if (totalEntered < total) {
      setError(`Faltan ${formatCOP(remaining)} por cubrir para completar el pago.`);
      return;
    }

    const excess = Math.max(0, roundMoney(totalEntered - total));
    if (excess > cashEntered) {
      setError("El excedente para devuelta solo puede provenir del pago en efectivo.");
      return;
    }

    let pendingChange = excess;
    const normalizedPayments = payments.map((p) => {
      const rawAmount = Number(p.amount) || 0;
      if (p.method === "efectivo" && pendingChange > 0) {
        const discount = Math.min(rawAmount, pendingChange);
        pendingChange = roundMoney(pendingChange - discount);
        return { method: p.method, amount: roundMoney(rawAmount - discount) };
      }
      return { method: p.method, amount: rawAmount };
    });

    await onConfirmPayment({
      tableId: table.id,
      tableName: table.name || `Mesa ${table.number}`,
      items: orderItems,
      total,
      paymentMethod: normalizedPayments.length > 1 ? "mixto" : normalizedPayments[0].method,
      payments: normalizedPayments,
      receivedAmount: totalEntered,
      changeAmount,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop/60 px-4 py-6 backdrop-blur-xs"
    >
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col rounded-2xl border border-border-clear bg-background-div p-5 shadow-2xl sm:p-6">
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-border-clear pb-4">
          <div>
            <h2
              id="payment-modal-title"
              className="text-large font-heading text-text-primary"
            >
              Cobrar {table.name || `Mesa ${table.number}`}
            </h2>
            <p className="text-small text-text-secondary">
              Puedes cobrar en un solo método o dividir el total entre varios.
            </p>
          </div>

          <Button
            type="button"
            variant="tertiary"
            onClick={onClose}
            aria-label="Cerrar modal de cobro"
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>

        {/* Contenido con scroll */}
        <div className="mt-4 space-y-4 overflow-y-auto pr-1">
          {/* Resumen de consumo */}
          <div className="max-h-36 space-y-2 overflow-y-auto rounded-xl border border-border-clear2 bg-background p-3.5">
            {orderItems.length === 0 ? (
              <p className="text-small text-text-secondary">
                No hay productos cargados en esta mesa.
              </p>
            ) : (
              orderItems.map((item, index) => (
                <div
                  key={item.id || index}
                  className="flex items-center justify-between text-small"
                >
                  <span className="text-text-primary">
                    {item.quantity}x {item.name}
                  </span>
                  <span className="font-medium-custom text-text-secondary">
                    {formatCOP(item.price * item.quantity)}
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Total general */}
          <div className="flex items-center justify-between rounded-xl border border-border-clear2 bg-brand-soft/15 px-4 py-3">
            <span className="text-medium font-heading text-text-primary">
              Total a pagar
            </span>
            <span className="text-large font-heading text-text-brand">
              {formatCOP(total)}
            </span>
          </div>

          {/* Lista de métodos de pago */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-small font-medium-custom text-text-primary">
                Métodos de pago
              </p>

              <Button
                type="button"
                variant="tertiary"
                size="sm"
                onClick={handleAddPayment}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Plus size={16} aria-hidden="true" />
                  Agregar otro método
                </span>
              </Button>
            </div>

            {payments.map((payment, index) => (
              <div
                key={payment.id}
                className="space-y-3 rounded-xl border border-border-clear2 bg-background p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-small font-medium-custom text-text-secondary">
                    Pago #{index + 1}
                  </span>

                  {payments.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePayment(payment.id)}
                      aria-label={`Eliminar pago ${index + 1}`}
                      className="inline-flex items-center gap-1 text-small text-error hover:underline"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Quitar
                    </button>
                  )}
                </div>

                {/* Selector de método */}
                <div className="grid grid-cols-3 gap-2">
                  {PAYMENT_METHODS.map(({ id, label, icon: Icon }) => {
                    const selected = payment.method === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleMethodChange(payment.id, id)}
                        aria-pressed={selected}
                        className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 py-2 text-small font-medium-custom transition-colors ${
                          selected
                            ? "border-brand bg-brand-soft/20 text-text-brand"
                            : "border-border-clear2 bg-background-div text-text-secondary hover:bg-brand-soft/10"
                        }`}
                      >
                        <Icon size={16} aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Monto para este método */}
                <Input
                  label="Monto a pagar con este método"
                  type="number"
                  min={0}
                  placeholder="Ej: 25000"
                  value={payment.amount}
                  onChange={(e) => handleAmountChange(payment.id, e.target.value)}
                />
              </div>
            ))}
          </div>

          {/* Resumen de saldo restante y cambio */}
          <div className="space-y-1.5 rounded-xl border border-border-clear2 bg-background p-3.5 text-small">
            <div className="flex items-center justify-between">
              <span className="text-text-secondary">Total ingresado:</span>
              <span className="font-medium-custom text-text-primary">
                {formatCOP(totalEntered)}
              </span>
            </div>

            {remaining > 0 ? (
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Restante por pagar:</span>
                <span className="font-heading text-error">
                  {formatCOP(remaining)}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Cambio / Devuelta en efectivo:</span>
                <span className="font-heading text-text-brand">
                  {formatCOP(changeAmount)}
                </span>
              </div>
            )}
          </div>

          {error && (
            <p role="alert" className="text-small text-error">
              {error}
            </p>
          )}
        </div>

        {/* Acciones */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-border-clear pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={handleConfirm}
            disabled={isSubmitting || total <= 0 || remaining > 0}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 size={18} aria-hidden="true" />
              {isSubmitting ? "Procesando..." : "Pagar y liberar mesa"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
