import express from "express";
import {
  createContact,
  getAllContact,
  updateContactById,
} from "../controllers/contactController.js";
import { uploadNone } from "../middlewares/uploadMiddleware.js";
import {
  validateContact,
  validateUpdateContact,
} from "../validators/contactValidator.js";
import adminAuthMiddleware from "../middlewares/adminAuthMiddleware.js";

const contactRouter = express.Router();

contactRouter.post(
  "/create-contact",
  uploadNone(),
  adminAuthMiddleware,
  validateContact,
  createContact
);
contactRouter.put(
  "/update-contact/:id",
  uploadNone(),
  adminAuthMiddleware,
  validateUpdateContact,
  updateContactById
);
contactRouter.get("/get-contact", uploadNone(), getAllContact);

export default contactRouter;
