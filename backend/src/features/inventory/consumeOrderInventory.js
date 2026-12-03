export async function consumeOrderInventory(client, orderIds, actorId) {
    const { rows: orders } = await client.query(`
        SELECT id_order FROM orders
        WHERE id_order = ANY($1::int[]) AND inventory_consumed_at IS NULL
        ORDER BY id_order FOR UPDATE
    `, [orderIds]);
    if (orders.length === 0) return;

    const ids = orders.map(({ id_order }) => id_order);
    const { rows: ingredients } = await client.query(`
        SELECT r.id_inventory_item AS id, SUM(d.quantity * r.quantity_required) AS quantity
        FROM order_details d JOIN menu_recipes r USING (id_menu_item)
        WHERE d.id_order = ANY($1::int[])
        GROUP BY r.id_inventory_item ORDER BY r.id_inventory_item
    `, [ids]);
    for (const { id, quantity } of ingredients) {
        const { rowCount } = await client.query(`
            UPDATE inventory SET current_stock = current_stock - $2::numeric, last_updated = CURRENT_TIMESTAMP
            WHERE id_item = $1 AND is_active IS TRUE AND NOT is_damaged
                AND (expiration_date IS NULL OR expiration_date >= CURRENT_DATE)
                AND current_stock >= $2::numeric
        `, [id, quantity]);
        if (!rowCount) {
            const { rows: [ingredient] } = await client.query("SELECT item_name FROM inventory WHERE id_item = $1", [id]);
            throw Object.assign(new Error(`Existencias insuficientes o insumo no utilizable: ${ingredient?.item_name ?? id}.`), { status: 409 });
        }
        await client.query(`
            INSERT INTO inventory_entries (id_item, id_usuario, quantity_added, notes)
            VALUES ($1, $2, -$3::numeric, $4)
        `, [id, actorId, quantity, `Consumo de órdenes: ${ids.join(", ")}`]);
    }
    await client.query("UPDATE orders SET inventory_consumed_at = CURRENT_TIMESTAMP WHERE id_order = ANY($1::int[])", [ids]);
}
