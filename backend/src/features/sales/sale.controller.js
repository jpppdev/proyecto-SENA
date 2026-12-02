// backend/src/features/sales/sale.controller.js
import { saleService } from "./sale.service.js";

export const saleController = {
  async checkoutTable(req, res) {
    try {
      const sale = await saleService.checkoutTable(req.body, req.user);
      return res.status(201).json({
        message: "Pago registrado y factura generada correctamente",
        sale,
        invoice: sale,
      });
    } catch (error) {
      console.error("Error al procesar pago de mesa:", error);
      return res.status(error.status || 500).json({
        message: error.message || "Error al procesar el pago de la mesa",
      });
    }
  },

  async getDailySales(req, res) {
    try {
      const { date } = req.query;
      const result = await saleService.getDailySales(date);
      return res.json(result);
    } catch (error) {
      console.error("Error al obtener ventas del día:", error);
      return res.status(error.status || 500).json({
        message: error.message || "Error al consultar las ventas del día",
      });
    }
  },

  async getInvoiceById(req, res) {
    try {
      const sale = await saleService.getInvoiceById(req.params.id);
      return res.json(sale);
    } catch (error) {
      console.error("Error al consultar factura:", error);
      return res.status(error.status || 500).json({
        message: error.message || "Error al consultar la factura",
      });
    }
  },
};
