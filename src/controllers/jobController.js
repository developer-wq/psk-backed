import createHttpError from "http-errors";
import MESSAGE from "../constants/message.js";
import JobBusiness from "../models/jobsModal.js";
import sendResponse from "../utils/sendResponse.js";

const createJob = async (req, res, next) => {
  try {
    const data = req.validatedData;

    const createdJob = await JobBusiness.create(data);

    const safeJob = {
      id: createdJob._id,
      position: createdJob.position,
      company: createdJob.company,
      startDate: createdJob.startDate,
      endDate: createdJob.endDate,
      location: createdJob.location,
      experience: createdJob.experience,
      description: createdJob.description,
      contact: createdJob.contact,
      hiringTeam: createdJob.hiringTeam,
      createdAt: createdJob.createdAt,
      updatedAt: createdJob.updatedAt,
    };

    return sendResponse(res, 201, true, MESSAGE.CRUD.CREATE_SUCCESS, {
      job: safeJob,
    });
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const jobId = req.params.id;

    if (!jobId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const updatePayload = req.validatedData;

    const job = await JobBusiness.findById(jobId).lean();
    if (!job) {
      throw createHttpError(400, MESSAGE.VALIDATION.NOT_FOUND);
    }

    const updatedJob = await JobBusiness.findByIdAndUpdate(
      jobId,
      updatePayload,
      {
        new: true,
        runValidators: true,
        context: "query", // helps some validators behave correctly on update
      }
    ).lean();

    const safeJob = {
      id: updatedJob._id,
      position: updatedJob.position,
      company: updatedJob.company,
      startDate: updatedJob.startDate,
      endDate: updatedJob.endDate,
      location: updatedJob.location,
      experience: updatedJob.experience,
      description: updatedJob.description,
      contact: updatedJob.contact,
      hiringTeam: updatedJob.hiringTeam,
    };

    return sendResponse(res, 201, true, MESSAGE.CRUD.UPDATE_SUCCESS, {
      job: safeJob,
    });
  } catch (error) {
    next(error);
  }
};

const getAllJobs = async (req, res, next) => {
  try {
    // 1. Read page & limit from query params
    const page = parseInt(req.query.page) || 1;

    // frontend can give ?limit=10 or ?limit=50 etc
    let limit = parseInt(req.query.limit) || 100;

    // enforce limit must not exceed 100
    if (limit > 100) {
      limit = 100;
    }

    const skip = (page - 1) * limit;

    // 2. Fetch paginated data

    const Jobs = await JobBusiness.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // 3. Total count
    const totalJobs = await JobBusiness.countDocuments();
    const totalPages = Math.ceil(totalJobs / limit);

    // 4. Sanitize users
    const safeJobs = Jobs.map((jobData) => ({
      id: jobData._id,
      position: jobData.position,
      company: jobData.company,
      startDate: jobData.startDate,
      endDate: jobData.endDate,
      location: jobData.location,
      experience: jobData.experience,
      description: jobData.description,
      contact: jobData.contact,
      hiringTeam: jobData.hiringTeam,
      createdAt: jobData.createdAt,
      updatedAt: jobData.updatedAt,
    }));

    // 5. Response
    return sendResponse(res, 200, true, MESSAGE.AUTH.USER.FETCH_SUCCESS, {
      pagination: {
        currentPage: page,
        totalPages,
        totalJobs,
        limit,
      },
      job: safeJobs,
    });
  } catch (error) {
    next(error);
  }
};

const deleteJobById = async (req, res, next) => {
  try {
    const jobId = req.params.id;

    if (!jobId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }
    const deletedJob = await JobBusiness.findByIdAndDelete(jobId).lean();

    if (!deletedJob) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: job`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.DELETE_SUCCESS, {
      deletedJob,
    });
  } catch (error) {
    // invalid ObjectId will also be caught here
    next(error);
  }
};

export { createJob, updateJob, getAllJobs, deleteJobById };
