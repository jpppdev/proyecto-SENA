// Importamos Router desde Express.
// Router permite modularizar las rutas por Feature
// y mantener el archivo principal de la app limpio.

import { Router } from "express";
import { requirePermission } from "../../middlewares/permission.middleware.js";

// Importamos el controller de ordenes
// El router nunca implementa logica,
// solo delega la ejecucion al controller.
import { orderController } from "./order.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";

// Creamos una instancia del router de Express
const router = Router();

// Definimos la ruta para crear una orden
// POST /api/orders
// Cuando se recibe una peticion POST en la raiz del recurso,
// Express ejecuta el metodo create del controller.
router.post(
    "/", 
    requirePermission("orders", "create"),
    orderController.create
);
router.get(
    "/",
    requirePermission("orders", "view"),
    orderController.getAll
);
router.get(
    "/available-tables",
    authenticateToken,
    requirePermission("orders", "view"),
    orderController.getAvailableTables
);
router.get(
    "/:id",
    requirePermission("orders", "view"),
    orderController.getById
);
router.put(
    "/:id",
    requirePermission("orders", "edit"),
    orderController.update
);
router.patch(
    "/:id/status",
    requirePermission("orders", "edit"),
    orderController.updateStatus
);
router.patch(
    "/:id/disable",
    requirePermission("orders", "delete"),
    orderController.disable
);
router.delete(
    "/:id",
    requirePermission("orders", "delete"),
    orderController.disable
);

// Exportamos el router para ser registrado en la aplicacion principal
// (ej: app.use("/api/orders", router))

export default router;
