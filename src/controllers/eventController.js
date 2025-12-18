// controllers/eventController.js
import Event from "../models/eventModal.js";
import sendResponse from "../utils/sendResponse.js";
import MESSAGE from "../constants/message.js";
import createHttpError from "http-errors";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "../config/cloudinary.js";
import { deleteLocalFile } from "../utils/deleteLocalFile.js";

const createEvent = async (req, res, next) => {
  try {
    const eventPayload = req.validatedData;

    console.log(eventPayload);

    const created = await Event.create(eventPayload);

    if (!created) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.MISSING_BODY} : event`);
    }

    return sendResponse(res, 201, true, MESSAGE.CRUD.CREATE_SUCCESS, {
      event: created,
    });
  } catch (error) {
    next(error);
  }
};

const updateEventById = async (req, res, next) => {
  const files = Array.isArray(req.files) ? req.files : [];
  let cloudinaryResult = [];
  let uploadedResults = [];
  try {
    const eventId = req.params.id;
    if (!eventId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_BODY);
    }

    // Build updatePayload from req.body (shallow copy)
    const updatePayload = { ...req.body };

    // Trim string fields if provided
    const stringFields = [
      "title",
      "date",
      "time",
      "location",
      "description",
      "contact",
      "guest",
    ];
    stringFields.forEach((f) => {
      if (f in updatePayload && updatePayload[f] != null) {
        updatePayload[f] = String(updatePayload[f]).trim();
      }
    });

    if ((req.file || req.files) && req.files.length > 0) {
      const existingEvent = await Event.findById(eventId).lean();

      // Delete old Cloudinary image first
      if (existingEvent?.eventImages) {
        await Promise.all(
          existingEvent?.eventImages.map((pid) =>
            deleteFromCloudinary(pid.publicId)
          )
        );
      }
    }

    const newEventImages = [];

    for (const file of files) {
      // multer file object -> { path, filename, mimetype, ... }
      const { path, filename, mimetype } = file;

      const ext =
        typeof mimetype === "string" && mimetype.includes("/")
          ? mimetype.split("/")[1]
          : undefined;

      // upload each file to cloudinary (folder 'story_admin' kept as in your original)
      cloudinaryResult = await uploadToCloudinary(
        path,
        "event_admin",
        filename,
        ext
      );

      // If upload failed for some reason, uploadToCloudinary should throw — handled below
      if (!cloudinaryResult || !cloudinaryResult.secure_url) {
        throw createHttpError(500, "Image upload failed");
      }

      newEventImages.push({
        url: cloudinaryResult.secure_url,
        publicId: cloudinaryResult.public_id,
      });

      uploadedResults.push(cloudinaryResult);
    }

    let existingImages = [];
    if (updatePayload.existingImages) {
      try {
        const parsed =
          typeof updatePayload.existingImages === "string"
            ? JSON.parse(updatePayload.existingImages)
            : updatePayload.existingImages;
        if (Array.isArray(parsed)) {
          existingImages = parsed
            .map((it) => ({
              url: it?.url || "",
              publicId: it?.publicId || "",
            }))
            .filter((it) => it.url); // keep only valid urls
        }
      } catch (err) {
        // If parse fails, treat as no existing images
        existingImages = [];
      }
      // Remove existingImages from payload so it won't be written directly as a string
      delete updatePayload.existingImages;
    }

    // 3) Combine existing + new images
    const combinedEventImages = [...existingImages, ...newEventImages];

    // 4) Attach eventImages to updatePayload (if there are any)
    if (combinedEventImages.length > 0) {
      updatePayload.eventImages = combinedEventImages;
    } else {
      // If client explicitly set to empty array in body, we should respect that:
      if (Array.isArray(req.body.eventImages)) {
        updatePayload.eventImages = [];
      }
    }

    // Perform the update with validators
    const updated = await Event.findByIdAndUpdate(eventId, updatePayload, {
      new: true,
      runValidators: true,
      context: "query",
    }).lean();

    if (!updated) {
      throw createHttpError(400, MESSAGE.VALIDATION.NOT_FOUND);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.UPDATE_SUCCESS, {
      event: updated,
    });
  } catch (error) {
    if (Array.isArray(uploadedResults) && uploadedResults.length > 0) {
      await Promise.all(
        uploadedResults.map((r) =>
          r && r.public_id
            ? deleteFromCloudinary(r.public_id).catch(() => {})
            : null
        )
      );
    }
    // then rethrow so upstream error handler can respond
    return next(error);
  } finally {
    // Always delete local files if present
    if (files && files.length > 0) {
      await Promise.all(
        files.map((f) => {
          try {
            if (f && f.path) return deleteLocalFile(f.path);
          } catch (e) {
            // ignore local delete errors
          }
          return null;
        })
      );
    }
  }
};

const getEventById = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    if (!eventId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const event = await Event.findById(eventId).lean();

    if (!event) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Event`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.FETCH_SUCCESS, {
      event,
    });
  } catch (error) {
    // invalid ObjectId will also be caught here
    next(error);
  }
};

const deleteEventById = async (req, res, next) => {
  try {
    const eventId = req.params.id;
    if (!eventId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const existingEvent = await Event.findById(eventId).lean();

    // Delete old Cloudinary image first
    if (existingEvent?.eventImages) {
      await Promise.all(
        existingEvent?.eventImages.map((pid) =>
          deleteFromCloudinary(pid.publicId)
        )
      );
    }

    // Attempt to delete the event
    const deletedEvent = await Event.findByIdAndDelete(eventId).lean();

    if (!deletedEvent) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Event`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.DELETE_SUCCESS, {
      event: deletedEvent,
    });
  } catch (error) {
    // invalid ObjectId (CastError) or other DB errors will be forwarded
    next(error);
  }
};

const getAllEvents = async (req, res, next) => {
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
    const events = await Event.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // 3. Total count
    const totalEvents = await Event.countDocuments();
    const totalPages = Math.ceil(totalEvents / limit);

    // 4. Sanitize users
    const safeEvents = events.map((event) => ({
      id: event._id,
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location,
      contact: event.contact,
      guest: event.guest,
      status: event.status,
      eventImages: event.eventImages,
    }));

    // 5. Response
    return sendResponse(res, 200, true, MESSAGE.AUTH.USER.FETCH_SUCCESS, {
      pagination: {
        currentPage: page,
        totalPages,
        totalEvents,
        limit,
      },
      events: safeEvents,
    });
  } catch (error) {
    next(error);
  }
};

export {
  createEvent,
  updateEventById,
  getEventById,
  deleteEventById,
  getAllEvents,
};
