import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "../config/cloudinary.js";
import AboutKuwait from "../models/aboutKuwait.js";
import { deleteLocalFile } from "../utils/deleteLocalFile.js";

const aboutKuwaitService = async (payload, file) => {
  let cloudinaryResult = null;

  try {
    if (file) {
      const { path, filename, mimetype } = file;

      const ext =
        typeof mimetype === "string" && mimetype.includes("/")
          ? mimetype.split("/")[1]
          : undefined;

      cloudinaryResult = await uploadToCloudinary(
        path,
        "about_admin",
        filename,
        ext // extract 'png' from 'image/png'
      );
    }

    const newInfo = await AboutKuwait.create({
      ...payload,
      aboutImage: cloudinaryResult?.secure_url || null,
      aboutImagePublicId: cloudinaryResult?.public_id || null,
    });

    return newInfo;
  } catch (error) {
    if (cloudinaryResult?.public_id) {
      await deleteFromCloudinary(cloudinaryResult.public_id);
    }
    throw error;
  } finally {
    // Always delete local file if present
    if (file) deleteLocalFile(file?.path);
  }
};

const aboutKuwaitUpdateService = async (req, res, next) => {
  let cloudinaryResult = null;
  const file = req.file;

  try {
    const updatePayload = req.body;

    if (file) {
      const { path, filename, mimetype } = file;

      const ext =
        typeof mimetype === "string" && mimetype.includes("/")
          ? mimetype.split("/")[1]
          : undefined;

      cloudinaryResult = await uploadToCloudinary(
        path,
        "about_admin",
        filename,
        ext // extract 'png' from 'image/png'
      );
    }

    req.validatedData = {
      ...(cloudinaryResult && {
        aboutImage: cloudinaryResult.secure_url,
        aboutImagePublicId: cloudinaryResult.public_id,
      }),

      title: updatePayload.title ? updatePayload.title.trim() : undefined,

      description: updatePayload.description
        ? updatePayload.description
        : undefined,
    };

    if (Object.keys(req.validatedData).length === 0) {
      return next(createHttpError(400, "No updatable fields provided"));
    }

    next();
  } catch (error) {
    if (cloudinaryResult?.public_id) {
      await deleteFromCloudinary(cloudinaryResult.public_id);
    }
    throw error;
  } finally {
    // Always delete local file if present
    if (file?.path) deleteLocalFile(file?.path);
  }
};
export { aboutKuwaitService, aboutKuwaitUpdateService };
