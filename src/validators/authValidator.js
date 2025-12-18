import { validateDate } from "../utils/date/validateDate.js";
import createHttpError from "http-errors";
import { deleteLocalFile } from "../utils/deleteLocalFile.js";
import MESSAGE from "../constants/message.js";
import validator from "validator";

// VALIDATE SINGUP.
const validateUserSignup = (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      profileImage: req.file ? req.file : null,
    };

    const {
      profileImage,
      name,
      sex,
      birthDate,
      bloodGroup,
      fatherOrHusbandName,
      motherName,
      chokla,
      gaav,
      gotra,
      atak,
      inKuwaitFromYear,
      visaArticle,
      presentStatusInKuwait,
      kwtMobileNumber,
      whatsappNumber,
      email,
      iAgree,
      signature,
      place,
      currentDate,
    } = payload;

    // Required fields check
    const required = {
      profileImage,
      name,
      sex,
      birthDate,
      fatherOrHusbandName,
      motherName,
      inKuwaitFromYear,
      visaArticle,
      presentStatusInKuwait,
      kwtMobileNumber,
      email,
      iAgree,
    };

    for (const [key, value] of Object.entries(required)) {
      if (!value || value.toString().trim() === "") {
        // delete file if validation fails
        if (profileImage?.path) deleteLocalFile(profileImage.path);
        throw createHttpError(400, `${key} is required.`);
      }
    }

    // Date validations
    const birthCheck = validateDate("birthDate", birthDate, {
      format: "YYYY-MM-DD",
      allowPast: true,
      allowFuture: false,
    });
    if (!birthCheck.isValid) {
      if (profileImage?.path) deleteLocalFile(profileImage.path);
      throw createHttpError(400, birthCheck.message);
    }

    const yearCheck = validateDate("inKuwaitFromYear", inKuwaitFromYear, {
      format: "YYYY",
      allowFuture: false,
    });
    if (!yearCheck.isValid) {
      if (profileImage?.path) deleteLocalFile(profileImage.path);
      throw createHttpError(400, yearCheck.message);
    }

    const currentCheck = validateDate("currentDate", currentDate, {
      format: "YYYY-MM-DD",
      mustBeToday: true,
    });
    if (!currentCheck.isValid) {
      if (profileImage?.path) deleteLocalFile(profileImage.path);
      throw createHttpError(400, currentCheck.message);
    }

    // All good → set cleaned data
    req.validatedData = {
      profileImage,
      name: name.trim(),
      sex: sex.trim().toLowerCase(),
      birthDate: birthCheck.formatted,
      bloodGroup: bloodGroup?.trim() || null,
      fatherOrHusbandName: fatherOrHusbandName.trim(),
      motherName: motherName.trim(),
      chokla: chokla?.trim() || null,
      gaav: gaav?.trim() || null,
      gotra: gotra?.trim() || null,
      atak: atak?.trim() || null,
      inKuwaitFromYear: yearCheck.formatted,
      visaArticle: Array.isArray(visaArticle)
        ? visaArticle.map((v) => v.trim())
        : visaArticle
        ? [visaArticle.trim()]
        : [],
      presentStatusInKuwait: presentStatusInKuwait?.trim() || null,
      kwtMobileNumber: kwtMobileNumber.trim(),
      whatsappNumber: whatsappNumber?.trim() || null,
      email: email.trim().toLowerCase(),
      iAgree,
      signature: signature?.trim() || null,
      place: place?.trim() || null,
      currentDate: currentCheck.formatted,
    };

    next();
  } catch (error) {
    // fallback cleanup for any thrown error
    if (req.file) deleteLocalFile(req.file.path);
    next(error);
  }
};

// VALIDATE ADMIN LOGIN.
const validateAdminLogin = (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email) {
      throw createHttpError(400, MESSAGE.VALIDATION.REQUIRED_FIELD);
    }

    if (!password) {
      throw createHttpError(400, MESSAGE.VALIDATION.REQUIRED_FIELD);
    }

    req.validateDate = {
      email: email.trim(),
      password: password.trim(),
    };

    next();
  } catch (error) {
    next(error);
  }
};

// VALIDATE USER LOGIN.
const validateUserLogin = (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email) throw createHttpError(401, "Email is required");
    if (!validator.isEmail(email))
      throw createHttpError(401, "Invalid email format");
    if (!password) throw createHttpError(401, "Password is required");

    req.validatedData = {
      email: email.trim(),
      password: password.trim(),
    };

    next();
  } catch (error) {
    next(error);
  }
};

// VALIDATE UPDATE USER BY ID
const validateUpdateUserById = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      profileImage: req.file ? req.file : null,
    };

    // Validate whatsappNumber only numbers
    const onlyNumbers = /^\+?\d{7,15}$/;
    const onlyYear = /^\d{4}$/;

    const {
      profileImage,
      name,
      sex,
      birthDate,
      bloodGroup,
      fatherOrHusbandName,
      motherName,
      chokla,
      gaav,
      gotra,
      atak,
      inKuwaitFromYear,
      visaArticle,
      presentStatusInKuwait,
      kwtMobileNumber,
      whatsappNumber,
      signature,
      place,
    } = payload;

    let formattedBirthDate;

    // Validate birthDate only if provided
    if (birthDate) {
      const birthCheck = validateDate("birthDate", birthDate, {
        format: "YYYY-MM-DD",
        allowPast: true,
        allowFuture: false,
      });

      if (!birthCheck.isValid) {
        throw createHttpError(400, birthCheck.message);
      }

      formattedBirthDate = birthCheck.formatted;
    }

    if (whatsappNumber && !onlyNumbers.test(whatsappNumber)) {
      throw createHttpError(400, "Whatsapp Number must contain digits only");
    }
    if (kwtMobileNumber && !onlyNumbers.test(kwtMobileNumber)) {
      throw createHttpError(
        400,
        "Kuwait Mobile Number must contain digits only"
      );
    }

    if (inKuwaitFromYear && !onlyYear.test(inKuwaitFromYear)) {
      throw createHttpError(
        400,
        "Kuwait Year must be a 4-digit year (e.g., 2020)"
      );
    }

    // Safe trim helper
    const safeTrim = (v) => (typeof v === "string" ? v.trim() : v);

    // Build validated data (undefined values DB me nahi jayenge)
    req.validatedData = {
      profileImage,
      name: safeTrim(name),
      sex: safeTrim(sex)?.toLowerCase(),
      birthDate: formattedBirthDate,
      bloodGroup: safeTrim(bloodGroup),
      fatherOrHusbandName: safeTrim(fatherOrHusbandName),
      motherName: safeTrim(motherName),
      chokla: safeTrim(chokla),
      gaav: safeTrim(gaav),
      gotra: safeTrim(gotra),
      atak: safeTrim(atak),
      inKuwaitFromYear: safeTrim(inKuwaitFromYear),
      visaArticle: safeTrim(visaArticle),
      presentStatusInKuwait: safeTrim(presentStatusInKuwait),
      kwtMobileNumber: safeTrim(kwtMobileNumber),
      whatsappNumber: safeTrim(whatsappNumber),
      signature: safeTrim(signature),
      place: safeTrim(place),
    };

    return next();
  } catch (error) {
    // delete local file if validation fails
    if (req.file) deleteLocalFile(req.file.path);
    return next(error);
  }
};

export {
  validateUserSignup,
  validateAdminLogin,
  validateUserLogin,
  validateUpdateUserById,
};
