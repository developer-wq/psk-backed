import createHttpError from "http-errors";
import Admin from "../../models/auth/adminModel.js";
import bcrypt from "bcryptjs";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/generateToken.js";
import sendResponse from "../../utils/sendResponse.js";
import MESSAGE from "../../constants/message.js";
import { config } from "../../config/config.js";

// ADMIN LOGIN
const adminLogin = async (req, res, next) => {
  try {
    // 1. validate.
    const data = req.validateDate;

    // 2. verify the email
    const adminExists = await Admin.findOne({ email: data.email }).select(
      "+password"
    );

    if (!adminExists) {
      throw createHttpError(400, MESSAGE.AUTH.ADMIN.EMAIL_INVALID);
    }

    // 3. match password
    const passwordMatch = await bcrypt.compare(
      data.password,
      adminExists.password
    );
    if (!passwordMatch) {
      throw createHttpError(400, MESSAGE.AUTH.ADMIN.PASSWORD_INVALID);
    }

    // 4. Generate Tokens.
    const refreshToken = generateRefreshToken(adminExists._id, "admin");
    const accessToken = generateAccessToken(adminExists._id, "admin");

    // 5. store refresh token in DB.
    adminExists.refreshToken = refreshToken;
    adminExists.refreshTokenExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
    adminExists.isAuthenticate = true;
    await adminExists.save();

    // 6. Set Refresh Token Cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: config.cookie_secure,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // console.log(adminExists);

    const payload = {
      accessToken,
      // refreshToken,
      data: {
        id: adminExists._id,
        name: adminExists.name,
        email: adminExists.email,
        isActive: adminExists.isActive,
        isAuthenticate: adminExists.isAuthenticate,
      },
    };

    // 7. response send.
    sendResponse(res, 200, true, MESSAGE.AUTH.ADMIN.LOGIN_SUCCESS, {
      admin: payload,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN LOGOUT.
const adminLogout = async (req, res, next) => {
  try {
    const { id, role } = req.admin;

    if (role !== "admin") {
      throw createHttpError(403, MESSAGE.AUTH.ADMIN.ADMIN_ONLY);
    }

    const admin = await Admin.findById(id);
    admin.refreshToken = null;
    admin.refreshTokenExpiry = null;
    admin.isAuthenticate = false;
    await admin.save();

    sendResponse(res, 200, true, MESSAGE.AUTH.ADMIN.LOGOUT_SUCCESS);
  } catch (error) {
    next(error);
  }
};

// GET ADMIN BY ID.
const getAdminById = async (req, res, next) => {
  try {
    const adminId = req.params.id;
    if (!adminId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const admin = await Admin.findById(adminId).lean();

    if (!admin) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: admin`);
    }

    const safeAdmin = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: "Admin",
      createdAt: admin.createdAt,
      updatedAt: admin.updatedAt,
    };

    return sendResponse(res, 200, true, MESSAGE.CRUD.FETCH_SUCCESS, {
      admin: safeAdmin,
    });
  } catch (error) {
    next(error);
  }
};

export { adminLogin, adminLogout, getAdminById };
