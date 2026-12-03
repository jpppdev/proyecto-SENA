import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { Input, Button, Select, FileInput } from "@/shared";
import { fileSchema } from "@/shared/schemas/fileSchema";
import { getDocumentTypes } from "@/services/selectService";
import { getUserById, updateUser } from "../services/userServices";
import { showSuccessAlert, showErrorAlert } from "@/shared/services/alertService";
import { ArrowLeft, Check, User, UserCog } from "lucide-react";

const optionalEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().email("Debe ingresar un email válido").optional()
);

const optionalText = (minLen, msg) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    minLen ? z.string().min(minLen, msg).optional() : z.string().optional()
  );

const userEditSchema = z.object({
  userName: optionalText(2, "El nombre debe tener al menos 2 caracteres"),
  userLastName: z.string().optional(),
  userEmail: optionalEmail,
  businessEmail: optionalEmail,
  userPhone: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z.string().regex(/^\d{7,15}$/, "El teléfono debe tener entre 7 y 15 dígitos").optional()
  ),
  userDocumentTypes: z.string().optional(),
  userDocumentNumber: optionalText(4, "El documento debe tener al menos 4 caracteres"),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  address: z.string().optional(),
  role: z.string().optional(),
  userPassword: z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
    z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .regex(/[A-Z]/, "Debe tener al menos una letra mayúscula")
      .regex(/[a-z]/, "Debe tener al menos una letra minúscula")
      .regex(/[0-9]/, "Debe tener al menos un número")
      .regex(/[^A-Za-z0-9]/, "Debe tener al menos un carácter especial")
      .optional()
  ),
  userImage: fileSchema.shape.files.optional(),
  isActive: z.preprocess(
    (value) => (value === "true" ? true : value === "false" ? false : value),
    z.boolean().optional()
  ),
});

