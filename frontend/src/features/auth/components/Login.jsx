import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Headset } from "lucide-react";
import { Input, Button } from "@/shared";
import { SupportModal } from "@/features/contact";
import restaurante from "../../../assets/images/Img-Restaurante.jpeg";
import logo from "../../../assets/images/Img-Login.png";
import title from "../../../assets/images/1-logo.png";
import { loginSchema } from "../schemas/LoginSchema";
import { login } from "../schemas/authService";
import { showSuccessAlert, showCancelAlert } from "@/shared/services/alertService";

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
            <button
              type="button"
              onClick={() => setShowSupportModal(true)}
              className="inline-flex min-h-11 cursor-pointer items-center text-small text-text-secondary hover:text-text-brand hover:underline focus-visible:outline-2 focus-visible:outline-focus-ring md:hidden"
            >
              Contacto
            </button>
          </div>
        </form>

      </div>

      {/* Botón estático de soporte técnico en la esquina izquierda (tablet/PC) con animación del sidebar */}
      <button
        type="button"
        onClick={() => setShowSupportModal(true)}
        aria-label="Soporte técnico"
        title="Soporte técnico"
        className="group absolute bottom-5 left-5 z-40 hidden h-12 w-12 cursor-pointer items-center overflow-hidden rounded-[17px] bg-linear-to-b from-brand to-brand-hover px-3 text-text-success shadow-lg transition-[width] duration-300 hover:w-44 focus-visible:w-44 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none md:flex"
      >
        <Headset size={24} className="shrink-0" aria-hidden="true" />
        <span className="ml-3 whitespace-nowrap text-body font-medium-custom opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
          Soporte técnico
        </span>
      </button>

      <SupportModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />
    </section>
  );
}

export default Login;
