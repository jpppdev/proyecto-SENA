const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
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