export default function UserEditForm() {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [documentTypes, setDocumentTypes] = useState([]);
  const [existingAvatar, setExistingAvatar] = useState("");

  const [formData, setFormData] = useState({
    userName: "",
    userLastName: "",
    userEmail: "",
    businessEmail: "",
    userPhone: "",
    startDate: "",
    endDate: "",
    address: "",
    userDocumentTypes: "",
    userDocumentNumber: "",
    userPassword: "",
    userImage: [],
    isActive: "true",
    role: "empleado",
  });

  useEffect(() => {
    getDocumentTypes().then(setDocumentTypes);

    getUserById(id)
      .then((userToEdit) => {
        if (userToEdit) {
          setExistingAvatar(userToEdit.userImage || "");
          setFormData((prev) => ({
            ...prev,
            userName: userToEdit.userName || "",
            userLastName: userToEdit.userLastName || "",
            userEmail: userToEdit.userEmail || "",
            businessEmail: userToEdit.businessEmail || "",
            userPhone: userToEdit.userPhone || "",
            startDate: userToEdit.startDate || "",
            endDate: userToEdit.endDate || "",
            address: userToEdit.address || "",
            userDocumentTypes: userToEdit.userDocumentTypes || "CC",
            userDocumentNumber: userToEdit.userDocumentNumber || "",
            isActive: userToEdit.isActive ? "true" : "false",
            role: userToEdit.role || (userToEdit.isSuperUser ? "administrador" : "empleado"),
          }));
        }
      })
      .catch((err) => console.error("Error cargando usuario:", err));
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
      userName: formData.userName?.trim() || "",
      userLastName: formData.userLastName?.trim() || "",
      userEmail: formData.userEmail?.trim() || "",
      userPhone: formData.userPhone?.trim() || "",
      userDocumentNumber: formData.userDocumentNumber?.trim() || "",
      businessEmail: formData.businessEmail?.trim() || "",
      userPassword: formData.userPassword?.trim() ? formData.userPassword : undefined,
      userImage: formData.userImage?.length > 0 ? formData.userImage : undefined,
      startDate: formData.startDate?.trim() || "",
      endDate: formData.endDate?.trim() || "",
    };

    const result = userEditSchema.safeParse(dataToValidate);

    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      await showErrorAlert({
        title: "Error de validación",
        text: "Por favor revisa los campos marcados en rojo.",
        timer: 2500,
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await updateUser(id, result.data);
      window.dispatchEvent(new Event("users:updated"));
      setIsSuccess(true);
      await showSuccessAlert({
        title: "Usuario actualizado",
        text: "Los datos del usuario fueron actualizados correctamente.",
        timer: 2000,
      });
      navigate("/dashboard/userList");
    } catch (error) {
      console.error("Error:", error.message);
      await showErrorAlert({
        title: "Error al actualizar usuario",
        text: error.message || "Ocurrió un error al actualizar el usuario.",
        timer: 3000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative w-full max-w-[1024px] min-h-[600px] mx-auto mt-12 bg-background-div/60 backdrop-blur-md rounded-[2.5rem] shadow-md overflow-hidden border border-border/50 p-8 md:p-10 text-text-primary">
      
      {/* CAPA DE ÉXITO */}
      {isSuccess && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background-inverse/40 backdrop-blur-md transition-all duration-300">
          <div className="w-32 h-32 bg-surface-muted rounded-[2rem] rotate-3 flex items-center justify-center mb-6 shadow-xl relative">
            <UserCog className="w-14 h-14 text-brand-accent -rotate-3" />
            <div className="absolute -bottom-2 -right-2 bg-success-emblem rounded-full p-2 border-4 border-surface-muted -rotate-3">
              <Check className="w-6 h-6 text-text-inverse" strokeWidth={3} />
            </div>
          </div>
          <h2 className="text-text-primary text-2xl font-bold tracking-wide drop-shadow-md">
            ¡Usuario Actualizado!
          </h2>
        </div>
      )}

      <div className="w-full relative">
        {/* HEADER */}
        <div className="flex items-center gap-6 mb-10">
          <div className="relative">
            <div className={`h-24 w-24 rounded-[1.75rem] rotate-3 bg-brand flex items-center justify-center text-text-success shadow-lg overflow-hidden [&_.border-dashed]:!border-transparent [&_.text-info-link]:!hidden ${formData.userImage?.length > 0 ? "[&>div>div:last-child]:!hidden" : ""}`}>
              {(!formData.userImage || formData.userImage.length === 0) && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 -rotate-3">
                  {existingAvatar ? (
                    <>
                      <img src={existingAvatar} alt="Foto actual" className="h-full w-full object-cover opacity-80" />
                      <span className="absolute bottom-1 rounded bg-backdrop/60 px-1.5 py-0.5 text-[9px] font-bold text-on-photo">Cambiar</span>
                    </>
                  ) : (
                    <>
                      <User className="w-8 h-8 opacity-80" />
                      <span className="text-[10px] font-bold mt-1 opacity-80">Cambiar Foto</span>
                    </>
                  )}
                </div>
              )}
              <div className="absolute inset-0 z-0 flex items-center justify-center -rotate-3 scale-[1.35]">
                <FileInput
                  value={formData.userImage}
                  onChange={(files) => setFormData((prev) => ({ ...prev, userImage: files }))}
                  multiple={false}
                  accept="image/jpeg, image/jpg, image/png, image/webp"
                />
              </div>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-text-primary mb-1">
              Editar Usuario
            </h1>
            <p className="text-sm font-medium text-text-muted">
              Actualiza los datos del empleado o admin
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

        <svg viewBox="0 0 400 12" preserveAspectRatio="none" className="w-full h-3 text-border-clear mb-10">
          <path d="M0 6 Q 10 0, 20 6 T 40 6 T 60 6 T 80 6 T 100 6 T 120 6 T 140 6 T 160 6 T 180 6 T 200 6 T 220 6 T 240 6 T 260 6 T 280 6 T 300 6 T 320 6 T 340 6 T 360 6 T 380 6 T 400 6" fill="none" stroke="currentColor" strokeWidth="3" />
        </svg>

        {/* CONTENEDOR SIN ETIQUETA FORM */}
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-12 gap-y-8">
            {/* PERSONALES */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-extrabold mb-6 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted border border-border-clear text-text-primary text-base shadow-sm">1</span>
                PERSONALES
              </h3>
              <Input variant="primary" size="md" label="Nombres" htmlFor="userName" name="userName" value={formData.userName} onChange={handleChange} error={errors.userName} />
              <Input variant="primary" size="md" label="Apellidos" htmlFor="userLastName" name="userLastName" value={formData.userLastName} onChange={handleChange} error={errors.userLastName} />
              <Select variant="create" label="Tipo de Documento" htmlFor="userDocumentTypes" name="userDocumentTypes" value={formData.userDocumentTypes} onChange={handleChange} error={errors.userDocumentTypes} options={documentTypes} />
              <Input variant="primary" size="md" label="Número de Documento" htmlFor="userDocumentNumber" name="userDocumentNumber" value={formData.userDocumentNumber} onChange={handleChange} error={errors.userDocumentNumber} />
              <Input variant="primary" size="md" label="Correo Electrónico" htmlFor="userEmail" name="userEmail" type="email" value={formData.userEmail} onChange={handleChange} error={errors.userEmail} />
            </div>

            {/* EMPRESARIALES */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-extrabold mb-6 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted border border-border-clear text-text-primary text-base shadow-sm">2</span>
                EMPRESARIALES
              </h3>
              <Input variant="primary" size="md" label="Correo Empresarial" htmlFor="businessEmail" name="businessEmail" type="email" value={formData.businessEmail} onChange={handleChange} error={errors.businessEmail} />
              <Input variant="primary" size="md" label="Número Telefónico" htmlFor="userPhone" name="userPhone" value={formData.userPhone} onChange={handleChange} error={errors.userPhone} />
              <Input variant="primary" size="md" label="Fecha Inicio Laboral" htmlFor="startDate" name="startDate" type="date" value={formData.startDate} onChange={handleChange} error={errors.startDate} />
              <Input variant="primary" size="md" label="Fecha Fin Laboral" htmlFor="endDate" name="endDate" type="date" value={formData.endDate} onChange={handleChange} error={errors.endDate} />
              <Input variant="primary" size="md" label="Dirección" htmlFor="address" name="address" value={formData.address} onChange={handleChange} error={errors.address} />
            </div>

            {/* SENSIBLES */}
            <div className="space-y-4 [&>div]:!w-full">
              <h3 className="flex items-center gap-3 text-text-primary font-extrabold mb-6 text-lg tracking-wider">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-muted border border-border-clear text-text-primary text-base shadow-sm">3</span>
                SENSIBLES
              </h3>
              <Select variant="create" label="Estado" htmlFor="isActive" name="isActive" value={formData.isActive} onChange={handleChange} error={errors.isActive} options={[{ label: "Activo", value: "true" }, { label: "Inactivo", value: "false" }]} />
              <Select variant="create" label="Tipo de Usuario" htmlFor="role" name="role" value={formData.role} onChange={handleChange} error={errors.role} options={[{ label: "Administrador", value: "administrador" }, { label: "Mesero", value: "mesero" }, { label: "Cocinero", value: "cocinero" }, { label: "Empleado", value: "empleado" }, { label: "Cajero", value: "cajero" }, { label: "Usuario Normal", value: "usuario" }]} />
              <Input variant="primary" size="md" label="Contraseña (Opcional)" htmlFor="userPassword" name="userPassword" type="password" value={formData.userPassword} onChange={handleChange} error={errors.userPassword} placeholder="Dejar en blanco para no cambiar" />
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
              {isSubmitting ? "ACTUALIZANDO..." : "ACTUALIZAR USUARIO"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
