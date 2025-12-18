// models/latestStoriesModel.js
import mongoose from "mongoose";

const latestStorySchema = new mongoose.Schema(
  {
    storyImage: { type: String, required: true, trim: true }, // URL to image
    storyImagePublicId: { type: String }, // e.g. Cloudinary public_id
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const LatestStory = mongoose.model("LatestStory", latestStorySchema);
export default LatestStory;
