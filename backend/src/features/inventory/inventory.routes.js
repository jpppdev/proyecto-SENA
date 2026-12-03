// Importamos Router desde Express.
// Router permite modularizar las rutas por Feature
// y mantener el archivo principal de la app limpio.

import { Router } from "express";
import { requirePermission } from "../../middlewares/permission.middleware.js";

// Importamos el controller de inventario
// El router nunca implementa logica,
// solo delega la ejecucion al controller.
import { inventoryController } from "./inventory.controller.js";

// Creamos una instancia del router de Express
const router = Router();

// Definimos la ruta para crear un item de inventario
// POST /api/inventory
// Cuando se recibe una peticion POST en la raiz del recurso,
// Express ejecuta el metodo create del controller.
router.post(
    "/", 
    requirePermission("inventory", "create"),
    inventoryController.create
);
router.get(
    "/",
    requirePermission("inventory", "view"),
    inventoryController.getAll
);
router.get(
    "/:id",
    requirePermission("inventory", "view"),
    inventoryController.getById
);
router.put(
    "/:id",
    requirePermission("inventory", "edit"),
    inventoryController.update
);
router.patch(
    "/:id/status",
    requirePermission("inventory", "edit"),
    inventoryController.updateStatus
);
router.patch(
    "/:id/disable",
    requirePermission("inventory", "delete"),
    inventoryController.disable
);
router.delete(
    "/:id",
    requirePermission("inventory", "delete"),
    inventoryController.disable
);

// Exportamos el router para ser registrado en la aplicacion principal
// (ej: app.use("/api/inventory", router))

export default router;
