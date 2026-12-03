import { useState } from "react";
import {
  Clock,
  Headset,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  User,
  X,
} from "lucide-react";
import { Button, Input } from "@/shared";
import { showSuccessAlert } from "@/shared/services/alertService";

const SUPPORT_OWNER = {
  name: "Hernán Darío Caicedo",
  role: "Soporte Técnico · Sistema POS Aurum",
  email: "caicedohernandario@gmail.com",
};

const CONTACT_CHANNELS = [
  {
    icon: Mail,
    title: "Correo electrónico",
    value: "caicedohernandario@gmail.com",
    detail: "Respuesta habitual en menos de 24 horas hábiles.",
  },
  {
    icon: Phone,
    title: "Teléfono y WhatsApp",
    value: "+57 300 000 0000",
    detail: "Atención directa para soporte operativo y comercial.",
  },
  {
    icon: Clock,
    title: "Horario de atención",
    value: "Lunes a sábado, 8:00 a. m. – 6:00 p. m.",
    detail: "Soporte prioritario en horarios de servicio.",
  },
  {
    icon: MapPin,
    title: "Ubicación",
    value: "Dosquebradas, Risaralda, Colombia",
    detail: "Atención presencial con cita previa.",
  },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function SupportModal({ isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = "Ingresa tu nombre completo.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Ingresa un correo electrónico.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Ingresa un correo electrónico válido.";
    }
    if (!form.subject.trim()) {
      nextErrors.subject = "Indica el motivo de tu consulta.";
    }
    if (form.message.trim().length < 10) {
      nextErrors.message = "El mensaje debe tener al menos 10 caracteres.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const subject = encodeURIComponent(`[Soporte Aurum] ${form.subject.trim()}`);
      const body = encodeURIComponent(
        `Nombre: ${form.name.trim()}\nCorreo: ${form.email.trim()}\n\nMensaje:\n${form.message.trim()}`
      );
      window.open(`mailto:${SUPPORT_OWNER.email}?subject=${subject}&body=${body}`, "_blank");

      setForm(INITIAL_FORM);
      await showSuccessAlert({
        title: "Solicitud preparada",
        text: "Se abrió tu cliente de correo para enviar la consulta a soporte técnico.",
        timer: 2400,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-backdrop/60 p-2 backdrop-blur-xs sm:items-center sm:p-4 md:p-6"
    >
      <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border-clear bg-background-div shadow-2xl sm:max-h-[92dvh]">
        {/* Encabezado */}
        <div className="flex items-center justify-between gap-3 border-b border-border-clear px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-text-brand sm:size-10">
              <Headset size={20} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="support-modal-title"
                className="truncate text-medium font-heading text-text-primary sm:text-large"
              >
                Soporte Técnico y Contacto
              </h2>
              <p className="truncate text-xs text-text-secondary sm:text-small">
                {SUPPORT_OWNER.role}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="tertiary"
            onClick={onClose}
            aria-label="Cerrar soporte técnico"
            className="min-h-10 shrink-0 px-2.5"
          >
            <X size={18} />
          </Button>
        </div>

        {/* Contenido scrollable */}
        <div className="grid grid-cols-1 gap-4 overflow-y-auto p-4 sm:gap-6 sm:p-6 lg:grid-cols-[1fr_1.25fr]">
          {/* Columna izquierda: Responsable + Canales de atención */}
          <div className="space-y-3">
            <div className="rounded-xl border border-border-clear bg-surface-muted/50 p-3.5 sm:p-4">
              <p className="text-xs font-heading uppercase text-text-secondary">
                Contacto directo
              </p>
              <div className="mt-2 flex items-center gap-2.5 text-text-primary">
                <User size={16} aria-hidden="true" className="shrink-0 text-text-brand" />
                <span className="text-small font-medium-custom sm:text-body">
                  {SUPPORT_OWNER.name}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2.5">
                <Mail size={16} aria-hidden="true" className="shrink-0 text-text-brand" />
                <a
                  href={`mailto:${SUPPORT_OWNER.email}?subject=Soporte%20T%C3%A9cnico%20-%20Restaurante%20Aurum`}
                  className="break-all text-small font-medium-custom text-text-brand hover:underline"
                >
                  {SUPPORT_OWNER.email}
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {CONTACT_CHANNELS.map(({ icon: Icon, title, value, detail }) => (
                <article
                  key={title}
                  className="flex items-start gap-3 rounded-xl border border-border-clear p-3 sm:p-3.5"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-text-brand">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-medium-custom text-text-secondary">
                      {title}
                    </h3>
                    <p className="break-words text-small font-heading text-text-primary">
                      {value}
                    </p>
                    <p className="text-xs text-text-secondary">{detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Columna derecha: Formulario de mensaje */}
          <div className="rounded-xl border border-border-clear p-3.5 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <MessageSquare className="size-5 shrink-0 text-text-brand" aria-hidden="true" />
              <h3 className="text-medium font-heading text-text-primary">
                Envíanos un mensaje
              </h3>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="[&>div]:!w-full">
                  <Input
                    label="Nombre completo"
                    type="text"
                    placeholder="Ej: Laura Gómez"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs text-danger">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="[&>div]:!w-full">
                  <Input
                    label="Correo electrónico"
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-danger">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="[&>div]:!w-full">
                <Input
                  label="Asunto"
                  type="text"
                  placeholder="Ej: Soporte con ingreso o mesas"
                  value={form.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                />
                {errors.subject && (
                  <p role="alert" className="mt-1 text-xs text-danger">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="support-contact-message"
                  className="mb-1.5 block text-small font-medium-custom text-text-primary"
                >
                  Mensaje
                </label>
                <textarea
                  id="support-contact-message"
                  rows={4}
                  placeholder="Cuéntanos en qué podemos ayudarte..."
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="w-full rounded-xl border border-border-clear2 bg-background px-3.5 py-2.5 text-small text-text-primary placeholder:text-text-secondary focus:border-brand focus:outline-none"
                />
                {errors.message && (
                  <p role="alert" className="mt-1 text-xs text-danger">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end [&>button]:w-full sm:[&>button]:w-auto">
                <Button type="button" variant="tertiary" onClick={onClose}>
                  Cerrar
                </Button>
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  <span className="inline-flex items-center gap-2">
                    <Send size={16} aria-hidden="true" />
                    {isSubmitting ? "Enviando..." : "Enviar mensaje"}
                  </span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
