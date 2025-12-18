import express from "express";
import refreshTokenController from "../../controllers/auth/refreshTokenController.js";

const refreshRouter = express.Router();

refreshRouter.post("/refresh-access-token", refreshTokenController);

export default refreshRouter;
