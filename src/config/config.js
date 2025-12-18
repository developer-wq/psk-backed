// src/config/config.js
import dotenv from "dotenv";
dotenv.config();

const _config = {
  port: process.env.PORT,
  db_name: process.env.DB_NAME,
  db_user: process.env.DB_USER,
  db_pass: process.env.DB_PASS,
  db_cluster: process.env.DB_CLUSTER,
  db_options: process.env.DB_OPTIONS,
  node_env: process.env.NODE_ENV,
  backend_url: process.env.BACKEND_URL,
  frontend_url: process.env.FRONTEND_URL,
  cookie_secure: process.env.SECURE,
  // JWT SECRET KEYS
  access_token_secret: process.env.ACCESS_TOKEN_SECRET,
  refresh_token_secret: process.env.REFRESH_TOKEN_SECRET,
  // Cloudinary Configurations.
  cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinary_api_key: process.env.CLOUDINARY_API_KEY,
  cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET,
  use_memory_storage: process.env.USE_MEMORY_STORAGE,
  // smtp mail
  EMAIL_HOST: process.env.EMAIL_HOST,
  EMAIL_PORT: process.env.EMAIL_PORT,
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
  EMAIL_FROM: process.env.EMAIL_FROM,
};

export const config = Object.freeze(_config);
