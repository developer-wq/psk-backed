import express from "express";
import {
  createJob,
  deleteJobById,
  getAllJobs,
  updateJob,
} from "../controllers/jobController.js";

import adminAuthMiddleware from "../middlewares/adminAuthMiddleware.js";
import { uploadNone } from "../middlewares/uploadMiddleware.js";
import { validateJob, validateUpdateJob } from "../validators/jobValidator.js";

const jobRouter = express.Router();

jobRouter.post(
  "/create-job",
  uploadNone(),
  adminAuthMiddleware,
  validateJob,
  createJob
);
jobRouter.put("/update-job/:id", uploadNone(), validateUpdateJob, updateJob);
// jobRouter.put(
//   "/activate-loan/:id",
//   uploadNone(),
//   adminAuthMiddleware,
//   acceptingLoanByAdmin
// );
jobRouter.delete("/delete-job/:id", uploadNone(), deleteJobById);
// jobRouter.delete(
//   "/delete-admin-loan/:id",
//   uploadNone(),
//   adminAuthMiddleware,
//   deleteAdminLoanById
// );
// jobRouter.get(
//   "/get-loan-by-userId/:id",
//   uploadNone(),
//   userAuthMiddleware,
//   getLoanByUserId
// );
jobRouter.get("/get-all-jobs", uploadNone(), getAllJobs);

export default jobRouter;
