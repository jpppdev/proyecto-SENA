// Importamos Router desde Express.
// Router permite modularizar las rutas por Feature
// y mantener el archivo principal de la app limpio.

import { Router } from "express";
import { requirePermission } from "../../middlewares/permission.middleware.js";
import recipeRoutes from "./menuRecipe.routes.js";

// Importamos el controller de menu
// El router nunca implementa logica,
// solo delega la ejecucion al controller.
import { menuController } from "./menu.controller.js";

// Creamos una instancia del router de Express
const router = Router();
router.use(recipeRoutes);

// Definimos la ruta para crear un plato del menu
// POST /api/menu
// Cuando se recibe una peticion POST en la raiz del recurso,
// Express ejecuta el metodo create del controller.
router.post(
    "/", 
    requirePermission("menu", "create"),
    menuController.create
);
router.get(
    "/",
    requirePermission("menu", "view"),
    menuController.getAll
);
router.get(
    "/:id",
    requirePermission("menu", "view"),
    menuController.getById
);
router.put(
    "/:id",
    requirePermission("menu", "edit"),
    menuController.update
);
router.patch(
    "/:id/status",
    requirePermission("menu", "edit"),
    menuController.updateStatus
);
router.patch(
    "/:id/disable",
    requirePermission("menu", "delete"),
    menuController.disable
);
router.delete(
    "/:id",
    requirePermission("menu", "delete"),
    menuController.disable
);

// Exportamos el router para ser registrado en la aplicacion principal
// (ej: app.use("/api/menu", router))

export default router;
