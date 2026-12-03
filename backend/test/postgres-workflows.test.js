import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { once } from "node:events";
import pg from "pg";
import bcrypt from "bcrypt";
import "dotenv/config";

test("PostgreSQL: permisos, migración, recetas, stock, cobro e historial", {
    skip: process.env.TEST_POSTGRES !== "1",
}, async () => {
    const schema = `aurum_test_${crypto.randomUUID().replaceAll("-", "")}`;
    const connection = {
        host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME,
    };
    const database = new pg.Client(connection);
    await database.connect();
    let schemaCreated = false;
    let pool;
    let server;
    try {
        await database.query(`CREATE SCHEMA "${schema}"`);
        schemaCreated = true;
        process.env.PGOPTIONS = `-c search_path=${schema}`;
        process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
        const dbModule = await import("../src/config/db.js");
        pool = dbModule.pool;
        const { initDatabaseTables } = await import("../src/config/initDatabase.js");
        const { default: app } = await import("../src/app.js");
        await dbModule.ensureBaseTables();
        const { rows: [admin] } = await pool.query(`
            INSERT INTO usuarios (id_rol, user_name, user_email, user_document_number, user_password, is_staff, is_active, is_superuser)
            SELECT id_rol, 'Admin de prueba', 'admin@example.invalid', 'TEST-1',
                'ClaveDePrueba#1', TRUE, TRUE, TRUE FROM roles WHERE nombre_rol = 'administrador'
            RETURNING id_usuario
        `);
        await initDatabaseTables();
        await initDatabaseTables();
        const { rows: [migrated] } = await pool.query("SELECT user_password FROM usuarios WHERE id_usuario = $1", [admin.id_usuario]);
        assert.ok(await bcrypt.compare("ClaveDePrueba#1", migrated.user_password));
        assert.notEqual(migrated.user_password, "ClaveDePrueba#1");
        const { rows: [waiter] } = await pool.query(`
            INSERT INTO usuarios (id_rol, user_name, user_email, user_document_number, user_password, is_staff, is_active)
            SELECT id_rol, 'Mesero de prueba', 'mesero@example.invalid', 'TEST-2', $1, TRUE, TRUE
            FROM roles WHERE nombre_rol = 'mesero' RETURNING id_usuario
        `, [migrated.user_password]);

        server = app.listen(0, "127.0.0.1");
        await once(server, "listening");
        const base = `http://127.0.0.1:${server.address().port}/api`;
        async function call(route, { method = "GET", token, body } = {}) {
            const response = await fetch(base + route, {
                method,
                headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    ...(body ? { "Content-Type": "application/json" } : {}),
                },
                body: body ? JSON.stringify(body) : undefined,
            });
            return { status: response.status, data: await response.json().catch(() => null) };
        }
        const logIn = (email) => call("/auth/login", { method: "POST", body: { email, password: "ClaveDePrueba#1" } });
        const adminAuth = await logIn("admin@example.invalid");
        const waiterAuth = await logIn("mesero@example.invalid");
        assert.equal(adminAuth.status, 200);
        assert.equal(waiterAuth.status, 200);
        const adminToken = adminAuth.data.token;
        const token = waiterAuth.data.token;
        assert.equal((await call("/permissions", { token })).status, 403);
        assert.equal((await call("/users/" + waiter.id_usuario, { token })).status, 200);
        assert.equal((await call("/users/" + admin.id_usuario, { token })).status, 403);

        const { rows: [item] } = await pool.query("SELECT id_item FROM inventory ORDER BY id_item LIMIT 1");
        const { rows: [dish] } = await pool.query("SELECT id_menu_item, price FROM menu_items ORDER BY id_menu_item LIMIT 1");
        const { rows: [table] } = await pool.query("SELECT id_table, table_number FROM dining_tables ORDER BY table_number LIMIT 1");
        await pool.query("UPDATE inventory SET current_stock = 10, minimum_stock = 10 WHERE id_item = $1", [item.id_item]);
        const recipePath = `/menu/${dish.id_menu_item}/recipe`;
        const recipe = { ingredients: [{ id: item.id_item, quantity: "1.50" }] };
        assert.equal((await call(recipePath, { method: "PUT", token, body: recipe })).status, 403);
        assert.equal((await call(recipePath, { method: "PUT", token: adminToken, body: recipe })).status, 200);
        const storedRecipe = await call(recipePath, { token: adminToken });
        assert.equal(storedRecipe.data.find(({ id }) => id === item.id_item).quantity, "1.50");

        const order = await call("/orders", { method: "POST", token, body: {
            orderType: "mesa", tableNumber: table.table_number,
            items: [{ productId: dish.id_menu_item, quantity: 2, price: 1 }],
        } });
        assert.equal(order.status, 201);
        const correctTotal = Number(dish.price) * 2;
        const checkoutPath = "/sales/checkout-table";
        const pay = (total) => call(checkoutPath, { method: "POST", token, body: {
            tableId: table.id_table, total, payments: [{ method: "efectivo", amount: total }],
        } });
        assert.equal((await pay(2)).status, 409);
        const statusPath = `/orders/${order.data.orderId}/status`;
        for (let attempt = 0; attempt < 2; attempt++) {
            assert.equal((await call(statusPath, { method: "PATCH", token, body: { status: "Lista" } })).status, 200);
        }
        const sale = await pay(correctTotal);
        assert.equal(sale.status, 201);
        assert.equal(sale.data.sale.total, correctTotal);
        assert.equal((await pay(correctTotal)).status, 400);
        const { rows: [stock] } = await pool.query("SELECT current_stock FROM inventory WHERE id_item = $1", [item.id_item]);
        assert.equal(Number(stock.current_stock), 7);
        const { rows: [movement] } = await pool.query("SELECT count(*)::int AS count FROM inventory_entries WHERE id_item = $1", [item.id_item]);
        assert.equal(movement.count, 1);
        const shortageOrder = await call("/orders", { method: "POST", token, body: {
            orderType: "llevar", items: [{ productId: dish.id_menu_item, quantity: 10 }],
        } });
        assert.equal(shortageOrder.status, 201);
        const rejected = await call(`/orders/${shortageOrder.data.orderId}/status`, {
            method: "PATCH", token, body: { status: "Lista" },
        });
        assert.equal(rejected.status, 409);
        const { rows: [unchanged] } = await pool.query("SELECT current_stock FROM inventory WHERE id_item = $1", [item.id_item]);
        assert.equal(Number(unchanged.current_stock), 7);

        assert.equal((await call("/notifications", { token })).status, 200);
        await pool.query("UPDATE inventory SET current_stock = 30 WHERE id_item = $1", [item.id_item]);
        assert.equal((await call("/notifications", { token })).status, 200);
        const history = await call("/notifications/history", { token });
        assert.ok(history.data.some(({ kind, readAt }) => kind === "low-stock" && readAt === null));
        assert.equal((await call("/notifications/history/read", { method: "PATCH", token })).status, 204);
        assert.ok((await call("/notifications/history", { token })).data.every(({ readAt }) => readAt));
        assert.deepEqual((await call("/notifications/history", { token: adminToken })).data, []);
    } finally {
        if (server) await new Promise((resolve) => server.close(resolve));
        if (pool) await pool.end();
        if (schemaCreated) await database.query(`DROP SCHEMA "${schema}" CASCADE`);
        await database.end();
    }
});
