import { useState, useEffect } from "react";
import { Input, Button, Select, FileInput } from "@/shared";
import { getDocumentTypes } from "@/services/selectService";
import { useNavigate, Link } from "react-router-dom";
import { userSchema } from "../schemas/userSchema";
import { createUser } from "../services/userServices";
import { ArrowLeft, ShieldCheck, User } from "lucide-react";
import { showSuccessAlert, showErrorAlert, showCancelAlert } from "@/shared/services/alertService";

export default function UserRegisterForm() {
  // Estado
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Navegación
  const navigate = useNavigate();

  // Estado del error
  const [errors, setErrors] = useState({});

  // Estado del formulario
  const [formData, setFormData] = useState({
    userName: "",
    userLastName: "",
    userEmail: "",
    businessEmail: "",
    userPhone: "",
    userDocumentTypes: "",
    userDocumentNumber: "",
    startDate: "",
    endDate: "",
    address: "",
    role: "",
    userPassword: "",
    userImage: [],

    // Flags booleanos
    isStaff: false,
    isActive: true,
    isSuperUser: false,
    privacyAccepted: false,
  });

  // Estado para los tipos de documento
  const [documentTypes, setDocumentTypes] = useState([]);

  useEffect(() => {
    getDocumentTypes().then(setDocumentTypes);
  }, []);

  // ========================================
  //          Handle Genérico
  // ========================================
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ===================== HANDLE SUBMIT =============================
  const handleSubmit = async (e) => {
    e?.preventDefault();

    const result = userSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      if (fieldErrors.userImage && !formData.userImage?.length) {
        fieldErrors.userImage = "Selecciona una foto.";
      }

      setErrors(fieldErrors);
      await showErrorAlert({
        title: "Error de validación",
        text: "Por favor revisa los campos marcados en rojo.",
        timer: 3000,
      });

      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await createUser(result.data);
      window.dispatchEvent(new Event("users:updated"));
      console.log("Usuario creado:", response);

      await showSuccessAlert({
        title: "Usuario creado",
        text: "El usuario fue creado correctamente",
        timer: 3000,
      });

      navigate("/dashboard/userList");
    } catch (error) {
      console.error("Error:", error.message);

      await showErrorAlert({
        title: "Error al crear usuario",
        text: error.message || "Ocurrió un problema al crear el usuario.",
        timer: 3000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async () => {
    const result = await showCancelAlert({
      title: "Cancelado",
      text: "El usuario no fue creado",
      timer: 3000,
    });

    if (result.isConfirmed || result.isDismissed) {
      navigate(-1);
    }
  };

  return (
    <div className="relative w-full max-w-[1024px] min-h-[600px] mx-auto mt-12 bg-background-div/60 backdrop-blur-md rounded-[2.5rem] shadow-md overflow-hidden border border-border/50 p-8 md:p-10 text-text-primary">
      
      {/* --- CONTENEDOR INTERNO --- */}
      <div className="w-full relative">
        
        {/* HEADER */}
        <div className="flex items-center gap-6 mb-10">
          
          {/* CONTENEDOR PRINCIPAL DEL AVATAR CON MANEJO DE ERROR */}
          <div className="relative flex flex-col items-center">
            <div
              className={`h-24 w-24 rounded-[1.75rem] rotate-3 flex items-center justify-center text-text-success shadow-lg overflow-hidden [&_.border-dashed]:!border-transparent [&_.text-info-link]:!hidden transition-all duration-300
              ${errors.userImage ? "border-2 border-danger-emphasis bg-error-emblem" : "bg-brand"}`}
            >
              {(!formData.userImage || formData.userImage.length === 0) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 -rotate-3">
                  <User className="w-8 h-8 opacity-80" />
                  <span className="text-[10px] font-bold mt-1 opacity-80">Subir Foto</span>
                </div>
              )}
              
              <div
                className={`absolute inset-0 z-0 flex items-center justify-center -rotate-3 scale-[1.35]
                  ${formData.userImage.length > 0 ? "[&>div>div:last-of-type]:hidden" : ""}`}
              >
                <FileInput
                  value={formData.userImage}
                  onChange={(files) => setFormData((prev) => ({ ...prev, userImage: files }))}
                  multiple={false}
                  accept="image/jpeg, image/jpg, image/png, image/webp"
                  error={errors.userImage}
                />
              </div>
            </div>

            {/* TEXTO DEL ERROR FUERA DE LA ROTACIÓN */}
            {errors.userImage && (
              <span className="absolute -bottom-6 text-caption text-danger-emphasis text-center w-max whitespace-nowrap z-10">
                {errors.userImage}
              </span>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-extrabold text-text-primary mb-1">
              Nuevo Usuario
            </h1>
            <p className="text-sm font-medium text-text-muted">
              Registra los datos para el empleado o admin
            </p>
          </div>
          
          <div className="flex-1" />
          
          <Button 
            type="button" 
            onClick={handleCancel}
            variant="tertiary"
          >
            <ArrowLeft className="h-4 w-4" />
            Regresar
          </Button>
        </div>

        {/* DIVISOR ONDULADO */}
        <svg viewBox="0 0 400 12" preserveAspectRatio="none" className="w-full h-3 text-border-clear mb-10">
          <path d="M0 6 Q 10 0, 20 6 T 40 6 T 60 6 T 80 6 T 100 6 T 120 6 T 140 6 T 160 6 T 180 6 T 200 6 T 220 6 T 240 6 T 260 6 T 280 6 T 300 6 T 320 6 T 340 6 T 360 6 T 380 6 T 400 6" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>

        {/* CONTENEDOR SIN ETIQUETA FORM */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-12 gap-y-8">
            
            {/* Columna 1: PERSONALES */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-extrabold mb-6 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted border border-border-clear text-text-primary text-base shadow-sm">1</span>
                PERSONALES
              </h3>
              <Input variant="primary" size="md" label="Nombres" htmlFor="userName" name="userName" value={formData.userName} onChange={handleChange} error={errors.userName} placeholder="Ej: Juan" />
              <Input variant="primary" size="md" label="Apellidos" htmlFor="userLastName" name="userLastName" value={formData.userLastName} onChange={handleChange} error={errors.userLastName} placeholder="Ej: Pérez" />
              <Select variant="create" label="Tipo de Documento" htmlFor="userDocumentTypes" name="userDocumentTypes" value={formData.userDocumentTypes} onChange={handleChange} error={errors.userDocumentTypes} options={documentTypes} />
              <Input variant="primary" size="md" label="Número de Documento" htmlFor="userDocumentNumber" name="userDocumentNumber" value={formData.userDocumentNumber} onChange={handleChange} error={errors.userDocumentNumber} placeholder="Ingresa el documento" />
              <Input variant="primary" size="md" label="Correo Electrónico" htmlFor="userEmail" name="userEmail" type="email" value={formData.userEmail} onChange={handleChange} error={errors.userEmail} placeholder="correo@ejemplo.com" />
            </div>

            {/* Columna 2: EMPRESARIALES */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-extrabold mb-6 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted border border-border-clear text-text-primary text-base shadow-sm">2</span>
                EMPRESARIALES
              </h3>
              <Input variant="primary" size="md" label="Correo Empresarial" htmlFor="businessEmail" name="businessEmail" type="email" value={formData.businessEmail} onChange={handleChange} error={errors.businessEmail} placeholder="correo@empresa.com" />
              <Input variant="primary" size="md" label="Número Telefónico" htmlFor="userPhone" name="userPhone" value={formData.userPhone} onChange={handleChange} error={errors.userPhone} placeholder="Ej: 3001234567" />
              <Input variant="primary" size="md" label="Fecha Inicio Laboral" htmlFor="startDate" name="startDate" type="date" value={formData.startDate} onChange={handleChange} error={errors.startDate} />
              <Input variant="primary" size="md" label="Fecha Fin Laboral" htmlFor="endDate" name="endDate" type="date" value={formData.endDate} onChange={handleChange} error={errors.endDate} />
              <Input variant="primary" size="md" label="Dirección" htmlFor="address" name="address" value={formData.address} onChange={handleChange} error={errors.address} placeholder="Dirección de residencia" />
            </div>

            {/* Columna 3: SENSIBLES */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-extrabold mb-6 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted border border-border-clear text-text-primary text-base shadow-sm">3</span>
                SENSIBLES
              </h3>
              <Select variant="create" label="Estado" htmlFor="isActive" name="isActive" value={formData.isActive} onChange={handleChange} error={errors.isActive} options={[{ label: "Activo", value: "true" }, { label: "Inactivo", value: "false" }]} />
              <Select variant="create" label="Tipo de Usuario" htmlFor="role" name="role" value={formData.role} onChange={handleChange} error={errors.role} options={[
                { label: "Administrador", value: "administrador" },
                { label: "Mesero", value: "mesero" },
                { label: "Cocinero", value: "cocinero" },
                { label: "Cajero", value: "cajero" },
              ]} />
              <Input variant="primary" size="md" label="Contraseña" htmlFor="userPassword" name="userPassword" type="password" value={formData.userPassword} onChange={handleChange} error={errors.userPassword} placeholder="Mínimo 8 caracteres" />
            </div>

          </div>

          {/* AUTORIZACIÓN DE TRATAMIENTO DE DATOS */}
          <div className="mt-6 rounded-2xl border border-border-clear bg-surface-muted/40 p-4">
            <label
              htmlFor="privacyAccepted"
              className="flex cursor-pointer items-start gap-3 text-small text-text-primary"
            >
              <input
                id="privacyAccepted"
                name="privacyAccepted"
                type="checkbox"
                checked={formData.privacyAccepted}
                onChange={handleChange}
                className="mt-1 size-4 shrink-0 accent-brand"
              />
              <span className="leading-relaxed">
                <ShieldCheck
                  size={16}
                  aria-hidden="true"
                  className="mr-1.5 inline-block text-text-brand"
                />
                Autorizo de manera previa, expresa e informada el tratamiento de mis datos personales conforme a la{" "}
                <Link
                  to="/tratamiento-datos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-text-brand underline hover:opacity-80"
                >
                  Política de Privacidad y Tratamiento de Datos (Ley 1581 de 2012)
                </Link>
                .
              </span>
            </label>
            {errors.privacyAccepted && (
              <p className="mt-2 text-xs font-medium text-danger" role="alert">
                {errors.privacyAccepted}
              </p>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-4 bg-background-div/60 backdrop-blur-md p-4 rounded-3xl shadow-sm border border-border/50 mt-6">
            <Button 
              type="button" 
              onClick={() => navigate(-1)} 
              variant="tertiary"
                >Cancelar
            </Button>

            <Button 
              type="button"
              onClick={handleSubmit}
              variant="primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "GUARDANDO..." : "GUARDAR USUARIO"}
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
}
