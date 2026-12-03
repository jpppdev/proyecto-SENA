import { permissionRepository } from "../features/permissions/permission.repository.js";
import { userRepository } from "../features/users/user.repository.js";

const forbidden = (res) => res.status(403).json({ message: "No tienes permiso para realizar esta acción." });

export async function loadAccess(req, res, next) {
    const id = Number(req.user?.id);
    if (!Number.isSafeInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(401).json({ message: "Sesión inválida." });
    }
    try {
        req.access = await permissionRepository.getMyPermissions(id);
        if (!req.access) return res.status(401).json({ message: "La cuenta ya no está activa." });
        return next();
    } catch (error) {
        return next(error);
    }
}

export function requireAdmin(req, res, next) {
    return req.access?.user.isSuperUser ? next() : forbidden(res);
}

export function requirePermission(module, action, { ownProfile = false } = {}) {
    return (req, res, next) => {
        const { user, permissions } = req.access ?? {};
        const ownsProfile = ownProfile && user && String(user.id) === req.params.id;
        return user?.isSuperUser || ownsProfile || permissions?.[module]?.includes(action)
            ? next()
            : forbidden(res);
    };
}

export async function requireUserWrite(req, res, next) {
    if (req.access?.user.isSuperUser) return next();
    const role = String(req.body?.role ?? "").trim().toLowerCase();
    if (["admin", "administrador"].includes(role) || req.body?.isSuperUser || req.body?.isSuperuser) {
        return forbidden(res);
    }
    if (!req.params.id) {
        if (role && role !== "usuario") return forbidden(res);
        req.body = { ...req.body, role: "usuario", isStaff: false };
        return next();
    }
    try {
        const target = await userRepository.getById(req.params.id);
        if (target?.isSuperUser || target?.role === "administrador") return forbidden(res);
        if (req.method === "PUT" && target) {
            if (role && role !== target.role) return forbidden(res);
            req.body = { ...req.body, role: target.role, isStaff: target.isStaff };
        }
        return next();
    } catch (error) {
        return next(error);
    }
}

export function requireUploadPermission(req, res, next) {
    const module = req.params.module.toLowerCase();
    if (!["users", "menu", "providers", "inventory"].includes(module)) return forbidden(res);
    const actions = req.access?.permissions[module] ?? [];
    return req.access?.user.isSuperUser || actions.includes("create") || actions.includes("edit")
        ? next()
        : forbidden(res);
}
