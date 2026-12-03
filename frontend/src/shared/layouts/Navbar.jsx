
import { useState } from "react";
import logo from "@/assets/images/1-logo.png";
import {
  UserRound,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  Headset,
} from "lucide-react";
import {
  IconButton,
  Dropdown,
  DropdownTrigger,
  DropdownContent,
  DropdownItem,
} from "@/shared";

import { Link, useNavigate } from "react-router-dom";
import { showDeleteAlert } from "@/shared/services/alertService";

import { logout } from "@/features/auth/schemas/logoutService";
import { readSessionPayload } from "@/features/auth/session";
import { usePermissions } from "@/features/permissions";
import { SupportModal } from "@/features/contact";
import NotificationHistory from "@/features/home/components/NotificationHistory";

const navLinkClass = "text-sm font-semibold text-nav-text transition-colors hover:text-brand-accent";

export default function Navbar({ alerts = [], alertsLoading = false, alertsError = false }) {
  const navigate = useNavigate();
  const userId = Number(readSessionPayload()?.id);
  const { user, isAdmin, can } = usePermissions();
  const canViewOrders = can("orders", "view");
  const displayName = user?.userName || (isAdmin ? "Admin" : "Usuario");
  const [darkMode, setDarkMode] = useState(
    document.documentElement.classList.contains("dark")
  );
  const [showSupportModal, setShowSupportModal] = useState(false);

  // Cambiar entre modo claro y oscuro
  const handleTheme = () => {
    const newTheme = !darkMode;

    setDarkMode(newTheme);
    document.documentElement.classList.toggle("dark", newTheme);

    try {
      localStorage.setItem("theme", newTheme ? "dark" : "light");
    } catch {
      // El tema sigue disponible durante la sesión si el navegador bloquea el almacenamiento.
    }
  };

  const handleLogout = async () => {
    const result = await showDeleteAlert({
      title: "¿Cerrar sesión?",
      text: "¿Estás seguro de que deseas salir de tu cuenta?",
      confirmButtonText: "Sí, cerrar sesión",
      cancelButtonText: "Cancelar",
    });
    
    if (result.isConfirmed) {
      logout();
      navigate("/login", { replace: true });
    }
  };

  return (
    <nav aria-label="Navegación superior" className="relative z-50 w-full bg-(image:--semantic-nav-background) text-nav-text">
      <div className="mx-auto max-w-[1600px] px-3 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-2 sm:gap-4">
          <div className="flex h-full w-[104px] min-w-0 items-center overflow-hidden sm:w-44 sm:shrink-0">
            <img
              src={logo}
              alt="Restaurante Aurum"
              width={1536}
              height={1024}
              className="h-[72px] w-auto max-w-none shrink-0 -translate-x-3 translate-y-1 sm:h-[82px]"
            />
          </div>

          {/* Enlaces de navegación */}
          <ul className="hidden shrink-0 items-center gap-5 xl:flex">
            {isAdmin && (
              <li>
                <Link
                  to="/dashboard/home"
                  className={navLinkClass}
                >
                  Panel
                </Link>
              </li>
            )}

            {canViewOrders && (
              <li>
                <Link to="/dashboard/orders" className={navLinkClass}>
                  Órdenes
                </Link>
              </li>
            )}

            <li>
              <Link
                to="/dashboard/Dishes"
                className={navLinkClass}
              >
                Platillos
              </Link>
            </li>

            <li>
              <Link to="/dashboard/tables" className={navLinkClass}>
                Mesas
              </Link>
            </li>

          </ul>

          {/* Botones de acciones */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-5">
            <Dropdown className="xl:hidden">
              <DropdownTrigger>
                <button
                  type="button"
                  aria-label="Abrir menú de navegación"
                  className="inline-flex size-11 items-center justify-center rounded-full text-nav-text focus-visible:outline-2 focus-visible:outline-focus-ring"
                >
                  <Menu size={24} aria-hidden="true" />
                </button>
              </DropdownTrigger>

              <DropdownContent className="left-0 border-menu-border bg-menu-background! text-nav-text!">
                <DropdownItem asChild>
                  <Link to="/dashboard/Dishes">Platillos</Link>
                </DropdownItem>
                <DropdownItem asChild>
                  <Link to="/dashboard/tables">Mesas</Link>
                </DropdownItem>
                {canViewOrders && (
                  <DropdownItem asChild>
                    <Link to="/dashboard/orders">Órdenes</Link>
                  </DropdownItem>
                )}
                {isAdmin && (
                  <DropdownItem asChild>
                    <Link to="/dashboard/home">Panel</Link>
                  </DropdownItem>
                )}
              </DropdownContent>
            </Dropdown>

            <div className="flex h-[60px] items-center gap-1 border-x border-nav-border px-1 sm:gap-[26px] sm:px-5">
              {/* Modo claro y oscuro */}
              <IconButton
                aria-pressed={darkMode}
                onClick={handleTheme}
                className="text-nav-text! hover:bg-nav-hover/70!"
                ariaLabel={
                  darkMode ? "Cambiar a modo claro" : "Cambiar a modo oscuro"
                }
                hitSize={44}
                iconSize={22}
              >
                {darkMode ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
              </IconButton>

              <IconButton
                onClick={() => setShowSupportModal(true)}
                className="text-nav-text! hover:bg-nav-hover/70!"
                ariaLabel="Abrir soporte técnico"
                aria-haspopup="dialog"
                title="Soporte técnico"
                hitSize={44}
                iconSize={22}
              >
                <Headset aria-hidden="true" />
              </IconButton>

              {/* Notificaciones */}
              <Dropdown className="max-sm:static!">
                <DropdownTrigger>
                  <IconButton
                    className="relative text-nav-text! hover:bg-nav-hover/70!"
                    ariaLabel={alerts.length ? `Ver notificaciones (${alerts.length})` : "Ver notificaciones"}
                    hitSize={44}
                    iconSize={22}
                  >
                    <Bell aria-hidden="true" />
                    {alerts.length > 0 && (
                      <span aria-hidden="true" className="absolute top-0 right-0 grid size-5 place-items-center rounded-full bg-danger-emphasis text-xs font-bold text-on-action">
                        {alerts.length}
                      </span>
                    )}
                  </IconButton>
                </DropdownTrigger>
                <DropdownContent className="right-3 max-h-[60dvh] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto! border-menu-border bg-menu-background! text-nav-text! max-sm:top-16 sm:right-0">
                  <p className="px-3 py-2 text-sm font-bold">Notificaciones</p>
                  {alerts.map(({ title, description, tone, to }) => (
                    <DropdownItem key={title} asChild>
                      <Link to={to}>
                        <span className={`block text-sm font-semibold ${tone === "red" ? "text-danger-emphasis" : ""}`}>{title}</span>
                        <span className="block text-xs">{description}</span>
                      </Link>
                    </DropdownItem>
                  ))}
                  {(alertsError || alertsLoading || !alerts.length) && (
                    <p role="status" className="px-3 py-2 text-sm">
                      {alertsError ? "Parte de las alertas no se pudo actualizar." : alertsLoading ? "Cargando alertas…" : "No hay alertas por el momento."}
                    </p>
                  )}
                  <NotificationHistory />
                </DropdownContent>
              </Dropdown>
            </div>

            {/* Menú de usuario */}
            <Dropdown className="z-50">
              <DropdownTrigger>
                <button
                  type="button"
                  aria-label="Abrir menú de usuario"
                  className="inline-flex items-center gap-4 rounded-full p-0.5 text-base font-bold text-nav-text hover:bg-nav-hover/40 focus-visible:outline-2 focus-visible:outline-focus-ring"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-avatar-border/90 bg-(image:--semantic-avatar-background) text-on-action sm:h-12 sm:w-12"><UserRound size={28} aria-hidden="true" /></span>
                  <span className="hidden sm:inline">{displayName}</span>
                  <ChevronDown size={16} className="hidden sm:block" aria-hidden="true" />
                </button>
              </DropdownTrigger>

              <DropdownContent className="right-0 border-menu-border bg-menu-background! text-nav-text! [&_button:hover]:bg-menu-hover">

                {Number.isSafeInteger(userId) && userId > 0 && (
                  <DropdownItem asChild>
                    <Link to={`/dashboard/userView/${userId}`} className="block w-full">
                      Mi Perfil
                    </Link>
                  </DropdownItem>
                )}

                {isAdmin && (
                  <DropdownItem asChild>
                    <Link to="/dashboard/permissions" className="block w-full">
                      Gestion de Permisos
                    </Link>
                  </DropdownItem>
                )}

                <DropdownItem onClick={handleLogout}>Cerrar sesión</DropdownItem>

              </DropdownContent>
            </Dropdown>
          </div>
        </div>
      </div>

      <SupportModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
      />
    </nav>
  );
}
