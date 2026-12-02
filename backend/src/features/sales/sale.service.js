// backend/src/features/sales/sale.service.js
import { saleRepository } from "./sale.repository.js";

export const saleService = {
  async checkoutTable(payload, authUser) {
    const tableId = Number(payload?.tableId);
    if (!Number.isSafeInteger(tableId) || tableId <= 0) {
      const err = new Error("ID de mesa inválido.");
      err.status = 400;
      throw err;
    }

    const total = Number(payload?.total);
    if (!Number.isFinite(total) || total <= 0) {
      const err = new Error("El total a cobrar debe ser mayor a 0.");
      err.status = 400;
      throw err;
    }

    const sale = await saleRepository.checkoutTable(
      {
        ...payload,
        tableId,
        total,
      },
      authUser
    );

    return sale;
  },

  async getDailySales(date) {
    const sales = await saleRepository.getDailySales(date);

    const summary = sales.reduce(
      (acc, sale) => {
        const amount = Number(sale.total) || 0;
        acc.total += amount;
        acc.count += 1;
        if (sale.paymentMethod === "efectivo") {
          acc.cash += amount;
        } else {
          acc.digital += amount;
        }
        return acc;
      },
      { total: 0, count: 0, cash: 0, digital: 0 }
    );

    return {
      date: date || new Date().toISOString().split("T")[0],
      summary,
      sales,
    };
  },

  async getInvoiceById(id) {
    const saleId = Number(id);
    if (!Number.isSafeInteger(saleId) || saleId <= 0) {
      const err = new Error("ID de factura inválido.");
      err.status = 400;
      throw err;
    }

    const sale = await saleRepository.getSaleById(saleId);
    if (!sale) {
      const err = new Error("Factura no encontrada.");
      err.status = 404;
      throw err;
    }

    return sale;
  },
};
