import { Router } from "express";
import { pool } from "../../config/db.js";
import { requirePermission } from "../../middlewares/permission.middleware.js";

const router = Router();
const validId = (id) => Number.isInteger(id) && id > 0 && id <= 2147483647;

router.get("/:id/recipe", requirePermission("menu", "edit"), async (req, res, next) => {
    const id = Number(req.params.id);
    if (!validId(id)) return res.status(400).json({ message: "Platillo inválido." });
    try {
        const { rows } = await pool.query(`
            SELECT i.id_item AS id, i.item_name AS name, i.unit_of_measure AS unit,
                i.is_active AS active, SUM(r.quantity_required)::text AS quantity
            FROM inventory i LEFT JOIN menu_recipes r ON r.id_inventory_item = i.id_item AND r.id_menu_item = $1
            WHERE i.is_active OR r.id_recipe IS NOT NULL
            GROUP BY i.id_item ORDER BY i.item_name, i.id_item
        `, [id]);
        return res.json(rows);
    } catch (error) {
        return next(error);
    }
});

router.put("/:id/recipe", requirePermission("menu", "edit"), async (req, res, next) => {
    const id = Number(req.params.id);
    const { ingredients } = req.body ?? {};
    if (!validId(id) || !Array.isArray(ingredients) || ingredients.length > 100
        || ingredients.some((item) => !validId(item?.id) || !/^\d{1,8}(\.\d{1,2})?$/.test(String(item?.quantity)) || Number(item.quantity) <= 0)
        || new Set(ingredients.map(({ id }) => id)).size !== ingredients.length) {
        return res.status(422).json({ message: "Selecciona insumos únicos y cantidades positivas de hasta dos decimales." });
    }
    let client;
    try {
        client = await pool.connect();
        await client.query("BEGIN");
        const dish = await client.query("SELECT 1 FROM menu_items WHERE id_menu_item = $1 FOR UPDATE", [id]);
        if (!dish.rowCount) {
            await client.query("ROLLBACK");
            return res.status(404).json({ message: "Platillo no encontrado." });
        }
        const { rowCount } = await client.query(
            "SELECT 1 FROM inventory WHERE id_item = ANY($1::int[]) AND is_active IS TRUE FOR SHARE",
            [ingredients.map((ingredient) => ingredient.id)]
        );
        if (rowCount !== ingredients.length) {
            await client.query("ROLLBACK");
            return res.status(422).json({ message: "Todos los insumos deben existir y estar activos." });
        }
        await client.query("DELETE FROM menu_recipes WHERE id_menu_item = $1", [id]);
        await client.query(`
            INSERT INTO menu_recipes (id_menu_item, id_inventory_item, quantity_required)
            SELECT $1, id, quantity FROM jsonb_to_recordset($2::jsonb) AS ingredient(id int, quantity numeric)
        `, [id, JSON.stringify(ingredients)]);
        await client.query("COMMIT");
        return res.json({ message: "Receta guardada." });
    } catch (error) {
        if (client) await client.query("ROLLBACK");
        return next(error);
    } finally {
        client?.release();
    }
});

export default router;
