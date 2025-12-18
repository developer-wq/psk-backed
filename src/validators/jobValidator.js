import createHttpError from "http-errors";
import MESSAGE from "../constants/message.js";

const validateJob = (req, res, next) => {
  try {
    const payload = {
      ...req.body,
    };

    const {
      position,
      company,
      startDate,
      endDate,
      location,
      experience,
      description,
      contact,
      hiringTeam,
    } = payload;

    if (
      !position ||
      !company ||
      !startDate ||
      !endDate ||
      !location ||
      !experience ||
      !description ||
      !contact ||
      !hiringTeam
    ) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_BODY);
    }

    req.validatedData = {
      position: String(position).trim(),
      company: String(company).trim(),
      startDate: String(startDate).trim(),
      endDate: String(endDate).trim(),
      location: String(location).trim(),
      experience: String(experience).trim(),
      description: String(description).trim(),
      contact: String(contact).trim(),
      hiringTeam: String(hiringTeam).trim(),
    };

    next();
  } catch (err) {
    next(err);
  }
};

const validateUpdateJob = (req, res, next) => {
  const updatePayload = { ...req.body };

  if (!updatePayload) {
    throw createHttpError(400, MESSAGE.VALIDATION.MISSING_BODY);
  }

  req.validatedData = {
    position: updatePayload.position
      ? String(updatePayload.position).trim()
      : undefined,

    company: updatePayload.company
      ? String(updatePayload.company).trim()
      : undefined,

    startDate: updatePayload.startDate
      ? new Date(updatePayload.startDate)
      : undefined,

    endDate: updatePayload.endDate
      ? new Date(updatePayload.endDate)
      : undefined,

    location: updatePayload.location
      ? String(updatePayload.location).trim()
      : undefined,

    experience: updatePayload.experience
      ? Number(updatePayload.experience)
      : undefined,

    description: updatePayload.description
      ? String(updatePayload.description).trim()
      : undefined,

    contact: updatePayload.contact
      ? String(updatePayload.contact).trim()
      : undefined,

    hiringTeam: updatePayload.hiringTeam ? updatePayload.hiringTeam : undefined,
  };

  next();
};

export { validateJob, validateUpdateJob };
