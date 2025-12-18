import express from "express";
import {
  createLatestStories,
  deleteStoryById,
  getAllStories,
  getStoryById,
  updateStoryById,
} from "../controllers/latestStoriesController.js";

import { uploadNone, uploadSingle } from "../middlewares/uploadMiddleware.js";
import { latestStoryUpdateService } from "../services/latestStoriesService.js";

const storyRouter = express.Router();

storyRouter.post(
  "/create-Story",
  uploadSingle("storyImage"),
  createLatestStories
);
storyRouter.put(
  "/update-Story/:id",
  uploadSingle("storyImage"),
  latestStoryUpdateService,
  updateStoryById
);
storyRouter.get("/get-Story/:id", uploadNone(), getStoryById);
storyRouter.delete("/delete-Story/:id", uploadNone(), deleteStoryById);
storyRouter.get("/get-all-Story", uploadNone(), getAllStories);

export default storyRouter;
