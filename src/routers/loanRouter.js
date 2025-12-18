import express from "express";
import {
  acceptingLoanByAdmin,
  createLoanByUser,
  deleteAdminLoanById,
  deleteLoanById,
  getLoanByStatus,
  getLoanByUserId,
  updateLoanByAdmin,
} from "../controllers/loanController.js";
import adminAuthMiddleware from "../middlewares/adminAuthMiddleware.js";
import { uploadNone } from "../middlewares/uploadMiddleware.js";
import userAuthMiddleware from "../middlewares/userAuthMiddleware.js";
import {
  validateLoan,
  validateUpdateLoan,
} from "../validators/loanValidator.js";

const loanRouter = express.Router();

loanRouter.post(
  "/create-loan/:id",
  uploadNone(),
  validateLoan,
  createLoanByUser
);
loanRouter.put(
  "/update-loan/:id",
  uploadNone(),
  validateUpdateLoan,
  updateLoanByAdmin
);
loanRouter.put(
  "/activate-loan/:id",
  uploadNone(),
  adminAuthMiddleware,
  acceptingLoanByAdmin
);
loanRouter.delete(
  "/delete-loan/:id",
  uploadNone(),
  userAuthMiddleware,
  deleteLoanById
);
loanRouter.delete(
  "/delete-admin-loan/:id",
  uploadNone(),
  adminAuthMiddleware,
  deleteAdminLoanById
);
loanRouter.get(
  "/get-loan-by-userId/:id",
  uploadNone(),
  userAuthMiddleware,
  getLoanByUserId
);
loanRouter.get("/get-all-loans", uploadNone(), getLoanByStatus);

export default loanRouter;
