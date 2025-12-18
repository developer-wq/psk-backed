import createHttpError from "http-errors";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "../config/cloudinary.js";
import MESSAGE from "../constants/message.js";
import LatestStory from "../models/latestStoriesModal.js";
import { deleteLocalFile } from "../utils/deleteLocalFile.js";

const LatestStoriesService = async (payload, file) => {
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
        "story_admin",
        filename,
        ext // extract 'png' from 'image/png'
      );
    }

    const newStory = await LatestStory.create({
      ...payload,
      storyImage: cloudinaryResult?.secure_url || null,
      storyImagePublicId: cloudinaryResult?.public_id || null,
    });

    return newStory;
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

const latestStoryUpdateService = async (req, res, next) => {
  let cloudinaryResult = null;
  let file = req.file;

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
        "story_admin",
        filename,
        ext // extract 'png' from 'image/png'
      );
    }

    // if (!updatePayload.title || !updatePayload.description) {
    //   throw createHttpError(400, MESSAGE.VALIDATION.NOT_FOUND);
    // }

    req.validatedData = {
      ...(cloudinaryResult && {
        storyImage: cloudinaryResult.secure_url,
        storyImagePublicId: cloudinaryResult.public_id,
      }),
      title: updatePayload.title ? updatePayload.title.trim() : undefined,

      description: updatePayload.description
        ? updatePayload.description
        : undefined,
    };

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

export { LatestStoriesService, latestStoryUpdateService };
