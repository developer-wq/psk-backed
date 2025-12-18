import { config } from "../config/config.js";
import STATUS_TEXT from "../constants/statusText.js";
import MESSAGE from "../constants/message.js";

const globalErrorHandler = (err, req, res, next) => {
  const statusCode =
    err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;

  const response = {
    success: false,
    statusCode,
    statusText:
      STATUS_TEXT[statusCode] || MESSAGE.VALIDATION.INTERNAL_SERVER_ERROR,

    error: {
      // Prefer consistent message fallback
      message:
        err.message ||
        MESSAGE.VALIDATION?.ERROR ||
        MESSAGE.VALIDATION.SOMETHING_WRONG,
      path: req.originalUrl,
      method: req.method,
    },
  };

  // Include stack trace in development only
  if (config.node_env === "pro") {
    response.error.stack = err.stack;
  }

  // Optionally log the error in dev
  if (config.node_env !== "test") {
    console.error(
      `[${req.method}] ${req.originalUrl} → ${response.error.message}`
    );
  }

  return res.status(statusCode).json(response);
};

export default globalErrorHandler;
