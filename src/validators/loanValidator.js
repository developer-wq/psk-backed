import createHttpError from "http-errors";
import MESSAGE from "../constants/message.js";

const validateLoan = (req, res, next) => {
  try {
    const userId = req.params.id;

    if (!userId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const payload = {
      ...req.body,
    };

    const {
      loanAmount,
      termMonths,
      purpose,
      monthlyIncome,
      phone,
      guarantorName1,
      guarantorName1Passport,
      guarantorName1Contact,
      guarantorName2,
      guarantorName2Passport,
      guarantorName2Contact,
    } = payload;

    if (
      !phone ||
      !loanAmount ||
      !termMonths ||
      !purpose ||
      !monthlyIncome ||
      !guarantorName1 ||
      !guarantorName1Passport ||
      !guarantorName1Contact ||
      !guarantorName2 ||
      !guarantorName2Passport ||
      !guarantorName2Contact
    ) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_BODY);
    }

    req.validatedData = {
      applicant: String(userId).trim(),
      loanAmount: String(loanAmount).trim().toLowerCase(),
      termMonths: String(termMonths).trim(),
      purpose: String(purpose).trim(),
      monthlyIncome: String(monthlyIncome).trim(),
      phone: String(phone).trim(),
      guarantorName1: String(guarantorName1).trim(),
      guarantorName1Passport: String(guarantorName1Passport).trim(),
      guarantorName1Contact: String(guarantorName1Contact).trim(),
      guarantorName2: String(guarantorName2).trim(),
      guarantorName2Passport: String(guarantorName2Passport).trim(),
      guarantorName2Contact: String(guarantorName2Contact).trim(),
    };

    next();
  } catch (err) {
    next(err);
  }
};

const validateUpdateLoan = (req, res, next) => {
  const updatePayload = { ...req.body };

  // Validate trackingTerms array structure
  if (
    updatePayload.trackingTerms &&
    !Array.isArray(updatePayload.trackingTerms)
  ) {
    throw createHttpError(400, "trackingTerms must be an array");
  }

  // Validate each trackingTerm object
  const trackingTerms = updatePayload.trackingTerms || [];
  for (let i = 0; i < trackingTerms.length; i++) {
    const term = trackingTerms[i];

    if (!term || typeof term !== "object") {
      throw createHttpError(400, `trackingTerms[${i}] must be an object`);
    }

    if (
      typeof term.trackingLoanAmount !== "number" ||
      term.trackingLoanAmount < 0
    ) {
      throw createHttpError(
        400,
        `trackingTerms[${i}].trackingLoanAmount must be a valid number >= 0`
      );
    }

    if (
      !term.trackingLoanCollectedBy ||
      typeof term.trackingLoanCollectedBy !== "string"
    ) {
      throw createHttpError(
        400,
        `trackingTerms[${i}].trackingLoanCollectedBy must be a non-empty string`
      );
    }

    if (!term.trackingLoanDate || typeof term.trackingLoanDate !== "string") {
      throw createHttpError(
        400,
        `trackingTerms[${i}].trackingLoanDate must be a non-empty string`
      );
    }
  }

  // Trim string fields if present (simple normalization)
  req.validatedData = {
    trackingTerms: trackingTerms.map((term) => ({
      trackingLoanAmount: term.trackingLoanAmount,
      trackingLoanCollectedBy: String(term.trackingLoanCollectedBy).trim(),
      trackingLoanDate: String(term.trackingLoanDate).trim(),
    })),
  };

  next();
};

export { validateLoan, validateUpdateLoan };
