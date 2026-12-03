// Importamos el servicio de ordenes.
// El controller NO implementa logica de negocio,
// solo delega la operacion al service correspondiente.
import { orderService } from "./order.service.js";

// Exportamos un objeto controlador.
// Agrupar handlers en un objeto permite escalabilidad
// (create, update, delete, getById, etc.)

export const orderController = {
    async getAvailableTables(req, res) {
        try {
            res.json(await orderService.getAvailableTables(req.query.includeUnavailable === "true"));
        } catch (error) {
            console.error("Error al consultar mesas disponibles:", error);
            res.status(500).json({ message: "No se pudieron consultar las mesas disponibles." });
        }
    },

    // Metodo encargado de manejar la creacion de una orden.
    // Se asume que este metodo sera usado como handler de una ruta Express.
    async create(req, res) {

        try {
            // Llamamos al servicio de ordenes, pasando los datos recibidos
            // Aqui ocurre la logica real del negocio (validaciones, persistencia, etc.)
            const order = await orderService.create({ ...req.body, idUsuario: req.user.id });

            // Respuesta HTTP en caso de exito
            // 201: recurso creado correctamente segun el estandar REST
            res.status(201).json({
                // Mensaje informativo para el cliente
                message: "Orden creada correctamente",

                // Retornamos unicamente el ID de la orden creada
                orderId: order.id,
            });

        } catch (err) {
            if (err.status === 400 || err.status === 409 || err.status === 422) {
                return res.status(err.status).json({ message: err.message });
            }

            // Capturamos cualquier error lanzado por el service o capas inferiores
            // Se registra el error completo para depuracion en backend
            console.error("ERROR BACKEND:", err);

            // Respuesta HTTP de error generico
            // 500: error interno del servidor
            res.status(500).json({
                // Se envia el mensaje del error para diagnostico
                error: err.message,
            });
        }
    },

    async getAll(req, res) {
        try {
            const orders = await orderService.getAll(req.query.includeDetails === "true");
            res.status(200).json(orders);
        } catch (err) {
            console.error("ERROR BACKEND:", err);
            res.status(500).json({ error: err.message });
        }
    },

    async getById(req, res) {
        try {
            const order = await orderService.getById(req.params.id);
            if (!order) {
                return res.status(404).json({ message: "Orden no encontrada" });
            }
            res.status(200).json(order);
        } catch (err) {
            console.error("ERROR BACKEND:", err);
            res.status(500).json({ error: err.message });
        }
    },

    async update(req, res) {
        try {
            const updated = await orderService.update(req.params.id, req.body);
            if (!updated) {
                return res.status(404).json({ message: "Orden no encontrada" });
            }
            if (updated.stockShortage) {
                return res.status(409).json({
                    code: "ORDER_STOCK_SHORTAGE",
                    error: `Productos sin existencia disponible: ${updated.stockShortage.join(", ")}.`,
                });
            }
            res.status(200).json({ message: "Orden actualizada correctamente", orderId: updated.id });
        } catch (err) {
            console.error("ERROR BACKEND:", err);
            res.status(err.status || 500).json({ error: err.message });
        }
    },

    async updateStatus(req, res) {
        try {
            const { status } = req.body || {};
            const updated = await orderService.updateStatus(req.params.id, status, req.user.id);
            if (!updated) {
                return res.status(404).json({ message: "Orden no encontrada" });
            }
            res.status(200).json({ message: "Estado de la orden actualizado correctamente", order: updated });
        } catch (err) {
            console.error("ERROR BACKEND:", err);
            res.status(err.status || 500).json({ error: err.message });
        }
    },

    async disable(req, res) {
        try {
            const updated = await orderService.disable(req.params.id);
            if (!updated) {
                return res.status(404).json({ message: "Orden no encontrada" });
            }
            res.status(200).json({ message: "Orden deshabilitada correctamente", order: updated });
        } catch (err) {
            console.error("ERROR BACKEND:", err);
            res.status(500).json({ error: err.message });
        }
    },
};
