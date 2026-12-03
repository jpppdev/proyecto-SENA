// Importamos Router desde Express.
// Router permite modularizar las rutas por Feature
// y mantener el archivo principal de la app limpio.

import { Router } from "express";
import { requirePermission } from "../../middlewares/permission.middleware.js";

// Importamos el controller de proveedores
// El router nunca implementa logica,
// solo delega la ejecucion al controller.
import { providerController } from "./provider.controller.js";

// Creamos una instancia del router de Express
const router = Router();

// Definimos la ruta para crear un proveedor
// POST /api/providers
// Cuando se recibe una peticion POST en la raiz del recurso,
// Express ejecuta el metodo create del controller.
router.post(
    "/", 
    requirePermission("providers", "create"),
    providerController.create
);
router.get(
    "/",
    requirePermission("providers", "view"),
    providerController.getAll
);
router.get(
    "/:id",
    requirePermission("providers", "view"),
    providerController.getById
);
router.put(
    "/:id",
    requirePermission("providers", "edit"),
    providerController.update
);
router.patch(
    "/:id/status",
    requirePermission("providers", "edit"),
    providerController.updateStatus
);
router.patch(
    "/:id/disable",
    requirePermission("providers", "delete"),
    providerController.disable
);
router.delete(
    "/:id",
    requirePermission("providers", "delete"),
    providerController.disable
);

// Exportamos el router para ser registrado en la aplicacion principal
// (ej: app.use("/api/providers", router))

export default router;
