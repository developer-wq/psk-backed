import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import MESSAGE from "./constants/message.js";
import { getFormattedDateTime } from "./utils/getFormattedDate.js";
import globalErrorHandler from "./middlewares/globalErrorHandler.js"
import configRoutres from "./routers/configRoutres.js";

const app = express();

// 1) JSON & URL Encoded parsers (global) and cookie parse.
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser()); 

// 2) CORS
// app.use(cors({ origin: "*" }));
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],   // frontend URL
  credentials: true,                                           // allow cookies/auth headers
}));

// 3) Root Endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    app: MESSAGE.SERVER.APP_NAME,
    message: MESSAGE.SERVER.STARTUP,
    time: getFormattedDateTime(),
  });
});

// 4) Attach custom All Routers.
configRoutres(app);

// 5) Global Error Handler
app.use(globalErrorHandler);

export default app;