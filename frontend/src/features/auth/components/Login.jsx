import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Headset, Mail, User, X } from "lucide-react";
import { Input, Button } from "@/shared";
import restaurante from "../../../assets/images/Img-Restaurante.jpeg";
import logo from "../../../assets/images/Img-Login.png";
import title from "../../../assets/images/1-logo.png";
import { loginSchema } from "../schemas/LoginSchema";
import { login } from "../schemas/authService";
import { showSuccessAlert, showCancelAlert } from "@/shared/services/alertService";

const SUPPORT_CONTACT = {
  name: "Hernán Darío Caicedo",
  role: "Soporte Técnico · Sistema POS Aurum",
  email: "caicedohernandario@gmail.com",
};

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  
  const [errors, setErrors] = useState({});
  const [showSupportModal, setShowSupportModal] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

 const handleLogin = async (e) => {
    e.preventDefault();

    const result = loginSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});

    try {
      const data = await login(result.data);

      sessionStorage.setItem("token", data.token);

      const isAdmin = Boolean(
        data?.user?.isSuperUser ||
          String(data?.user?.roleName || "").toLowerCase() === "administrador"
      );

      // Metemos un sweetaler dentro del try que avisara que se pudo iniciar sesion correctamente 
      await showSuccessAlert({
        title: "Inicio de sesión exitoso",
        text: "Bienvenido al sistema",
        timer: 1500,
      });

      navigate(isAdmin ? "/dashboard/home" : "/dashboard/Dishes");

    } catch (error) {
      console.error("Error en login:", error.message);

      // lo mismo hacemos en el cath por si llega a fallar y no encuentra el usuario o la contraseña es incorrecta
      await showCancelAlert({
        title: "Error al iniciar sesión",
        text: error.message || "Credenciales incorrectas",
        timer: 2000,
      });
    }
  };

  return (
    <section className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-6 sm:px-6 sm:py-8">
      <div
        className="absolute inset-0 bg-cover bg-center blur-md scale-110"
        style={{ backgroundImage: `url(${restaurante})` }}
      ></div>

      <div className="relative z-10 grid w-full max-w-md overflow-hidden rounded-2xl bg-background-div shadow-2xl md:min-h-[600px] md:max-w-[1000px] md:grid-cols-2 md:rounded-4xl">

        <div className="relative hidden md:block">
          <img
            src={logo}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <form
          onSubmit={handleLogin}
          className="flex min-w-0 flex-col items-center justify-center px-5 py-8 sm:px-8 sm:py-10 lg:px-14"
        >
          <img
            src={title}
            alt="Restaurante Aurum"
            className="mb-4 w-36 sm:mb-6 sm:w-48"
          />

          <h1 className="text-main font-title font-heading text-text-negative text-center mb-6">
            Bienvenido
          </h1>

          <Input
            variant="tertiary"
            htmlFor="email"
            name="email"
            type="email"
            size="lg"
            autoComplete="username"
            label="Correo electrónico"
            placeholder="Ingresa tu correo"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
          />

          <div className="mt-3 flex w-full justify-center">
            <Input
              variant="quaternary"
              htmlFor="password"
              name="password"
              type="password"
              size="lg"
              autoComplete="current-password"
              label="Contraseña"
              placeholder="Ingresa tu contraseña"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />
          </div>

          <div className="mt-6 flex w-full justify-center sm:mt-8">
            <Button
              variant="primary"
              type="submit"
              size="md"
            >
              Iniciar Sesión
            </Button>
          </div>

          <div className="mt-6 flex flex-col items-center gap-1 text-center">
            <Link
              className="inline-flex min-h-11 items-center text-medium font-medium-custom text-text-brand hover:underline focus-visible:outline-2 focus-visible:outline-focus-ring"
              to="/forgotPassword"
            >
              ¿Olvidaste tu contraseña?
            </Link>
            <Link
              className="inline-flex min-h-11 items-center text-small text-text-secondary hover:text-text-brand hover:underline focus-visible:outline-2 focus-visible:outline-focus-ring"
              to="/tratamiento-datos"
            >
              Política de privacidad y tratamiento de datos
            </Link>
            <Link
                className="ml-4 inline-flex min-h-11 items-center text-small text-text-secondary hover:text-text-brand hover:underline focus-visible:outline-2 focus-visible:outline-focus-ring"
                to="/contact"
              >
                Contacto
              </Link>
          </div>
        </form>

      </div>

      {/* Botón estático de soporte técnico en la esquina izquierda con animación del sidebar */}
      <button
        type="button"
        onClick={() => setShowSupportModal(true)}
        aria-label="Soporte técnico"
        title="Soporte técnico"
        className="group absolute bottom-5 left-5 z-40 flex h-12 w-12 cursor-pointer items-center overflow-hidden rounded-[17px] bg-linear-to-b from-brand to-brand-hover px-3 text-text-success shadow-lg transition-[width] duration-300 hover:w-44 focus-visible:w-44 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none"
      >
        <Headset size={24} className="shrink-0" aria-hidden="true" />
        <span className="ml-3 whitespace-nowrap text-body font-medium-custom opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
          Soporte técnico
        </span>
      </button>

      {showSupportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="support-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-clear bg-background-div p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-border-clear pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex size-10 items-center justify-center rounded-xl bg-brand/15 text-text-brand">
                  <Headset size={20} aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="support-modal-title"
                    className="text-large font-heading text-text-primary"
                  >
                    Soporte Técnico
                  </h2>
                  <p className="text-small text-text-secondary">
                    {SUPPORT_CONTACT.role}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="tertiary"
                onClick={() => setShowSupportModal(false)}
                aria-label="Cerrar soporte técnico"
                className="min-h-10 px-2.5"
              >
                <X size={18} />
              </Button>
            </div>

            <div className="mt-4 space-y-3 text-small">
              <p className="text-text-secondary">
                Si tienes inconvenientes para iniciar sesión o necesitas asistencia con el sistema, comunícate con nuestro contacto de soporte:
              </p>

              <div className="space-y-2.5 rounded-xl border border-border-clear bg-surface-muted/50 p-4">
                <div className="flex items-center gap-2.5 text-text-primary">
                  <User size={16} aria-hidden="true" className="shrink-0 text-text-brand" />
                  <span className="font-medium-custom">{SUPPORT_CONTACT.name}</span>
                </div>

                <div className="flex items-center gap-2.5">
                  <Mail size={16} aria-hidden="true" className="shrink-0 text-text-brand" />
                  <a
                    href={`mailto:${SUPPORT_CONTACT.email}?subject=Soporte%20T%C3%A9cnico%20-%20Restaurante%20Aurum`}
                    className="break-all font-medium-custom text-text-brand hover:underline"
                  >
                    {SUPPORT_CONTACT.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-end gap-2.5 border-t border-border-clear pt-4">
              <Button
                type="button"
                variant="tertiary"
                onClick={() => setShowSupportModal(false)}
              >
                Cerrar
              </Button>
              <a
                href={`mailto:${SUPPORT_CONTACT.email}?subject=Soporte%20T%C3%A9cnico%20-%20Restaurante%20Aurum`}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 py-2 text-small font-medium-custom text-text-inverse transition-colors hover:bg-brand-hover"
              >
                <Mail size={16} aria-hidden="true" className="mr-2" />
                Enviar correo
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Login;
