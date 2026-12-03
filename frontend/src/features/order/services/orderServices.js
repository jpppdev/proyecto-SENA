import { API_URL } from "@/features/config";

const ORDERS_URL = `${API_URL}/orders`;

export async function createOrder(orderData) {
  const token = sessionStorage.getItem("token");
  const response = await fetch(ORDERS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw Object.assign(new Error(error.message || error.error || "Error al crear la orden"), { status: response.status });
  }

  return response.json();
}

export async function getAvailableTables(signal, { includeUnavailable = false } = {}) {
  const token = sessionStorage.getItem("token");
  const query = includeUnavailable ? "?includeUnavailable=true" : "";
  const response = await fetch(`${ORDERS_URL}/available-tables${query}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });

  if (!response.ok) throw new Error("No se pudieron cargar las mesas disponibles.");
  return response.json();
}

export async function getOrders(signal, { includeDetails = false } = {}) {
  const token = sessionStorage.getItem("token");
  const query = includeDetails ? "?includeDetails=true" : "";
  const response = await fetch(`${ORDERS_URL}${query}`, {
    signal,
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Error al obtener las órdenes");
  }

  return response.json();
}

export async function getOrderById(id, signal) {
  const token = sessionStorage.getItem("token");
  const response = await fetch(`${ORDERS_URL}/${id}`, {
    signal,
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Error al obtener la orden");
  }

  return response.json();
}

export async function updateOrder(id, orderData) {
  const token = sessionStorage.getItem("token");
  const response = await fetch(`${ORDERS_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderData),
  });

  if (!response.ok) {
    const error = await response.json();
    if (error.code === "ORDER_STOCK_SHORTAGE") window.dispatchEvent(new Event("orders:updated"));
    throw Object.assign(new Error(error.message || error.error || "Error al actualizar la orden"), { status: response.status });
  }

  window.dispatchEvent(new Event("orders:updated"));
  return response.json();
}

export async function updateOrderStatus(id, status) {
  const token = sessionStorage.getItem("token");
  const response = await fetch(`${ORDERS_URL}/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || error.error || "Error al cambiar estado de la orden");
  }

  return response.json();
}

export async function disableOrder(id) {
  const token = sessionStorage.getItem("token");
  const response = await fetch(`${ORDERS_URL}/${id}/disable`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || error.error || "Error al deshabilitar la orden");
  }

  return response.json();
}

export const deleteOrder = disableOrder;
