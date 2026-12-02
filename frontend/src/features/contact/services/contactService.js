const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const contactService = {
  async sendMessage(payload) {
    const response = await fetch(`${API_URL}/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.message || "No se pudo enviar el mensaje de contacto.");
    }
    return data;
  },
};