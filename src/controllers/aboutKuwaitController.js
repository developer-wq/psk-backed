import createHttpError from "http-errors";
import { deleteFromCloudinary } from "../config/cloudinary.js";
import MESSAGE from "../constants/message.js";
import AboutKuwait from "../models/aboutKuwait.js";
import { aboutKuwaitService } from "../services/aboutKuwaitService.js";
import sendResponse from "../utils/sendResponse.js";

const createAboutKuwait = async (req, res, next) => {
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

    const newInfo = await aboutKuwaitService(body, file);

    return sendResponse(res, 201, true, MESSAGE?.CRUD?.CREATE_SUCCESS, {
      aboutKuwait: newInfo,
    });
  } catch (error) {
    next(error);
  }
};

const updateAboutById = async (req, res, next) => {
  try {
    const aboutId = req.params.id;
    if (!aboutId) {
      throw createHttpError(401, MESSAGE.VALIDATION.MISSING_ID);
    }

    if (req.file) {
      const existingInfo = await AboutKuwait.findById(aboutId).lean();
      // Delete old Cloudinary image first
      if (existingInfo?.aboutImage) {
        await deleteFromCloudinary(existingInfo?.aboutImagePublicId);
      }
    }

    const updatePayload = req.validatedData;

    const updatedAbout = await AboutKuwait.findByIdAndUpdate(
      aboutId,
      { $set: updatePayload },
      { new: true, runValidators: true, context: "query" }
    ).lean();

    if (!updatedAbout) {
      throw createHttpError(400, MESSAGE.VALIDATION.NOT_FOUND);
    }

    const safeAbout = {
      id: updatedAbout._id,
      aboutImage: updatedAbout.aboutImage,
      aboutImagePublicId: updatedAbout.aboutImagePublicId,
      title: updatedAbout.title,
      description: updatedAbout.description,
    };

    return sendResponse(res, 200, true, MESSAGE.CRUD.UPDATE_SUCCESS, {
      updatedAbout: safeAbout,
    });
  } catch (err) {
    next(err);
  }
};

const getAllAboutKuwait = async (req, res, next) => {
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
    const aboutInfo = await AboutKuwait.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // 3. Total count
    const totalInfo = await AboutKuwait.countDocuments();
    const totalPages = Math.ceil(totalInfo / limit);

    // 4. Sanitize users
    const safeInfo = aboutInfo.map((about) => ({
      id: about._id,
      aboutImage: about.aboutImage,
      aboutImagePublicId: about.aboutImagePublicId,
      title: about.title,
      description: about.description,
    }));

    // 5. Response
    return sendResponse(res, 200, true, MESSAGE.AUTH.USER.FETCH_SUCCESS, {
      pagination: {
        currentPage: page,
        totalPages,
        totalInfo,
        limit,
      },
      aboutInfo: safeInfo,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAboutById = async (req, res, next) => {
  try {
    const aboutId = req.params.id;
    if (!aboutId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const existingInfo = await AboutKuwait.findById(aboutId).lean();

    // Delete old Cloudinary image first
    if (existingInfo?.aboutImage) {
      await deleteFromCloudinary(existingInfo?.aboutImagePublicId);
    }

    // Attempt to delete the event
    const deletedInfo = await AboutKuwait.findByIdAndDelete(aboutId).lean();

    if (!deletedInfo) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Story`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.DELETE_SUCCESS, {
      info: deletedInfo,
    });
  } catch (error) {
    // invalid ObjectId (CastError) or other DB errors will be forwarded
    next(error);
  }
};

export {
  createAboutKuwait,
  updateAboutById,
  getAllAboutKuwait,
  deleteAboutById,
};
