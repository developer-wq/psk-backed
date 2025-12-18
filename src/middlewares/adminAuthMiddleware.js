import createHttpError from "http-errors";
import { verifyAccessToken } from "../utils/generateToken.js";
import MESSAGE from "../constants/message.js";

const adminAuthMiddleware = (req, res, next) => {
  try {
    // 1. GET THE TOKEN FROM HEADER.
    const authHeader = req.header("Authorization");
    if (!authHeader) {
      return next(createHttpError(401, MESSAGE.AUTH.TOKEN.ACCESS_TOKEN_MISSING));
    }
    const accessToken = authHeader?.split(" ")[1];

    // 2. VERIFY TOKEN
    const admin = verifyAccessToken(accessToken);
    if (!admin) {
      return next(createHttpError(401, MESSAGE.AUTH.TOKEN.ACCESS_TOKEN_INVALID));
    }
    if (admin.role !== "admin") {
      throw createHttpError(403, MESSAGE.AUTH.ADMIN.ACCESS_DENIED);
    }

    req.admin = admin; // {id, role}
    next();
  } catch (error) {
    next(error);
  }
};

export default adminAuthMiddleware;
