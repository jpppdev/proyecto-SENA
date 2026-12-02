import { API_URL } from "@/features/config";

function getAuthHeaders() {
  const token = sessionStorage.getItem("token") || localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
  };
  if (token && token !== "null" && token !== "undefined") {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export const salesService = {
  async payAndReleaseTable(payload) {
    const response = await fetch(`${API_URL}/sales/checkout-table`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "No se pudo procesar el pago de la mesa");
    }
    return data;
  },

  async getDailySales(date) {
    const response = await fetch(
      `${API_URL}/sales/daily?date=${encodeURIComponent(date)}`,
      {
        headers: getAuthHeaders(),
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "No se pudieron cargar las ventas del día");
    }
    return data;
  },
};
