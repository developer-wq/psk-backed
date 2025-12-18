import moment from "moment";

/**
 * Convert any JS Date/string/moment to a proper UTC JS Date (Mongo-safe)
 */
function formatForDatabase(dateTime) {
  if (!dateTime) return null;

  try {
    let momentObj;

    if (moment.isMoment(dateTime)) {
      momentObj = dateTime.clone().utc();
    } else if (dateTime instanceof Date) {
      momentObj = moment.utc(dateTime);
    } else if (typeof dateTime === "string") {
      momentObj = moment.utc(dateTime, moment.ISO_8601, true);
    } else {
      throw new Error("Unsupported dateTime type");
    }

    if (!momentObj.isValid()) {
      console.error("Invalid dateTime value:", dateTime);
      return null;
    }

    // ✅ Return as native JS Date (for MongoDB)
    return momentObj.toDate();
  } catch (error) {
    console.error("Error formatting for MongoDB:", error);
    return null;
  }
}

/**
 * Convert MongoDB Date (UTC) to ISO string for API responses
 */
function formatFromDatabase(dbDateTime) {
  if (!dbDateTime) return null;

  try {
    const momentObj = moment.utc(dbDateTime);

    if (!momentObj.isValid()) {
      console.error("Invalid dbDateTime value:", dbDateTime);
      return null;
    }

    // ✅ Return ISO string for API
    return momentObj.format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
  } catch (error) {
    console.error("Error formatting from MongoDB:", error);
    return null;
  }
}

export { formatForDatabase, formatFromDatabase };
