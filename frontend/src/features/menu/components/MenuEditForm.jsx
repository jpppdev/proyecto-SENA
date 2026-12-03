import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { menuSchema } from "../schema/menuSchema";
import { getMenuById, updateMenu } from "../services/menuServices";
import { showSuccessAlert, showErrorAlert } from "@/shared/services/alertService";
import { Input, Button, Select, FileInput } from "@/shared";
import { Coffee, ArrowLeft, Check, PencilLine } from "lucide-react";
import MenuRecipeEditor from "./MenuRecipeEditor";

export default function MenuEditForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [existingImage, setExistingImage] = useState("");

  const [formData, setFormData] = useState({
    menuName: "",
    category: "",
    price: "",
    prepTime: "",
    ingredients: "",
    description: "",
    allergens: "",
    isActive: "true",
    isAvailable: true,
    menuImage: [],
  });

  const menuCategories = [
    { label: "Bebidas Calientes", value: "Bebidas Calientes" },
    { label: "Bebidas Frías", value: "Bebidas Frías" },
    { label: "Panadería y Repostería", value: "Panadería y Repostería" },
    { label: "Desayunos", value: "Desayunos" },
    { label: "Snacks", value: "Snacks" },
    { label: "Calientes", value: "calientes" },
    { label: "Frías", value: "frias" },
    { label: "Panadería", value: "panaderia" },
  ];

  useEffect(() => {
    getMenuById(id)
      .then((dish) => {
        if (dish) {
          setExistingImage(
            dish.menuImage && !dish.menuImage.includes("via.placeholder.com")
              ? dish.menuImage
              : ""
          );
          setFormData({
            menuName: dish.menuName || "",
            category: dish.category || "Bebidas Calientes",
            price: String(Math.round(Number(dish.price) || 0)),
            prepTime: dish.prepTime ? String(dish.prepTime) : "",
            ingredients: dish.ingredients || "",
            description: dish.description || "",
            allergens: dish.allergens || "",
            isActive: dish.isActive ? "true" : "false",
            isAvailable: dish.isAvailable !== false,
            menuImage: [],
          });
        }
      })
      .catch((err) => console.error("Error cargando platillo:", err));
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    const dataToValidate = {
      ...formData,
      isActive: formData.isActive === "true",
      menuImage: formData.menuImage.length > 0 ? formData.menuImage : undefined,
    };

    const result = menuSchema.safeParse(dataToValidate);

    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      await showErrorAlert({
        title: "Error de validación",
        text: "Por favor revisa los campos del formulario.",
        timer: 2500,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await updateMenu(id, { ...result.data, isAvailable: formData.isAvailable });
      window.dispatchEvent(new Event("menu:updated"));
      setIsSuccess(true);
      await showSuccessAlert({
        title: "Plato actualizado",
        text: "El plato del menú fue actualizado correctamente.",
        timer: 2000,
      });
      navigate("/dashboard/menuList");
    } catch (error) {
      console.error("Error:", error.message);
      await showErrorAlert({
        title: "Error al actualizar plato",
        text: error.message || "Ocurrió un error al actualizar el plato.",
        timer: 3000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
    <div className="relative w-full max-w-[1024px] min-h-[600px] mx-auto mt-12 bg-background-div/60 backdrop-blur-md rounded-[2.5rem] shadow-md overflow-hidden border border-border/50 p-8 md:p-10 text-text-primary">
      
      {/* CAPA DE ÉXITO */}
      {isSuccess && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background-inverse/40 backdrop-blur-md transition-all duration-300">
          <div className="w-32 h-32 bg-surface-muted rounded-[2rem] rotate-3 flex items-center justify-center mb-6 shadow-xl relative">
            <PencilLine className="w-14 h-14 text-brand-accent -rotate-3" />
            <div className="absolute -bottom-2 -right-2 bg-success-emblem rounded-full p-2 border-4 border-surface-muted -rotate-3">
              <Check className="w-6 h-6 text-text-inverse" strokeWidth={3} />
            </div>
          </div>
          <h2 className="text-text-primary text-2xl font-bold tracking-wide drop-shadow-md">
            ¡Plato Actualizado!
          </h2>
        </div>
      )}

      <div className="w-full relative">
        {/* HEADER */}
        <div className="flex items-center gap-6 mb-8">
          <div className="relative">
            <div className={`h-24 w-24 rounded-[1.75rem] rotate-3 bg-brand flex items-center justify-center text-text-success shadow-lg overflow-hidden [&_.border-dashed]:!border-transparent [&_.text-info-link]:!hidden ${formData.menuImage?.length > 0 ? "[&>div>div:last-child]:!hidden" : ""}`}>
              {(!formData.menuImage || formData.menuImage.length === 0) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 -rotate-3">
                  {existingImage ? (
                    <>
                      <img src={existingImage} alt="Foto actual" className="h-full w-full object-cover opacity-80" />
                      <span className="absolute bottom-1 rounded bg-backdrop/60 px-1.5 py-0.5 text-[9px] font-bold text-on-photo">Cambiar</span>
                    </>
                  ) : (
                    <>
                      <Coffee className="w-8 h-8 opacity-80" />
                      <span className="text-[10px] font-bold mt-1 opacity-80">Cambiar Foto</span>
                    </>
                  )}
                </div>
              )}
              <div className="absolute inset-0 z-0 flex items-center justify-center -rotate-3 scale-[1.35]">
                <FileInput
                  value={formData.menuImage}
                  onChange={(files) => setFormData((prev) => ({ ...prev, menuImage: files }))}
                  multiple={false}
                  accept="image/jpeg, image/jpg, image/png, image/webp"
                />
              </div>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-1">
              Editar Plato
            </h1>
            <p className="text-sm font-medium text-text-muted">
              Modifica los detalles del producto en el menú
            </p>
          </div>
          <div className="flex-1" />
          <Button 
            type="button" 
            onClick={() => navigate(-1)}
            variant="tertiary"
          >
            <ArrowLeft className="h-4 w-4" />
            Regresar
          </Button>
        </div>

        <svg viewBox="0 0 400 12" preserveAspectRatio="none" className="w-full h-3 text-border-clear mb-8">
          <path d="M0 6 Q 10 0, 20 6 T 40 6 T 60 6 T 80 6 T 100 6 T 120 6 T 140 6 T 160 6 T 180 6 T 200 6 T 220 6 T 240 6 T 260 6 T 280 6 T 300 6 T 320 6 T 340 6 T 360 6 T 380 6 T 400 6" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>

        {/* CONTENEDOR SIN ETIQUETA FORM */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-8 gap-y-6">
            
            {/* INFORMACIÓN PRINCIPAL */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-bold mb-4 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-background-div/60 border border-border/50 text-text-primary text-base shadow-sm">1</span>
                DETALLES
              </h3>
              <Input variant="primary" size="md" label="Nombre del Plato" htmlFor="menuName" name="menuName" value={formData.menuName} onChange={handleChange} error={errors.menuName} />
              <Select variant="create" label="Categoría" htmlFor="category" name="category" value={formData.category} onChange={handleChange} error={errors.category} options={menuCategories} />
              <Input variant="primary" size="md" label="Precio de Venta ($)" htmlFor="price" name="price" value={formData.price} onChange={handleChange} error={errors.price} />
            </div>

            {/* PREPARACIÓN */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-bold mb-4 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-background-div/60 border border-border/50 text-text-primary text-base shadow-sm">2</span>
                PREPARACIÓN
              </h3>
              <Input variant="primary" size="md" label="Ingredientes Principales" htmlFor="ingredients" name="ingredients" value={formData.ingredients} onChange={handleChange} error={errors.ingredients} />
              <Input variant="primary" size="md" label="Tiempo Aprox. (Minutos)" htmlFor="prepTime" name="prepTime" value={formData.prepTime} onChange={handleChange} error={errors.prepTime} />
              <Input variant="primary" size="md" label="Descripción Comercial" htmlFor="description" name="description" value={formData.description} onChange={handleChange} error={errors.description} />
            </div>

            {/* PUBLICACIÓN */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-bold mb-4 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-background-div/60 border border-border/50 text-text-primary text-base shadow-sm">3</span>
                PUBLICACIÓN
              </h3>
              <Select variant="create" label="Estado en el Menú" htmlFor="isActive" name="isActive" value={formData.isActive} onChange={handleChange} error={errors.isActive} options={[{ label: "Activo", value: "true" }, { label: "Oculto", value: "false" }]} />
              <label className="flex items-center gap-2 text-caption">
                <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} className="accent-brand" />
                Disponible para pedidos
              </label>
              <Input variant="primary" size="md" label="Alérgenos (Opcional)" htmlFor="allergens" name="allergens" value={formData.allergens} onChange={handleChange} error={errors.allergens} />
            </div>
          </div>

          <div className="flex justify-end gap-4 bg-background-div/60 backdrop-blur-md p-4 rounded-3xl shadow-sm border border-border/50 mt-6">
            <Button type="button" onClick={() => navigate(-1)} variant="tertiary">
            Cancelar
            </Button>
            
            <Button 
              type="button"
              onClick={handleSubmit}
              variant="primary" 
              disabled={isSubmitting} 
            >
              {isSubmitting ? "ACTUALIZANDO..." : "ACTUALIZAR MENÚ"}
            </Button>
          </div>
        </div>
      </div>
    </div>
    <MenuRecipeEditor key={id} dishId={id} />
    </>
  );
}
