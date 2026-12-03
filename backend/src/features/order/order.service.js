// Importamos el repositorio de ordenes
// El service depende del repository para acceder a la persistencia,
// pero el repository NO debe conocer el service.
import { orderRepository } from "./order.repository.js";

// Exportamos el servicio de ordenes
// El service representa la capa de logica de negocio de la aplicacion.
export const orderService = {
    async getAvailableTables(includeUnavailable) {
        return orderRepository.getAvailableTables(includeUnavailable);
    },

    // Metodo encargado de crear una orden.
    // Recibe datos provenientes del controller,
    // idealmente ya validados a nivel estructural (schema)
    async create(data) {

        // Actualmente, el metodo delega directamente al repository
        return await orderRepository.create(data);
    },

    async getAll(includeDetails) {
        return orderRepository.getAll(includeDetails);
    },

    async getById(id) {
        return await orderRepository.getById(id);
    },

    async update(id, data) {
        return await orderRepository.update(id, data);
    },

    async updateStatus(id, status, actorId) {
        return await orderRepository.updateStatus(id, status, actorId);
    },

    async disable(id) {
        return await orderRepository.disable(id);
    },
};
