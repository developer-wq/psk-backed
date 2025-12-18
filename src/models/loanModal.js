// models/loanModel.js
import mongoose from "mongoose";
import MESSAGE from "../constants/message.js";
import { whatsappNumber } from "../constants/regexRules.js";

const loanSchema = new mongoose.Schema(
  {
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true, // set false if not mandatory
    },
    loanAmount: { type: Number, required: true, min: 10 },
    paidAmount: { type: Number, required: false, min: 10 },
    profitAmount: { type: Number, required: false },
    termMonths: { type: Number, required: true, default: 4 }, // term in months
    purpose: { type: String, required: true, trim: true },
    monthlyIncome: { type: Number, required: true, min: 0 },
    phone: {
      type: String,
      required: true,
      trim: true,
      match: [whatsappNumber, MESSAGE.VALIDATION.INVALID_PHONE],
    },
    guarantorName1: { type: String, required: true, trim: true },
    guarantorName1Passport: { type: String, required: true, trim: true },
    guarantorName1Contact: { type: String, required: true, trim: true },
    guarantorName2: { type: String, required: true, trim: true },
    guarantorName2Passport: { type: String, required: true, trim: true },
    guarantorName2Contact: { type: String, required: true, trim: true },

    trackingTerms: [
      {
        trackingLoanAmount: {
          type: Number,
          required: false,
          min: 0,
        },
        trackingLoanCollectedBy: {
          type: String,
          required: false,
          trim: true,
        },
        trackingLoanDate: {
          type: String,
          required: false,
          trim: true,
        },
      },
    ],

    status: {
      type: String,
      enum: ["Applied", "Running", "Rejected", "Closed"],
      default: "Applied",
      trim: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Loan = mongoose.model("Loan", loanSchema);
export default Loan;
