import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/shared";
import restaurante from "../../../assets/images/Img-Restaurante.jpeg";
import title from "../../../assets/images/1-logo.png";

const POLICY_SECTIONS = [
  {
    title: "1. Responsable del tratamiento",
    content:
      "Restaurante Aurum, a través de su sistema de gestión operativa y punto de venta, es responsable del tratamiento y resguardo de los datos personales registrados dentro de la plataforma.",
  },
  {
    title: "2. Datos personales que recopilamos",
    content:
      "El sistema almacena únicamente información necesaria para la operación del restaurante: nombres completos, número de identificación, correo electrónico, teléfono de contacto, cargo o rol asignado de empleados y datos comerciales de proveedores.",
  },
  {
    title: "3. Finalidad del tratamiento",
    content:
      "Los datos se utilizan exclusivamente para gestionar el acceso seguro de usuarios, controlar permisos por rol, registrar órdenes, administrar inventario, emitir reportes internos y mantener la trazabilidad de las operaciones.",
  },
  {
    title: "4. Seguridad y almacenamiento de sesión",
    content:
      "Las contraseñas se almacenan de forma cifrada y la autenticación se gestiona mediante tokens temporales de sesión. No compartimos, vendemos ni cedemos información personal a terceros ajenos a la operación del establecimiento.",
  },
  {
    title: "5. Derechos de los titulares",
    content:
      "De conformidad con la Ley 1581 de 2012 sobre protección de datos personales, los usuarios y proveedores pueden solicitar en cualquier momento la consulta, actualización, rectificación o supresión de sus datos ante la administración del restaurante.",
  },
];

function DataProtectionNotice() {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/login");
    }
  };

  return (
    <section className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-6 sm:px-6 sm:py-8">
      {/* Fondo difuminado */}
      <div
        className="absolute inset-0 bg-cover bg-center blur-md scale-110"
        style={{ backgroundImage: `url(${restaurante})` }}
      ></div>

      {/* Tarjeta principal */}
      <article className="relative z-10 flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-background-div px-5 py-6 shadow-2xl sm:px-8 sm:py-10 md:rounded-4xl">
        {/* Barra superior de navegación */}
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-border-clear pb-4">
          <Button
            type="button"
            variant="tertiary"
            onClick={handleBack}
          >
            <span className="inline-flex items-center gap-2">
              <ArrowLeft
                size={18}
                aria-hidden="true"
                className="shrink-0 text-text-coffee [.dark_&]:text-brand-soft"
              />
              Volver
            </span>
          </Button>

          <img
            src={title}
            alt="Restaurante Aurum"
            className="w-28 sm:w-36"
          />
        </div>

        {/* Encabezado */}
        <header className="mb-6 text-center sm:mb-8">
          <div className="mb-3 inline-flex items-center justify-center gap-2 rounded-full border border-border-clear px-3.5 py-1.5 text-small font-medium-custom text-text-brand">
            <ShieldCheck size={16} aria-hidden="true" className="shrink-0" />
            <span>Protección de Datos</span>
          </div>

          <h1 className="text-main font-title font-heading text-text-negative">
            Política de Privacidad
          </h1>

          <p className="mt-2 text-small text-text-secondary">
            Última actualización: diciembre de 2026
          </p>
        </header>

        {/* Secciones legales */}
        <div className="space-y-5 text-left">
          {POLICY_SECTIONS.map((section) => (
            <section
              key={section.title}
              className="rounded-xl border border-border-clear p-4 sm:p-5"
            >
              <h2 className="mb-1.5 text-medium font-heading text-text-primary">
                {section.title}
              </h2>
              <p className="text-body leading-relaxed text-text-secondary">
                {section.content}
              </p>
            </section>
          ))}
        </div>

        {/* Acción inferior */}
        <div className="mt-8 flex justify-center">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleBack}
          >
            Entendido
          </Button>
        </div>
      </article>
    </section>
  );
}

export default DataProtectionNotice;
