import MESSAGE from "../constants/message.js";
import { whatsappNumber } from "../constants/regexRules.js";
import validator from "validator";
import createHttpError from "http-errors";
import { deleteLocalFile } from "../utils/deleteLocalFile.js";

const validateContact = (req, res, next) => {
  try {
    const payload = {
      ...req.body,
    };
    const {
      email,
      phone,
      address,
      linkedIn,
      gitHub,
      instagram,
      x,
      facebook,
      whatsapp,
      youtube,
      telegram,
      threads,
    } = payload;

    // require at least email or phone (or change per your requirements)
    if (!(email || phone)) {
      throw createHttpError(400, MESSAGE.VALIDATION?.AT_LEAST_ONE_CONTACT);
    }

    // validate email if provided
    if (email && !validator.isEmail(String(email).trim())) {
      if (email) deleteLocalFile(email);
      throw createHttpError(400, MESSAGE.VALIDATION.INVALID_EMAIL);
    }

    // validate phone if provided
    if (phone && !whatsappNumber.test(String(phone).trim())) {
      if (phone) deleteLocalFile(phone);
      throw createHttpError(400, MESSAGE.VALIDATION.INVALID_PHONE);
    }

    req.validatedData = {
      email: email ? String(email).trim().toLowerCase() : undefined,
      phone: phone ? String(phone).trim() : undefined,
      address: address ? String(address).trim() : undefined,
      linkedIn: linkedIn ? String(linkedIn).trim() : undefined,
      gitHub: gitHub ? String(gitHub).trim() : undefined,
      instagram: instagram ? String(instagram).trim() : undefined,
      x: x ? String(x).trim() : undefined,
      facebook: facebook ? String(facebook).trim() : undefined,
      whatsapp: whatsapp ? String(whatsapp).trim() : undefined,
      youtube: youtube ? String(youtube).trim() : undefined,
      telegram: telegram ? String(telegram).trim() : undefined,
      threads: threads ? String(threads).trim() : undefined,
    };

    next();
  } catch (err) {
    next(err);
  }
};

// UPDATED TIME PR CONTACT VALIDATION
const validateUpdateContact = (req, res, next) => {
  const updatePayload = { ...req.body };

  // Validate email if present
  if (updatePayload.email) {
    const email = String(updatePayload.email).trim().toLowerCase();
    if (!validator.isEmail(email)) {
      throw createHttpError(400, MESSAGE.VALIDATION.INVALID_EMAIL);
    }
    updatePayload.email = email;
  }

  // Validate phone if present
  if (updatePayload.phone) {
    const phone = String(updatePayload.phone).trim();
    if (!whatsappNumber.test(phone)) {
      throw createHttpError(400, MESSAGE.VALIDATION.INVALID_PHONE);
    }
    updatePayload.phone = phone;
  }

  // Fields to simply normalize by trimming
  const stringFields = [
    "address",
    "linkedIn",
    "gitHub",
    "instagram",
    "x",
    "facebook",
    "whatsapp",
    "youtube",
    "telegram",
    "threads",
  ];

  const validatedData = {};

  // Attach email/phone first if present
  if (updatePayload.email) validatedData.email = updatePayload.email;
  if (updatePayload.phone) validatedData.phone = updatePayload.phone;

  // Normalize the rest
  stringFields.forEach((field) => {
    if (updatePayload[field]) {
      validatedData[field] = String(updatePayload[field]).trim();
    }
  });

  req.validatedData = validatedData;

  next();
};


export { validateContact, validateUpdateContact };
