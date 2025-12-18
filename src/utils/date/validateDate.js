import moment from "moment";
import { formatForDatabase } from "./dateHelper.js";

/**
 * Generic date validator for multiple date types
 * Supports:
 *  - YYYY-MM-DD (full date)
 *  - YYYY (year only)
 *  - specific rules per field (past/future/current)
 *
 * @param {string} label - Field name (for messages)
 * @param {string} value - Date value to validate
 * @param {object} options - { format, allowPast, allowFuture, mustBeToday }
 */
export function validateDate(label, value, options = {}) {
  const {
    format = "YYYY-MM-DD",
    allowPast = true,
    allowFuture = false,
    mustBeToday = false,
  } = options;

  if (!value) {
    return { isValid: false, message: `${label} is required.` };
  }

  const dateMoment = moment.utc(value, format, true);

  if (!dateMoment.isValid()) {
    return {
      isValid: false,
      message: `Invalid ${label} format. Use ${format}.`,
    };
  }

  const today = moment.utc().startOf("day");

  // Must be today
  if (mustBeToday && !dateMoment.isSame(today, "day")) {
    return {
      isValid: false,
      message: `${label} must be today's date.`,
    };
  }

  // Past date restriction
  if (!allowPast && dateMoment.isBefore(today, "day")) {
    return {
      isValid: false,
      message: `${label} cannot be a past date.`,
    };
  }

  // Future date restriction
  if (!allowFuture && dateMoment.isAfter(today, "day")) {
    return {
      isValid: false,
      message: `${label} cannot be in the future.`,
    };
  }

  // Return formatted date
  const formatted =
    format === "YYYY"
      ? parseInt(dateMoment.format("YYYY"), 10)
      : formatForDatabase(dateMoment);

  return { isValid: true, formatted };
}

