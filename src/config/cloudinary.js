import { v2 as cloudinary } from "cloudinary";
import { config } from "./config.js";

cloudinary.config({
  cloud_name: config.cloudinary_cloud_name,
  api_key: config.cloudinary_api_key,
  api_secret: config.cloudinary_api_secret,
});
export default cloudinary;

export const uploadToCloudinary = async (
  filePath,
  folderName,
  fileName,
  formatMimType
) => {
  return await cloudinary.uploader.upload(filePath, {
    resource_type: "image",
    folder: folderName,
    public_id: `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 10)}`,
    filename_override: fileName,
    format: formatMimType,
  });
};                                                                         

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error("Cloudinary delete failed:", err.message);
  }
};
