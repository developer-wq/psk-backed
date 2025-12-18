import express from "express";
import {
  createAboutKuwait,
  deleteAboutById,
  getAllAboutKuwait,
  updateAboutById,
} from "../controllers/aboutKuwaitController.js";
import adminAuthMiddleware from "../middlewares/adminAuthMiddleware.js";
import {
  handleMulterError,
  uploadSingle,
} from "../middlewares/uploadMiddleware.js";
import { aboutKuwaitUpdateService } from "../services/aboutKuwaitService.js";

const aboutKuwaitRouter = express.Router();

// Rouer.
aboutKuwaitRouter.post(
  "/add-about-kuwait",
  uploadSingle("aboutImage"),
  adminAuthMiddleware,
  handleMulterError, // handles multer errors.
  createAboutKuwait
);

aboutKuwaitRouter.put(
  "/update-about-kuwait/:id",
  uploadSingle("aboutImage"),
  adminAuthMiddleware,
  aboutKuwaitUpdateService,
  updateAboutById
);

aboutKuwaitRouter.get("/get-all-about-info", getAllAboutKuwait);
aboutKuwaitRouter.delete(
  "/delete-about-info-by-id/:id",
  adminAuthMiddleware,
  deleteAboutById
);

export default aboutKuwaitRouter;
