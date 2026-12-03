//backend/src/features/auth/auth.routes.js
// Rutas de autenticación

import { Router } from "express";
import { authController } from "./auth.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";

import { loadAccess, requireAdmin } from "../../middlewares/permission.middleware.js";

const router = Router();

// POST /api/auth/login
router.post("/login", authController.login);
router.get("/blocked-count", authenticateToken, loadAccess, requireAdmin, authController.getBlockedAccountCount);

// POST /api/auth/forgot-password
router.post("/forgot-password", authController.forgotPassword);

// POST /api/auth/verify-reset-token
router.post("/verify-reset-token", authController.verifyResetToken);

// POST /api/auth/reset-password
router.post("/reset-password", authController.resetPassword);

export default router;
