import express from "express";
import {
  activateUserById,
  deleteUserById,
  forgotPassword,
  getAllUsers,
  getUserById,
  resetPassword,
  updateUserById,
  userLogin,
  userLogout,
  userRegistration,
} from "../../controllers/auth/userController.js";
import adminAuthMiddleware from "../../middlewares/adminAuthMiddleware.js";
import {
  uploadSingle,
  handleMulterError,
  uploadNone,
} from "../../middlewares/uploadMiddleware.js";
import {
  validateUpdateUserById,
  validateUserLogin,
  validateUserSignup,
} from "../../validators/authValidator.js";
import userAuthMiddleware from "../../middlewares/userAuthMiddleware.js";

const userRouter = express.Router();

// User Signup Router.
userRouter.post(
  "/registration",
  uploadSingle("profileImage"), // handles single file upload.
  handleMulterError, // handles multer errors.
  validateUserSignup, // handles validation.
  userRegistration // handles business logic.
);
// USER LOGIN ROUTER CAN BE ADDED HERE.
userRouter.post("/login", uploadNone(), validateUserLogin, userLogin);
// USER LOGOUT.
userRouter.post("/logout", userAuthMiddleware, userLogout);
// GET ALL USERS (ONLY ADMIN FETCH).
userRouter.get("/get-all-users", adminAuthMiddleware, getAllUsers);
// ACTIVATE ONE USER (ONLY ADMIN.)
userRouter.put(
  "/activate-user/:id",
  uploadNone(),
  adminAuthMiddleware,
  activateUserById
);
userRouter.post("/auth/forgot-password", uploadNone(), forgotPassword);
userRouter.post("/auth/reset-password", uploadNone(), resetPassword);
userRouter.get("/get-user-by-id/:id", userAuthMiddleware, getUserById);
userRouter.put(
  "/update-user-by-id/:id",
  userAuthMiddleware,
  uploadSingle("profileImage"),
  validateUpdateUserById,
  updateUserById
);

// deleted by user only admin side.
userRouter.delete("/delete-user/:id", adminAuthMiddleware, deleteUserById);

export default userRouter;
