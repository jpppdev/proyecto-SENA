// backend/src/features/tables/table.routes.js
import { Router } from "express";
import { tableController } from "./table.controller.js";

import { requireAdmin, requirePermission } from "../../middlewares/permission.middleware.js";

const router = Router();

router.get("/", tableController.getAll);
router.get("/:id", tableController.getById);
router.post("/", requireAdmin, tableController.create);
router.put("/:id", requireAdmin, tableController.update);
router.patch("/:id/status", requireAdmin, tableController.updateStatus);
router.patch("/:id/release", requirePermission("orders", "edit"), tableController.release);
router.patch("/:id/disable", requireAdmin, tableController.disable);
router.delete("/:id", requireAdmin, tableController.disable);

export default router;
