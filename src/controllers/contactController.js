import Contact from "../models/contactModal.js";
import sendResponse from "../utils/sendResponse.js";
import MESSAGE from "../constants/message.js";
import createHttpError from "http-errors";
import mongoose from "mongoose";

// CREATE CONTACT ONLY ONE TIME.
const createContact = async (req, res, next) => {
  try {
    const data = req.validatedData;

    if (!data || Object.keys(data).length === 0) {
      throw createHttpError(400, MESSAGE.VALIDATION.CONTACT_CREATION_TIME_CHECKING);
    }

    const createdContact = await Contact.create(data);

    return sendResponse(res, 201, true, MESSAGE.CRUD.CONTACT_UPDATE_SUCCESS, {
      contact: createdContact,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE CONTACT.
const updateContactById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw createHttpError(400, MESSAGE.VALIDATION.CONTACT_MISSING_ID);
    }
    // Check ID validity
    if (!mongoose.isValidObjectId(id)) {
      throw createHttpError(400, MESSAGE.VALIDATION.CONTACT_INVALID_ID);
    }
    const updatePayload = req.validatedData;
    // console.log("VALIDATED DATA ::", updatePayload);
    const updatedContact = await Contact.findByIdAndUpdate(
      id,
      updatePayload,
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!updatedContact) {
      throw createHttpError(404, MESSAGE.VALIDATION.CONTACT_NOT_FOUND);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.CONTACT_UPDATE_SUCCESS, {
      contact: updatedContact,
    });

  } catch (error) {
    next(error);
  }
};

// GET One CONTACTS
const getAllContact = async (req, res, next) => {
  try {
    const contacts = await Contact.findOne().lean();
    // console.log("Contacts fetched ::", contacts);

    if (!contacts || contacts.length === 0) {
      throw createHttpError(404, MESSAGE.CRUD.CONTACT_NOT_FOUND);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.CONTACT_FETCH_SUCCESS, {
      contacts,
    });
  } catch (error) {
    next(error);
  }
};


export { createContact, updateContactById, getAllContact };
