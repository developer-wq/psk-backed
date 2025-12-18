import createHttpError from "http-errors";
import MESSAGE from "../constants/message.js";

const validateEvent = (req, res, next) => {
  try {
    const payload = {
      ...req.body,
    };
    const { title, date, time, location, description, contact, guest } =
      payload;

    // required fields
    if (!title || !date || !time || !location || !description || !contact) {
      throw createHttpError(400, MESSAGE.VALIDATION?.REQUIRED_FIELD);
    }

    req.validatedData = {
      title: String(title).trim(),
      date: String(date).trim(),
      time: String(time).trim(),
      location: String(location).trim(),
      description: String(description).trim(),
      contact: String(contact).trim(),
      guest: guest ? String(guest).trim() : undefined,
    };

    next();
  } catch (err) {
    next(err);
  }
};

export { validateEvent };
