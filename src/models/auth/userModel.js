import mongoose from "mongoose";
import validator from "validator";
import { whatsappNumber } from "../../constants/regexRules.js";
import { isValidYearOrEmpty } from "../../utils/validateYear.js";
import MESSAGE from "../../constants/message.js";

const userSchema = new mongoose.Schema(
  {
    profileImage: { type: String, required: true, trim: true },
    profileImagePublicId: { type: String }, // public_id
    pskId: { type: String, trim: true },
    name: { type: String, required: true, trim: true },
    sex: { type: String, required: true, trim: true },
    birthDate: { type: Date, required: true },
    bloodGroup: { type: String, trim: true },
    fatherOrHusbandName: { type: String, required: true, trim: true },
    motherName: { type: String, required: true, trim: true },
    chokla: { type: String, trim: true },
    gaav: { type: String, trim: true },
    gotra: { type: String, trim: true },
    atak: { type: String, trim: true },
    inKuwaitFromYear: {
      type: Number,
      required: true,
      validate: {
        validator: isValidYearOrEmpty,
        message: (props) => `${props.value} ${MESSAGE.VALIDATION.INVALID_YEAR}`,
      },
    },
    visaArticle: [{ type: String, required: true, trim: true }],
    presentStatusInKuwait: {
      type: String,
      required: true,
      default: "other",
      trim: true,
    },
    kwtMobileNumber: {
      type: String,
      required: true,
      trim: true,
      match: [whatsappNumber, MESSAGE.VALIDATION.INVALID_PHONE],
    },
    whatsappNumber: {
      type: String,
      trim: true,
      match: [whatsappNumber, MESSAGE.VALIDATION.INVALID_PHONE],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, MESSAGE.VALIDATION.INVALID_EMAIL],
    },
    password: {
      type: String,
      required: false,
      minlength: 8,
      select: false,
    },
    iAgree: { type: Boolean, required: true },
    signature: { type: String, trim: true },
    place: { type: String, trim: true },
    currentDate: { type: Date, default: Date.now },
    // Tokens
    refreshToken: { type: String, default: null },
    refreshTokenExpiry: { type: Date, default: null },
    // For password reset / password forget.
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    passwordChangedAt: { type: Date },
    passwordResetAttempts: { type: Number, default: 0 },
    // Tracking
    isActive: { type: Boolean, default: false },
    isAuthenticate: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Model
const User = mongoose.model("User", userSchema);
export default User;
