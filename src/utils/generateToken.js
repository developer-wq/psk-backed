import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import createHttpError from "http-errors";
import MESSAGE from "../constants/message.js";

// GENERATE REFRESH TOKEN.
const generateRefreshToken = (id, role) => {
  return jwt.sign({ id, role }, config.refresh_token_secret, {
    expiresIn: "7d",
  });
};

// GENERATE ACCESS TOKEN.
const generateAccessToken = (id, role) => {
  return jwt.sign({ id, role }, config.access_token_secret, {
    expiresIn: "45m", // 45m
  });
};

// VERIFY REFRESH TOKEN.
const verifyRefreshToken = async (token) => {
  try {
    if (!token) {
      throw createHttpError(401, MESSAGE.AUTH.TOKEN.REFRESH_TOKEN_REQUIRED);
    }
    const decode = jwt.verify(token, config.refresh_token_secret);
    return decode; // contains id + role
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw createHttpError(401, MESSAGE.AUTH.TOKEN.REFRESH_TOKEN_EXPIRED);
    }
    if (error.name === "JsonWebTokenError") {
      throw createHttpError(401, MESSAGE.AUTH.TOKEN.REFRESH_TOKEN_INVALID);
    }
    throw createHttpError(
      500,
      MESSAGE.AUTH.TOKEN.FAILED_TO_VERIFY_REFRESH_TOKEN
    );
  }
};

// VERIFY ACCESS TOKEN
const verifyAccessToken = (token) => {
  try {
    if (!token)
      throw createHttpError(401, MESSAGE.AUTH.TOKEN.ACCESS_TOKEN_MISSING);

    const decoded = jwt.verify(token, config.access_token_secret);

    return decoded; // contains id + role
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw createHttpError(401, MESSAGE.AUTH.TOKEN.ACCESS_TOKEN_EXPIRED);
    }
    throw createHttpError(401, MESSAGE.AUTH.TOKEN.ACCESS_TOKEN_INVALID);
  }
};

export {
  generateRefreshToken,
  generateAccessToken,
  verifyRefreshToken,
  verifyAccessToken,
};
