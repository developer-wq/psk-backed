// utils/sendResponse.js
import STATUS_TEXT from "../constants/statusText.js";

const sendResponse = (
  res,
  statusCode,
  success,
  message = "",
  data = {}
) => {
  const statusText = STATUS_TEXT[statusCode] || "Unknown Status";

  return res.status(statusCode).json({
    success,
    statusCode,
    statusText,
    message,
     ...data,
    path: res.req.originalUrl,
    timestamp: new Date().toISOString(),
  });
};

export default sendResponse;
