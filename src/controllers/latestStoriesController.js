import createHttpError from "http-errors";
import { deleteFromCloudinary } from "../config/cloudinary.js";
import MESSAGE from "../constants/message.js";
import LatestStory from "../models/latestStoriesModal.js";
import { LatestStoriesService } from "../services/latestStoriesService.js";
import sendResponse from "../utils/sendResponse.js";

const createLatestStories = async (req, res, next) => {
  try {
    // Accept data from JSON body or from multipart middleware (e.g., multer/cloudinary)
    // If using an upload middleware that sets req.file or req.body fields, those will be used.
    const body = req.body;
    const file = req.file;
    // Basic required-field validation (keep consistent with your style)
    if (!body.title || !body.description) {
      // Use your MESSAGE constants if available, otherwise fallback string
      throw createHttpError(400, MESSAGE.VALIDATION?.REQUIRED_FIELD);
    }

    const newStory = await LatestStoriesService(body, file);

    return sendResponse(res, 201, true, MESSAGE?.CRUD?.CREATE_SUCCESS, {
      latestStory: newStory,
    });
  } catch (error) {
    next(error);
  }
};

const updateStoryById = async (req, res, next) => {
  try {
    const storyId = req.params.id;
    if (!storyId) {
      throw createHttpError(401, MESSAGE.VALIDATION.MISSING_ID);
    }

    if (req.file) {
      const existingStory = await LatestStory.findById(storyId).lean();

      // Delete old Cloudinary image first
      if (existingStory?.storyImage) {
        await deleteFromCloudinary(existingStory?.storyImagePublicId);
      }
    }

    const updatePayload = req.validatedData;

    const updatedStory = await LatestStory.findByIdAndUpdate(
      storyId,
      { $set: updatePayload },
      { new: true, runValidators: true, context: "query" }
    ).lean();

    const safeStory = {
      id: updatedStory._id,
      storyImage: updatedStory.storyImage,
      storyImagePublicId: updatedStory.storyImagePublicId,
      title: updatedStory.title,
      description: updatedStory.description,
    };

    return sendResponse(res, 200, true, MESSAGE.CRUD.UPDATE_SUCCESS, {
      updatedStory: safeStory,
    });
  } catch (err) {
    next(err);
  }
};

const getStoryById = async (req, res, next) => {
  try {
    const storyId = req.params.id;
    if (!storyId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const story = await LatestStory.findById(storyId).lean();

    if (!story) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Story`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.FETCH_SUCCESS, {
      story,
    });
  } catch (error) {
    // invalid ObjectId will also be caught here
    next(error);
  }
};

const deleteStoryById = async (req, res, next) => {
  try {
    const storyId = req.params.id;
    if (!storyId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const existingStory = await LatestStory.findById(storyId).lean();

    // Delete old Cloudinary image first
    if (existingStory?.storyImage) {
      await deleteFromCloudinary(existingStory?.storyImagePublicId);
    }

    // Attempt to delete the event
    const deletedStory = await LatestStory.findByIdAndDelete(storyId).lean();

    if (!deletedStory) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Story`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.DELETE_SUCCESS, {
      story: deletedStory,
    });
  } catch (error) {
    // invalid ObjectId (CastError) or other DB errors will be forwarded
    next(error);
  }
};

const getAllStories = async (req, res, next) => {
  try {
    // 1. Read page & limit from query params
    const page = parseInt(req.query.page) || 1;

    // frontend can give ?limit=10 or ?limit=50 etc
    let limit = parseInt(req.query.limit) || 100;

    // enforce limit must not exceed 100
    if (limit > 100) {
      limit = 100;
    }

    const skip = (page - 1) * limit;

    // 2. Fetch paginated data
    const stories = await LatestStory.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // 3. Total count
    const totalStories = await LatestStory.countDocuments();
    const totalPages = Math.ceil(totalStories / limit);

    // 4. Sanitize users
    const safeStories = stories.map((story) => ({
      id: story._id,
      storyImage: story.storyImage,
      storyImagePublicId: story.storyImagePublicId,
      title: story.title,
      description: story.description,
    }));

    // 5. Response
    return sendResponse(res, 200, true, MESSAGE.AUTH.USER.FETCH_SUCCESS, {
      pagination: {
        currentPage: page,
        totalPages,
        totalStories,
        limit,
      },
      stories: safeStories,
    });
  } catch (error) {
    next(error);
  }
};
export {
  createLatestStories,
  updateStoryById,
  getStoryById,
  deleteStoryById,
  getAllStories,
};
