import express from "express";
import {
  createEvent,
  deleteEventById,
  getAllEvents,
  getEventById,
  updateEventById,
} from "../controllers/eventController.js";
import { uploadMultiple, uploadNone } from "../middlewares/uploadMiddleware.js";
import { validateEvent } from "../validators/eventValidator.js";

const eventRouter = express.Router();

eventRouter.post("/create-event", uploadNone(), validateEvent, createEvent);
eventRouter.put(
  "/update-event/:id",
  uploadMultiple("eventImages"),
  updateEventById
);
eventRouter.get("/get-event/:id", uploadNone(), getEventById);
eventRouter.delete("/delete-event/:id", deleteEventById);
eventRouter.get("/get-all-events", uploadNone(), getAllEvents);

export default eventRouter;
