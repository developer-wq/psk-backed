import mongoose from "mongoose";
import validator from "validator";
import { whatsappNumber } from "../constants/regexRules.js";
import MESSAGE from "../constants/message.js";

const contactSchema = new mongoose.Schema(
  {
    _singleton: {
      type: Number,
      default: 1,
      unique: true,
      select: false, // hide from queries by default
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate: [validator.isEmail, MESSAGE.VALIDATION.INVALID_EMAIL],
    },

    phone: {
      type: String,
      trim: true,
      validate: {
        validator: function (v) {
          if (v === undefined || v === null || v === "") return true;
          return whatsappNumber.test(String(v));
        },
        message: (props) =>
          `${props.value} ${
            MESSAGE.VALIDATION?.INVALID_PHONE ?? "is not a valid phone number"
          }`,
      },
    },

    address: { type: String, trim: true },

    linkedIn: { type: String, trim: true },
    gitHub: { type: String, trim: true },
    instagram: { type: String, trim: true },
    x: { type: String, trim: true }, // twitter/X
    facebook: { type: String, trim: true },
    whatsapp: { type: String, trim: true },
    youtube: { type: String, trim: true },
    telegram: { type: String, trim: true },
    threads: { type: String, trim: true },
  },
  { timestamps: true }
);

contactSchema.pre("save", async function (next) {
  try {
    // If updating existing doc (not new), allow
    if (!this.isNew) return next();

    // Check if any document already exists in this collection
    const count = await mongoose.models.Contact.countDocuments({});
    if (count > 0) {
      const err = new Error(MESSAGE.DB?.ONLY_ONE_DOCUMENT_ALLOWED);
      err.name = "SingletonError";
      return next(err);
    }

    return next();
  } catch (error) {
    return next(error);
  }
});

const Contact = mongoose.model("Contact", contactSchema);
export default Contact;
