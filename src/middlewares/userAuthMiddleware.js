import createHttpError from "http-errors";
import { verifyAccessToken } from "../utils/generateToken.js";
import MESSAGE from "../constants/message.js";

const userAuthMiddleware = (req, res, next) => {
  try {
    // 1. GET THE TOKEN FROM HEADER.
    const authHeader = req.header("Authorization");
    if (!authHeader) {
      return next(createHttpError(401, MESSAGE.AUTH.TOKEN.ACCESS_TOKEN_MISSING));
    }
    const accessToken = authHeader?.split(" ")[1];

    // 2. VERIFY TOKEN
    const user = verifyAccessToken(accessToken);
    if (!user) {
      return next(createHttpError(401, MESSAGE.AUTH.TOKEN.ACCESS_TOKEN_INVALID));
    }
    if (user.role !== "user") {
      throw createHttpError(403, MESSAGE.AUTH.USER.ACCESS_DENIED);
    }

    req.user = user; // {id, role}
    next();
  } catch (error) {
    next(error);
  }
};

export default userAuthMiddleware;
