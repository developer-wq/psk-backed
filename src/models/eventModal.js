// models/eventModel.js
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    eventImages: [
      {
        url: { type: String, required: false, trim: true }, // image URL
        publicId: { type: String, trim: true }, // cloudinary public_id
      },
    ],
    title: { type: String, required: true, trim: true },
    // store original date (YYYY-MM-DD)
    date: { type: String, required: true, trim: true },
    // store time as HH:mm
    time: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    // optional link to Contact
    contact: {
      type: String,
      required: true,
      trim: true,
    },
    guest: { type: String, trim: true },
    status: {
      type: String,
      enum: ["upcoming", "completed"],
      default: "upcoming", // for backward compat / created value
    },
  },
  { timestamps: true }
);

eventSchema.virtual("computedStatus").get(function () {
  // Parse stored date/time (format yyyy-MM-dd and HH:mm)
  const dt = DateTime.fromFormat(
    `${this.date} ${this.time}`,
    "yyyy-MM-dd HH:mm"
  );

  if (!dt.isValid) {
    // fallback to persisted status if parse fails
    return this.status || "upcoming";
  }

  // If now is more than 24 hours after event datetime -> completed
  const now = DateTime.now().setZone(zone);
  return now > dt.plus({ hours: 24 }) ? "completed" : "upcoming";
});

const Event = mongoose.model("Event", eventSchema);
export default Event;
