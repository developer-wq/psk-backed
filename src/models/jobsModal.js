// models/JobBusiness.js
import mongoose from "mongoose";

const JobBusinessSchema = new mongoose.Schema(
  {
    position: { type: String, required: true, trim: true, maxlength: 200 },
    company: { type: String, required: true, trim: true, maxlength: 200 },
    startDate: { type: Date, required: true },
    endDate: { type: Date }, // null for ongoing
    location: { type: String, trim: true },
    experience: { type: Number, min: 0 }, // years
    description: { type: String },
    contact: {
      type: String,
      required: true,
      trim: true, // can be an email or phone; validate in app if needed
    },
    hiringTeam: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: true }, // soft toggle
  },
  {
    timestamps: true,
  }
);

const JobBusiness = mongoose.model("JobBusiness", JobBusinessSchema);
export default JobBusiness;
