const acceptedMethods = new Set(["efectivo", "tarjeta", "transferencia"]);

function cents(value) {
    if ((typeof value !== "number" && typeof value !== "string") || !/^\d+(\.\d{1,2})?$/.test(String(value))) return NaN;
    const amount = Math.round(Number(value) * 100);
    return Number.isSafeInteger(amount) && amount <= 999999999999 ? amount : NaN;
}

export function reconcilePayments(total, payload) {
    const expected = cents(total);
    if (!(expected > 0) || cents(payload.total) !== expected) {
        throw Object.assign(new Error("El total de la mesa cambió. Actualiza los consumos antes de cobrar."), { status: 409 });
    }
    const supplied = payload.payments;
    if (!Array.isArray(supplied) || !supplied.length || supplied.length > 20) {
        throw Object.assign(new Error("Registra los medios de pago."), { status: 422 });
    }
    const payments = supplied.map((payment) => ({ method: payment?.method, amount: cents(payment?.amount) }));
    const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);
    const received = cents(payload.receivedAmount ?? total);
    if (payments.some(({ method, amount }) => !acceptedMethods.has(method) || !Number.isSafeInteger(amount) || amount < 0 || (amount === 0 && method !== "efectivo"))
        || paid !== expected || !Number.isSafeInteger(received) || received < expected
        || (received > expected && !payments.some(({ method }) => method === "efectivo"))) {
        throw Object.assign(new Error("Los medios de pago y valores recibidos no coinciden con el total."), { status: 422 });
    }
    const net = payments.filter(({ amount }) => amount > 0);
    return {
        totalAmount: expected / 100,
        receivedAmount: received / 100,
        changeAmount: (received - expected) / 100,
        paymentMethod: new Set(net.map(({ method }) => method)).size > 1 ? "mixto" : net[0].method,
        normalizedPayments: net.map(({ method, amount }) => ({ method, amount: amount / 100 })),
    };
}
