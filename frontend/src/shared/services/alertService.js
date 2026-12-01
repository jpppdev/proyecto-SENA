// src/shared/services/alertService.js
import Swal from "sweetalert2";

export function showSuccessAlert({
  title = "Éxito",
  text = "",
  confirmButtonText = "Aceptar",
  timer = 1000,
} = {}) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonText,
    timer,
    timerProgressBar: true,

    customClass: {
      popup: "rounded-2xl",
      title: "text-positive-text",
      confirmButton: "bg-positive-action hover:bg-positive-action-hover text-on-action px-4 py-2 rounded-lg",
    },

    buttonsStyling: false,
  });
}

export function showErrorAlert({
  title = "Error",
  text = "",
  confirmButtonText = "Aceptar",
  timer = 1000,
} = {}) {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonText,
    timer,
    timerProgressBar: true,

    customClass: {
      popup: "rounded-2xl",
      title: "text-danger-text",
      confirmButton: "bg-danger-action hover:bg-danger-action-hover text-on-action px-4 py-2 rounded-lg",
    },

    buttonsStyling: false,
  });
}
export function showDisableAlert({
  title = "¿Estás seguro?",
  text = "El registro quedará deshabilitado en el sistema",
  confirmButtonText = "Sí, deshabilitar",
  cancelButtonText = "Cancelar",
} = {}) {
  return Swal.fire({
    icon: "warning",
    title,
    text,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    customClass: {
      popup: "rounded-2xl",
      title: "text-danger-text font-bold",
      confirmButton: "bg-danger-action hover:bg-danger-action-hover text-on-action font-medium px-4 py-2 rounded-lg ml-2 transition-colors",
      cancelButton: "bg-cancel-action hover:bg-cancel-action-hover text-cancel-action-text font-medium px-4 py-2 rounded-lg transition-colors",
    },
    buttonsStyling: false,
  });
}

export function showCancelDisableAlert({
  title = "Deshabilitación cancelada",
  text = "La deshabilitación fue cancelada.",
  confirmButtonText = "Aceptar",
  timer = 2000,
} = {}) {
  return Swal.fire({
    icon: "info",
    title,
    text,
    confirmButtonText,
    timer,
    timerProgressBar: true,

    customClass: {
      popup: "rounded-2xl",
      title: "text-info font-bold",
      confirmButton:
        "bg-info-action hover:bg-info-action-hover text-on-action font-medium px-4 py-2 rounded-lg",
    },

    buttonsStyling: false,
  });
}

export function showConfirmDisableAlert({
  title = "Registro deshabilitado",
  text = "El registro fue deshabilitado correctamente.",
  confirmButtonText = "Aceptar",
  timer = 2000,
} = {}) {
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonText,
    timer,
    timerProgressBar: true,

    customClass: {
      popup: "rounded-2xl",
      title: "text-positive-text font-bold",
      confirmButton:
        "bg-positive-action hover:bg-positive-action-hover text-on-action font-medium px-4 py-2 rounded-lg",
    },

    buttonsStyling: false,
  });
}

export function showInactivityWarningAlert({
  title = "Sesión a punto de expirar",
  text = "Llevas tiempo inactivo. Tu sesión se cerrará automáticamente si no respondes.",
  confirmButtonText = "Mantener sesión",
  cancelButtonText = "Cerrar sesión",
  timer = 60000,
} = {}) {
  return Swal.fire({
    icon: "warning",
    title,
    text,
    timer,
    timerProgressBar: true,
    showCancelButton: true,
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
    allowOutsideClick: false,
    allowEscapeKey: false,
    customClass: {
      popup: "rounded-2xl",
      title: "text-caution font-bold",
      confirmButton:
        "bg-info-action hover:bg-info-action-hover text-on-action font-medium px-4 py-2 rounded-lg ml-2 transition-colors",
      cancelButton:
        "bg-cancel-action hover:bg-cancel-action-hover text-cancel-action-text font-medium px-4 py-2 rounded-lg transition-colors",
    },
    buttonsStyling: false,
  });
}

export function showSessionExpiredAlert({
  title = "Sesión cerrada por inactividad",
  text = "Por seguridad, tu sesión ha finalizado. Inicia sesión nuevamente.",
  confirmButtonText = "Aceptar",
  timer = 3000,
} = {}) {
  return Swal.fire({
    icon: "info",
    title,
    text,
    confirmButtonText,
    timer,
    timerProgressBar: true,
    customClass: {
      popup: "rounded-2xl",
      title: "text-danger-text font-bold",
      confirmButton:
        "bg-danger-action hover:bg-danger-action-hover text-on-action font-medium px-4 py-2 rounded-lg transition-colors",
    },
    buttonsStyling: false,
  });
}

export const showDeleteAlert = showDisableAlert;
export const showCancelDeleteAlert = showCancelDisableAlert;
export const showConfirmDeleteAlert = showConfirmDisableAlert;
export function showCancelAlert({
  title = "Cancelado",
  text = "",
  confirmButtonText = "Aceptar",
  timer = 1000,
} = {}) {
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonText,
    timer,
    timerProgressBar: true,

    customClass: {
      popup: "rounded-2xl",
      title: "!text-danger-text",
      confirmButton: "bg-danger-action text-on-action hover:bg-danger-action-hover px-4 py-2 rounded-lg",
      timerProgressBar: "!bg-danger-action hover:bg-danger-action-hover rounded-lg",
    },

    buttonsStyling: false,
  });
}
