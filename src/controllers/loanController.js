import sendResponse from "../utils/sendResponse.js";
import MESSAGE from "../constants/message.js";
import Loan from "../models/loanModal.js";
import User from "../models/auth/userModel.js";
import createHttpError from "http-errors";

const createLoanByUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    if (!userId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }
    const data = req.validatedData;

    const userInfo = await User.findById(userId).lean();
    if (!userInfo) {
      throw createHttpError(400, MESSAGE.VALIDATION.NOT_FOUND);
    }

    const createdLoan = await Loan.create(data);

    const safeLoan = {
      id: createdLoan._id,
      UserName: userInfo.name,
      UserEmail: userInfo.email,
      loanAmount: createdLoan.loanAmount,
      termMonths: createdLoan.termMonths,
      purpose: createdLoan.purpose,
      monthlyIncome: createdLoan.monthlyIncome,
      guarantorName1: createdLoan.guarantorName1,
      guarantorName1Passport: createdLoan.guarantorName1Passport,
      guarantorName1Contact: createdLoan.guarantorName1Contact,
      guarantorName2: createdLoan.guarantorName2,
      guarantorName2Passport: createdLoan.guarantorName2Passport,
      guarantorName2Contact: createdLoan.guarantorName2Contact,
      phone: createdLoan.phone,
      status: createdLoan.status,
      createdAt: createdLoan.createdAt,
      updatedAt: createdLoan.updatedAt,
    };

    return sendResponse(res, 201, true, MESSAGE.CRUD.CREATE_SUCCESS, {
      Loan: safeLoan,
    });
  } catch (error) {
    next(error);
  }
};

const updateLoanByAdmin = async (req, res, next) => {
  try {
    const loanId = req.params.id;

    if (!loanId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const updatePayload = req.validatedData;

    const loan = await Loan.findById(loanId).lean();
    if (!loan) {
      throw createHttpError(400, MESSAGE.VALIDATION.NOT_FOUND);
    }

    // Update and return the new document, running validators
    const updatedLoan = await Loan.findByIdAndUpdate(loanId, updatePayload, {
      new: true,
      runValidators: true,
      context: "query", // helps some validators behave correctly on update
    }).lean();

    if (!updatedLoan) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: loan`);
    }

    const safeLoan = {
      id: updatedLoan._id,
      loanAmount: updatedLoan.loanAmount,
      termMonths: updatedLoan.termMonths,
      purpose: updatedLoan.purpose,
      monthlyIncome: updatedLoan.monthlyIncome,
      guarantorName1: updatedLoan.guarantorName1,
      guarantorName1Passport: updatedLoan.guarantorName1Passport,
      guarantorName1Contact: updatedLoan.guarantorName1Contact,
      guarantorName2: updatedLoan.guarantorName2,
      guarantorName2Passport: updatedLoan.guarantorName2Passport,
      guarantorName2Contact: updatedLoan.guarantorName2Contact,
      trackingTerms: updatedLoan.trackingTerms,
      phone: updatedLoan.phone,
      status: updatedLoan.status,
      createdAt: updatedLoan.createdAt,
      updatedAt: updatedLoan.updatedAt,
    };

    return sendResponse(res, 200, true, MESSAGE.CRUD.UPDATE_SUCCESS, {
      Loan: safeLoan,
    });
  } catch (error) {
    next(error);
  }
};

const acceptingLoanByAdmin = async (req, res, next) => {
  try {
    const loanId = req.params.id;
    const body = req.body;

    if (!loanId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }
    if (!body.isActive || !body.status) {
      throw createHttpError(
        400,
        `${MESSAGE.VALIDATION.MISSING_BODY} : isActive or status`
      );
    }

    const loanData = await Loan.findByIdAndUpdate(loanId, body, {
      new: true,
      runValidators: true,
    }).lean();

    if (!loanData) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: loan data`);
    }

    const safeLoan = {
      id: loanData._id,
      loanAmount: loanData.loanAmount,
      termMonths: loanData.termMonths,
      purpose: loanData.purpose,
      monthlyIncome: loanData.monthlyIncome,
      guarantorName1: loanData.guarantorName1,
      guarantorName1Passport: loanData.guarantorName1Passport,
      guarantorName1Contact: loanData.guarantorName1Contact,
      guarantorName2: loanData.guarantorName2,
      guarantorName2Passport: loanData.guarantorName2Passport,
      guarantorName2Contact: loanData.guarantorName2Contact,
      phone: loanData.phone,
      status: loanData.status,
      isActive: loanData.isActive,
      createdAt: loanData.createdAt,
      updatedAt: loanData.updatedAt,
    };

    return sendResponse(res, 200, true, MESSAGE.CRUD.UPDATE_SUCCESS, {
      safeLoan,
    });
  } catch (error) {
    next(error);
  }
};

