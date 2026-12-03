import { Router } from "express";
import { pool } from "../../config/db.js";

const router = Router();

router.get("/", async (req, res, next) => {
    const userId = req.access.user.id;
    const canRead = (module) => req.access.user.isSuperUser || req.access.permissions[module]?.includes("view");
    let client;
    try {
        client = await pool.connect();
        await client.query("BEGIN");
        await client.query("SELECT id_usuario FROM usuarios WHERE id_usuario = $1 FOR UPDATE", [userId]);
        const { rows } = await client.query(`
            WITH recipient AS (
                SELECT CASE WHEN u.is_superuser THEN 'administrador' ELSE r.nombre_rol END AS role
                FROM usuarios u LEFT JOIN roles r USING (id_rol)
                WHERE u.id_usuario = $1 AND u.is_active IS TRUE
            ), recent_orders AS (
                SELECT id_order, lower(trim(order_status)) AS status, created_at, status_changed_at
                FROM orders
                WHERE created_at >= LOCALTIMESTAMP - INTERVAL '24 hours'
                   OR status_changed_at >= LOCALTIMESTAMP - INTERVAL '24 hours'
            ), matches AS (
                SELECT 'new-order' AS kind, id_order AS reference, NULL::text AS detail
                FROM recent_orders, recipient
                WHERE $2 AND role = 'cocinero' AND status IN ('pending', 'pendiente', 'preparing', 'en preparación')
                  AND created_at >= LOCALTIMESTAMP - INTERVAL '24 hours'
                UNION ALL
                SELECT 'ready-order', id_order, NULL
                FROM recent_orders, recipient
                WHERE $2 AND role = 'mesero' AND status IN ('ready', 'lista', 'listo')
                UNION ALL
                SELECT 'cancelled-order', id_order, NULL
                FROM recent_orders, recipient
                WHERE $2 AND role IN ('mesero', 'cocinero') AND status IN ('cancelled', 'canceled', 'cancelada', 'cancelado')
                  AND COALESCE(status_changed_at, created_at) >= LOCALTIMESTAMP - INTERVAL '24 hours'
                UNION ALL
                SELECT 'unavailable-dish', id_menu_item, item_name
                FROM menu_items, recipient
                WHERE role IN ('administrador', 'mesero') AND is_active IS TRUE AND is_available IS FALSE
                UNION ALL
                SELECT 'ending-contract', u.id_usuario, concat_ws(' ', u.user_name, u.user_lastname)
                FROM usuarios u CROSS JOIN recipient
                JOIN LATERAL (
                    SELECT end_date, estado_vinculo FROM contratos_laborales c
                    WHERE c.id_usuario = u.id_usuario AND c.start_date <= CURRENT_DATE
                    ORDER BY c.start_date DESC, c.id_contrato DESC LIMIT 1
                ) c ON TRUE
                WHERE role = 'administrador' AND u.is_active IS TRUE AND lower(c.estado_vinculo) = 'activo'
                  AND c.end_date BETWEEN CURRENT_DATE AND CURRENT_DATE + 30
                UNION ALL
                SELECT 'suspicious-login', NULL, NULL
                FROM login_attempts, recipient
                WHERE role = 'administrador' AND recent_failures >= 2
                  AND failure_window_started_at >= CURRENT_TIMESTAMP - INTERVAL '15 minutes'
                UNION ALL
                SELECT alerts.kind, i.id_item, i.item_name
                FROM inventory i
                CROSS JOIN LATERAL (VALUES
                    ('exhausted', i.current_stock <= 0),
                    ('low-stock', i.current_stock > 0 AND i.current_stock <= i.minimum_stock),
                    ('expired', i.expiration_date < CURRENT_DATE),
                    ('expiring', i.expiration_date BETWEEN CURRENT_DATE AND CURRENT_DATE + 7),
                    ('damaged', i.is_damaged)
                ) alerts(kind, applies)
                WHERE $3 AND i.is_active AND alerts.applies
                UNION ALL
                SELECT 'order-shortage', id_order, array_to_string(stock_shortage, ', ')
                FROM orders WHERE $2 AND cardinality(stock_shortage) > 0
                UNION ALL
                SELECT 'delayed-order', id_order, NULL FROM orders, recipient
                WHERE role = 'administrador' AND lower(trim(order_status)) IN ('pending', 'pendiente')
                  AND created_at <= LOCALTIMESTAMP - INTERVAL '15 minutes'
                UNION ALL
                SELECT 'blocked-account', NULL, NULL FROM login_attempts, recipient
                WHERE role = 'administrador' AND blocked_until > CURRENT_TIMESTAMP
            )
            SELECT kind, count(*)::int AS count, max(reference) AS reference, max(detail) AS detail,
                array_agg(reference ORDER BY reference) AS members
            FROM matches GROUP BY kind
        `, [userId, Boolean(canRead("orders")), Boolean(canRead("inventory"))]);

        const snapshots = rows.map((row) => ({ ...row, snapshot_key: JSON.stringify([row.kind, row.members, row.detail]) }));
        await client.query(`
            UPDATE notification_history SET resolved_at = CURRENT_TIMESTAMP
            WHERE id_usuario = $1 AND resolved_at IS NULL AND NOT (snapshot_key = ANY($2::text[]))
        `, [userId, snapshots.map(({ snapshot_key }) => snapshot_key)]);
        await client.query(`
            INSERT INTO notification_history (id_usuario, kind, count, reference, detail, snapshot_key)
            SELECT $1, kind, count, reference, detail, snapshot_key
            FROM jsonb_to_recordset($2::jsonb) AS alert(kind text, count int, reference int, detail text, snapshot_key text)
            ON CONFLICT (id_usuario, snapshot_key) WHERE resolved_at IS NULL DO NOTHING
        `, [userId, JSON.stringify(snapshots)]);
        await client.query("COMMIT");
        return res.json(rows.map(({ kind, count, reference, detail }) => ({ kind, count, reference, detail })));
    } catch (error) {
        if (client) await client.query("ROLLBACK");
        return next(error);
    } finally {
        client?.release();
    }
});

router.get("/history", async (req, res, next) => {
    try {
        const { rows } = await pool.query(`
            SELECT id, kind, count, first_seen_at AS "createdAt", read_at AS "readAt"
            FROM notification_history WHERE id_usuario = $1 ORDER BY id DESC LIMIT 100
        `, [req.access.user.id]);
        return res.json(rows);
    } catch (error) {
        return next(error);
    }
});

router.patch("/history/read", async (req, res, next) => {
    try {
        await pool.query(`
            UPDATE notification_history SET read_at = CURRENT_TIMESTAMP
            WHERE id_usuario = $1 AND read_at IS NULL
        `, [req.access.user.id]);
        return res.sendStatus(204);
    } catch (error) {
        return next(error);
    }
});

export default router;
