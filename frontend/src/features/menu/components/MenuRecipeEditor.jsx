import { useEffect, useState } from "react";
import { Button, Input } from "@/shared";
import { API_URL } from "@/features/config";

export default function MenuRecipeEditor({ dishId }) {
  const [ingredients, setIngredients] = useState(null);
  const [quantities, setQuantities] = useState({});
  const [request, setRequest] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const url = `${API_URL}/menu/${dishId}/recipe`;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
        });
        if (!response.ok) throw new Error("No se pudo cargar la receta.");
        const rows = await response.json();
        if (controller.signal.aborted) return;
        setIngredients(rows);
        setQuantities(Object.fromEntries(rows.map(({ id, quantity }) => [id, quantity ?? ""])));
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message);
      }
    }
    load();
    return () => controller.abort();
  }, [url, request]);

  async function saveRecipe(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionStorage.getItem("token")}` },
        body: JSON.stringify({
          ingredients: Object.entries(quantities).filter(([, quantity]) => quantity !== "")
            .map(([id, quantity]) => ({ id: Number(id), quantity })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || "No se pudo guardar la receta.");
      setMessage(data.message);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={saveRecipe} className="mx-auto mt-6 w-full max-w-[1024px] space-y-4 rounded-3xl border border-border bg-background-div p-6">
      <h2 className="text-xl font-bold">Receta del platillo</h2>
      <p className="text-sm text-text-secondary">Indica cuánto insumo usa una porción. Deja vacío un ingrediente para quitarlo de la receta.</p>
      {error && <p role="alert" className="text-danger-emphasis">{error}</p>}
      {message && <p role="status">{message}</p>}
      {ingredients ? (
        <>
          {ingredients.length === 0 && <p>No hay insumos activos en el inventario.</p>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ingredients.map(({ id, name, unit, active }) => (
              <Input key={id} htmlFor={`recipe-${id}`} label={`${name} (${unit}${active ? "" : ", inactivo"})`}
                type="number" min="0.01" max="99999999.99" step="0.01"
                value={quantities[id] ?? ""} disabled={saving}
                onChange={(event) => setQuantities((previous) => ({ ...previous, [id]: event.target.value }))} />
            ))}
          </div>
          <Button type="submit" disabled={saving}>{saving ? "Guardando…" : "Guardar receta"}</Button>
        </>
      ) : error ? (
        <Button type="button" onClick={() => { setError(""); setRequest((previous) => previous + 1); }}>Reintentar</Button>
      ) : <p role="status">Cargando receta…</p>}
    </form>
  );
}