const getLoanByUserId = async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const loans = await Loan.find({ applicant: userId }).lean();
    const totalLoans = await Loan.countDocuments({ applicant: userId }).lean();
    const totalApprovedLoans = await Loan.countDocuments({
      applicant: userId,
      status: { $ne: "Rejected" },
    }).lean();

    if (!loans) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Loan`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.FETCH_SUCCESS, {
      loans,
      totalLoans,
      totalApprovedLoans,
    });
  } catch (error) {
    // invalid ObjectId will also be caught here
    next(error);
  }
};

const getLoanByStatus = async (req, res, next) => {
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

    const loans = await Loan.find()
      .populate("applicant", "name")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // 3. Total count
    const totalLoans = await Loan.countDocuments();
    const totalRunningLoans = await Loan.countDocuments({ status: "Running" });
    const totalPages = Math.ceil(totalLoans / limit);

    // 4. Sanitize users
    const safeLoans = loans.map((loanData) => ({
      id: loanData._id,
      applicant: {
        id: loanData.applicant._id, // Applicant ID
        name: loanData.applicant.name, // Applicant Name
      },
      totalRunningLoans: totalRunningLoans,
      loanAmount: loanData.loanAmount,
      paidAmount: loanData.paidAmount,
      profitAmount: loanData.profitAmount,
      termMonths: loanData.termMonths,
      purpose: loanData.purpose,
      monthlyIncome: loanData.monthlyIncome,
      guarantorName1: loanData.guarantorName1,
      guarantorName1Passport: loanData.guarantorName1Passport,
      guarantorName1Contact: loanData.guarantorName1Contact,
      guarantorName2: loanData.guarantorName2,
      guarantorName2Passport: loanData.guarantorName2Passport,
      guarantorName2Contact: loanData.guarantorName2Contact,
      trackingTerms: loanData.trackingTerms,
      phone: loanData.phone,
      status: loanData.status,
      isActive: loanData.isActive,
      createdAt: loanData.createdAt,
      updatedAt: loanData.updatedAt,
    }));

    // 5. Response
    return sendResponse(res, 200, true, MESSAGE.AUTH.USER.FETCH_SUCCESS, {
      pagination: {
        currentPage: page,
        totalPages,
        totalLoans,
        limit,
      },
      loan: safeLoans,
    });
  } catch (error) {
    next(error);
  }
};

const deleteLoanById = async (req, res, next) => {
  try {
    const loanId = req.params.id;
    if (!loanId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }
    const deletedLoan = await Loan.findByIdAndDelete(loanId).lean();

    if (!deletedLoan) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Loan`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.DELETE_SUCCESS, {
      deletedLoan,
    });
  } catch (error) {
    // invalid ObjectId will also be caught here
    next(error);
  }
};

const deleteAdminLoanById = async (req, res, next) => {
  try {
    const loanId = req.params.id;
    if (!loanId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }
    const deletedLoan = await Loan.findByIdAndDelete(loanId).lean();

    if (!deletedLoan) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: Loan`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.DELETE_SUCCESS, {
      deletedLoan,
    });
  } catch (error) {
    // invalid ObjectId will also be caught here
    next(error);
  }
};

export {
  createLoanByUser,
  updateLoanByAdmin,
  acceptingLoanByAdmin,
  getLoanByUserId,
  getLoanByStatus,
  deleteLoanById,
  deleteAdminLoanById,
};
