import mongoose from "mongoose";

const aboutKuwaitSchema = new mongoose.Schema(
  {
    aboutImage: { type: String, required: true, trim: true }, // URL to image
    aboutImagePublicId: { type: String }, // e.g. Cloudinary public_id
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const AboutKuwait = mongoose.model("AboutKuwait", aboutKuwaitSchema);
export default AboutKuwait;
