// backend/src/features/sales/sale.routes.js
import { Router } from "express";
import { saleController } from "./sale.controller.js";

const router = Router();

router.post("/checkout-table", saleController.checkoutTable);
router.get("/daily", saleController.getDailySales);
router.get("/:id/invoice", saleController.getInvoiceById);

export default router;
