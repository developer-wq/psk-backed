import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as fileType from "file-type";
import slugify from "slugify";
import { config } from "../config/config.js";

const { fromBuffer } = fileType;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.resolve(__dirname, "../../public/data/uploads");
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
  "image/x-icon", // .ico files
]);
const MAX_FILE_SIZE = 5 * 1024 * 1024;  // (5MB)

// if directory not available then make it firstly.
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const nameWithoutExt = path.parse(file.originalname).name;
    const safeName = slugify(nameWithoutExt, { lower: true, strict: true });
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${safeName}${ext}`);
  },
});

// KEEP THE FILE RAM (temporary memory) SO THAT WE CAN SEND ON CLOUD.
const memoryStorage = multer.memoryStorage();
const storage = config.use_memory_storage === "true" ? memoryStorage : diskStorage;

const fileFilter = async (req, file, cb) => {
  try {
    // Check declared MIME type
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new Error(`Unsupported file type: ${file.mimetype}. Allowed: JPG, PNG, GIF, WEBP, SVG, ICO.`),
        false
      );
    }

    // If using memoryStorage, we can check the actual bytes
    if (file.buffer) {
      const fileType = await fromBuffer(file.buffer);
      if (!fileType || !ALLOWED_MIME_TYPES.has(fileType.mime)) {
        return cb(new Error("File content does not match its MIME type."), false);
      }
    }

    cb(null, true);
  } catch (err) {
    cb(new Error("File validation failed."));
  }
};


const baseOptions = {
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
};

export const uploadSingle = (fileName) => multer(baseOptions).single(fileName);
export const uploadMultiple = (fileName) => multer(baseOptions).array(fileName, 10);
export const uploadNone = () => multer().none();


// Multer Error Handler
export const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer-specific errors (e.g., file too large)
    return res.status(400).json({ error: err.message });
  } else if (err) {
    // General upload error
    return res.status(400).json({ error: err.message });
  }
  next();
};


