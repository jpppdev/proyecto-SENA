// backend/src/features/sales/sale.repository.js
import { pool } from "../../config/db.js";

const ACTIVE_ORDER_STATUSES = [
  "pending",
  "pendiente",
  "en preparación",
  "en preparacion",
];

async function ensureSalesTable(client = pool) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS sales (
      id_sale SERIAL PRIMARY KEY,
      invoice_number VARCHAR(30) UNIQUE NOT NULL,
      id_table INT REFERENCES dining_tables(id_table) ON DELETE SET NULL,
      table_number INT,
      table_name VARCHAR(100) NOT NULL,
      order_ids JSONB DEFAULT '[]'::jsonb,
      waiter_id INT REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
      waiter_name VARCHAR(200) NOT NULL DEFAULT 'Sin asignar',
      customer_name VARCHAR(150) NOT NULL DEFAULT 'Cliente general',
      payment_method VARCHAR(50) NOT NULL,
      payments JSONB NOT NULL DEFAULT '[]'::jsonb,
      items JSONB NOT NULL DEFAULT '[]'::jsonb,
      total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
      received_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
      change_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
      paid_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

function mapSaleRow(row) {
  const items = Array.isArray(row.items) ? row.items : [];
  const payments = Array.isArray(row.payments) ? row.payments : [];
  const orderIds = Array.isArray(row.order_ids) ? row.order_ids : [];
  const itemsCount = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  return {
    id: row.id_sale,
    invoiceNumber: row.invoice_number,
    tableId: row.id_table,
    tableNumber: row.table_number,
    tableName: row.table_name,
    orderIds,
    waiterId: row.waiter_id,
    waiterName: row.waiter_name || "Sin asignar",
    customerName: row.customer_name || "Cliente general",
    paymentMethod: row.payment_method,
    payments,
    items,
    itemsCount,
    total: Number(row.total_amount) || 0,
    receivedAmount: Number(row.received_amount) || 0,
    changeAmount: Number(row.change_amount) || 0,
    paidAt: row.paid_at,
    createdAt: row.paid_at,
  };
}

export const saleRepository = {
  async checkoutTable(payload, authUser = null) {
    await ensureSalesTable();
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const tableRes = await client.query(
        `
        SELECT id_table, table_number, table_name, status
        FROM dining_tables
        WHERE id_table = $1 AND is_active = TRUE
        FOR UPDATE
        `,
        [payload.tableId]
      );

      if (tableRes.rows.length === 0) {
        const err = new Error("La mesa seleccionada no existe o está inactiva.");
        err.status = 404;
        throw err;
      }

      const table = tableRes.rows[0];
      const resolvedTableName =
        payload.tableName?.trim() ||
        table.table_name?.trim() ||
        `Mesa ${table.table_number}`;

      // Buscar órdenes activas de la mesa con el mesero asignado
      const ordersRes = await client.query(
        `
        SELECT
          o.id_order,
          o.id_usuario,
          o.customer_name,
          o.total_amount,
          TRIM(CONCAT(COALESCE(u.user_name, ''), ' ', COALESCE(u.user_lastname, ''))) AS waiter_full_name
        FROM orders o
        LEFT JOIN usuarios u ON o.id_usuario = u.id_usuario
        WHERE o.id_table = $1
          AND LOWER(TRIM(COALESCE(o.order_status, ''))) = ANY($2::text[])
        ORDER BY o.id_order ASC
        FOR UPDATE OF o
        `,
        [table.id_table, ACTIVE_ORDER_STATUSES]
      );

      const activeOrders = ordersRes.rows;
      const orderIds = activeOrders.map((o) => o.id_order);

      // Obtener los productos desde order_details si hay órdenes activas
      let resolvedItems = [];
      if (orderIds.length > 0) {
        const detailsRes = await client.query(
          `
          SELECT
            od.id_menu_item AS id,
            COALESCE(mi.item_name, 'Producto') AS name,
            od.quantity,
            CAST(od.unit_price AS FLOAT) AS price,
            CAST(od.subtotal AS FLOAT) AS subtotal
          FROM order_details od
          LEFT JOIN menu_items mi ON od.id_menu_item = mi.id_menu_item
          WHERE od.id_order = ANY($1::int[])
          ORDER BY od.id_order_detail ASC
          `,
          [orderIds]
        );
        resolvedItems = detailsRes.rows.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: Number(item.quantity) || 1,
          price: Number(item.price) || 0,
          subtotal:
            Number(item.subtotal) ||
            (Number(item.price) || 0) * (Number(item.quantity) || 1),
        }));
      }

      if (resolvedItems.length === 0 && Array.isArray(payload.items)) {
        resolvedItems = payload.items.map((item) => {
          const quantity = Number(item.quantity) || 1;
          const price = Number(item.price) || 0;
          return {
            id: item.id ?? null,
            name: String(item.name || "Producto").trim(),
            quantity,
            price,
            subtotal: quantity * price,
          };
        });
      }

      if (resolvedItems.length === 0) {
        const err = new Error("La mesa no tiene productos registrados para cobrar.");
        err.status = 400;
        throw err;
      }

      // Resolver mesero: primero el de la orden activa, si no, el usuario autenticado
      let waiterId = activeOrders[0]?.id_usuario ?? authUser?.id ?? null;
      let waiterName = activeOrders[0]?.waiter_full_name?.trim() || "";

      if (!waiterName && waiterId) {
        const userRes = await client.query(
          `
          SELECT TRIM(CONCAT(COALESCE(user_name, ''), ' ', COALESCE(user_lastname, ''))) AS full_name
          FROM usuarios
          WHERE id_usuario = $1
          `,
          [waiterId]
        );
        waiterName = userRes.rows[0]?.full_name?.trim() || "";
      }

      if (!waiterName) {
        waiterName =
          payload.waiterName?.trim() ||
          authUser?.name ||
          authUser?.email ||
          "Mesero";
      }

      const customerName =
        payload.customerName?.trim() ||
        activeOrders.find((o) => o.customer_name?.trim())?.customer_name?.trim() ||
        "Cliente general";

      const itemsTotal = resolvedItems.reduce(
        (sum, item) => sum + (Number(item.subtotal) || 0),
        0
      );
      const totalAmount =
        Number(payload.total) > 0 ? Number(payload.total) : itemsTotal;

      const normalizedPayments =
        Array.isArray(payload.payments) && payload.payments.length > 0
          ? payload.payments.map((p) => ({
              method: String(p.method || "efectivo").toLowerCase(),
              amount: Number(p.amount) || 0,
            }))
          : [
              {
                method: String(payload.paymentMethod || "efectivo").toLowerCase(),
                amount: totalAmount,
              },
            ];

      const paymentMethod =
        payload.paymentMethod?.trim().toLowerCase() ||
        (normalizedPayments.length > 1 ? "mixto" : normalizedPayments[0].method);

      const receivedAmount =
        Number(payload.receivedAmount) > 0
          ? Number(payload.receivedAmount)
          : totalAmount;
      const changeAmount = Math.max(0, Number(payload.changeAmount) || 0);

      // Insertar venta con folio temporal y actualizar a FAC-00001
      const tempInvoice = `TMP-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const insertRes = await client.query(
        `
        INSERT INTO sales (
          invoice_number,
          id_table,
          table_number,
          table_name,
          order_ids,
          waiter_id,
          waiter_name,
          customer_name,
          payment_method,
          payments,
          items,
          total_amount,
          received_amount,
          change_amount
        )
        VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10::jsonb, $11::jsonb, $12, $13, $14)
        RETURNING id_sale
        `,
        [
          tempInvoice,
          table.id_table,
          table.table_number,
          resolvedTableName,
          JSON.stringify(orderIds),
          waiterId,
          waiterName,
          customerName,
          paymentMethod,
          JSON.stringify(normalizedPayments),
          JSON.stringify(resolvedItems),
          totalAmount,
          receivedAmount,
          changeAmount,
        ]
      );

      const saleId = insertRes.rows[0].id_sale;
      const invoiceNumber = `FAC-${String(saleId).padStart(5, "0")}`;

      const updatedSaleRes = await client.query(
        `
        UPDATE sales
        SET invoice_number = $1
        WHERE id_sale = $2
        RETURNING *
        `,
        [invoiceNumber, saleId]
      );

      // Marcar órdenes activas como completadas y liberar la mesa
      if (orderIds.length > 0) {
        await client.query(
          `
          UPDATE orders
          SET order_status = 'Completada'
          WHERE id_order = ANY($1::int[])
          `,
          [orderIds]
        );
      }

      await client.query(
        `
        UPDATE dining_tables
        SET status = 'available'
        WHERE id_table = $1
        `,
        [table.id_table]
      );

      await client.query("COMMIT");
      return mapSaleRow(updatedSaleRes.rows[0]);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },

  async getDailySales(date) {
    await ensureSalesTable();

    const targetDate =
      date && /^\d{4}-\d{2}-\d{2}$/.test(String(date))
        ? String(date)
        : null;

    const result = targetDate
      ? await pool.query(
          `
          SELECT *
          FROM sales
          WHERE DATE(paid_at) = $1::date
          ORDER BY paid_at DESC, id_sale DESC
          `,
          [targetDate]
        )
      : await pool.query(
          `
          SELECT *
          FROM sales
          WHERE DATE(paid_at) = CURRENT_DATE
          ORDER BY paid_at DESC, id_sale DESC
          `
        );

    return result.rows.map(mapSaleRow);
  },

  async getSaleById(id) {
    await ensureSalesTable();

    const result = await pool.query(
      `SELECT * FROM sales WHERE id_sale = $1`,
      [id]
    );
    if (result.rows.length === 0) return null;
    return mapSaleRow(result.rows[0]);
  },
};
