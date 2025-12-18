import express from "express";
import {
  adminLogin,
  adminLogout,
  getAdminById,
} from "../../controllers/auth/adminController.js";
import { uploadNone } from "../../middlewares/uploadMiddleware.js";
import { validateAdminLogin } from "../../validators/authValidator.js";
import adminAuthMiddleware from "../../middlewares/adminAuthMiddleware.js";

const adminRouter = express.Router();

// ADMIN LOGIN.
adminRouter.post("/login", uploadNone(), validateAdminLogin, adminLogin);

// ADMIN LOGOUT.
adminRouter.post("/logout", adminAuthMiddleware, adminLogout);

adminRouter.get("/get-admin-by-id/:id", adminAuthMiddleware, getAdminById);

export default adminRouter;
