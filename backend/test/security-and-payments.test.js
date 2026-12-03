import { test } from "node:test";
import assert from "node:assert/strict";
import { reconcilePayments } from "../src/features/sales/checkoutPayments.js";
import { requireAdmin, requirePermission } from "../src/middlewares/permission.middleware.js";

test("el cobro toma el total del servidor y calcula la devuelta", () => {
    const payment = reconcilePayments(25.35, {
        total: 25.35, receivedAmount: 27, changeAmount: 200,
        payments: [{ method: "tarjeta", amount: 10 }, { method: "efectivo", amount: 15.35 }],
    });
    assert.equal(payment.totalAmount, 25.35);
    assert.equal(payment.changeAmount, 1.65);
    assert.equal(payment.paymentMethod, "mixto");
});

test("rechaza el total alterado, sumas incorrectas y métodos no admitidos", () => {
    assert.throws(() => reconcilePayments(100, { total: 1 }), { status: 409 });
    for (const payment of [
        { method: "tarjeta", amount: 101 },
        { method: "transferencia", amount: 99 },
        { method: "efectivo", amount: 100.001 },
        { method: "desconocido", amount: 100 },
    ]) {
        assert.throws(() => reconcilePayments(100, { total: 100, payments: [payment] }), { status: 422 });
    }
    assert.throws(() => reconcilePayments(100, {
        total: 100, receivedAmount: 110, payments: [{ method: "tarjeta", amount: 100 }],
    }), { status: 422 });
});

test("permite cambio en efectivo incluso con pago neto totalmente digital", () => {
    const result = reconcilePayments(100, {
        total: 100, receivedAmount: 110,
        payments: [{ method: "tarjeta", amount: 100 }, { method: "efectivo", amount: 0 }],
    });
    assert.equal(result.changeAmount, 10);
    assert.equal(result.paymentMethod, "tarjeta");
});

function statusFrom(guard, { user, permissions }, id) {
    const response = { status: (code) => ({ json: () => code }) };
    return guard({ access: { user, permissions }, params: { id } }, response, () => 200);
}

test("las guardias aplican permisos efectivos y limitan el perfil propio", () => {
    const mesero = { user: { id: 7, isSuperUser: false }, permissions: { orders: ["view"] } };
    assert.equal(statusFrom(requirePermission("orders", "view"), mesero), 200);
    assert.equal(statusFrom(requirePermission("orders", "edit"), mesero), 403);
    assert.equal(statusFrom(requireAdmin, mesero), 403);
    const own = requirePermission("users", "view", { ownProfile: true });
    assert.equal(statusFrom(own, mesero, "7"), 200);
    assert.equal(statusFrom(own, mesero, "8"), 403);
    assert.equal(statusFrom(requireAdmin, { user: { isSuperUser: true } }), 200);
});
