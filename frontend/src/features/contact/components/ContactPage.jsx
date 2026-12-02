import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from "lucide-react";
import { Button, Input } from "@/shared";
import { showErrorAlert, showSuccessAlert } from "@/shared/services/alertService";
import { contactService } from "../services/contactService";

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const CONTACT_CHANNELS = [
  {
    icon: Mail,
    title: "Correo electrónico",
    value: "soporte@aurumpos.com",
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

export default function ContactPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      await contactService.sendMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      setForm(INITIAL_FORM);
      await showSuccessAlert({
        title: "Mensaje enviado",
        text: "Gracias por escribirnos. Nuestro equipo se pondrá en contacto contigo pronto.",
        timer: 2200,
      });
    } catch (error) {
      await showErrorAlert({
        title: "Error al enviar",
        text: error.message || "No fue posible enviar tu solicitud en este momento.",
        timer: 2600,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh bg-background px-4 py-8 text-text-primary sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Barra superior */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="tertiary"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
            Volver
          </Button>

          <span className="rounded-xl border border-border-clear2 bg-brand-soft/15 px-3 py-1.5 text-small font-medium-custom text-text-brand">
            Centro de Ayuda · Aurum
          </span>
        </div>

        {/* Encabezado */}
        <header className="rounded-2xl border border-border-clear bg-background-div p-6 sm:p-8">
          <h1 className="text-main font-title font-heading text-text-primary">
            Contáctanos
          </h1>
          <p className="mt-2 max-w-2xl text-medium text-text-secondary">
            ¿Tienes dudas sobre la gestión de mesas, pedidos, facturación o necesitas asistencia técnica con Aurum? Escríbenos y te responderemos a la brevedad.
          </p>
        </header>

        {/* Contenido principal */}
        <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
          {/* Canales directos */}
          <section aria-label="Canales de atención" className="space-y-4">
            {CONTACT_CHANNELS.map(({ icon: Icon, title, value, detail }) => (
              <article
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-border-clear bg-background-div p-4 sm:p-5"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft/20 text-text-brand">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-small font-medium-custom text-text-secondary">
                    {title}
                  </h2>
                  <p className="mt-0.5 text-medium font-heading text-text-primary break-words">
                    {value}
                  </p>
                  <p className="mt-1 text-small text-text-secondary">
                    {detail}
                  </p>
                </div>
              </article>
            ))}
          </section>

          {/* Formulario */}
          <section
            aria-labelledby="contact-form-title"
            className="rounded-2xl border border-border-clear bg-background-div p-6 sm:p-7"
          >
            <div className="mb-5 flex items-center gap-2.5">
              <MessageSquare className="size-5 text-text-brand" aria-hidden="true" />
              <h2
                id="contact-form-title"
                className="text-large font-heading text-text-primary"
              >
                Envíanos un mensaje
              </h2>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Input
                    label="Nombre completo"
                    type="text"
                    placeholder="Ej: Laura Gómez"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-small text-error">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <Input
                    label="Correo electrónico"
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-small text-error">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Input
                  label="Asunto"
                  type="text"
                  placeholder="Ej: Soporte con cierre de mesas o solicitud de información"
                  value={form.subject}
                  onChange={(e) => handleChange("subject", e.target.value)}
                />
                {errors.subject && (
                  <p role="alert" className="mt-1 text-small text-error">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-small font-medium-custom text-text-primary"
                >
                  Mensaje
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  placeholder="Cuéntanos en qué podemos ayudarte..."
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="w-full rounded-xl border border-border-clear2 bg-background px-3.5 py-2.5 text-small text-text-primary placeholder:text-text-secondary focus:border-brand focus:outline-none"
                />
                {errors.message && (
                  <p role="alert" className="mt-1 text-small text-error">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  <span className="inline-flex items-center gap-2">
                    <Send size={16} aria-hidden="true" />
                    {isSubmitting ? "Enviando..." : "Enviar mensaje"}
                  </span>
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}