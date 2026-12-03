// backend/src/features/sales/sale.routes.js
import { Router } from "express";
import { saleController } from "./sale.controller.js";

import { requirePermission } from "../../middlewares/permission.middleware.js";

const router = Router();

router.post("/checkout-table", requirePermission("orders", "edit"), saleController.checkoutTable);
router.get("/daily", requirePermission("orders", "view"), saleController.getDailySales);
router.get("/:id/invoice", requirePermission("orders", "view"), saleController.getInvoiceById);

export default router;
