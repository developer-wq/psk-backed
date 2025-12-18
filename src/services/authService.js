// services/authService.js
import User from "../models/auth/userModel.js";
import createHttpError from "http-errors";
import MESSAGE from "../constants/message.js";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../config/cloudinary.js";
import { deleteLocalFile } from "../utils/deleteLocalFile.js";
import bcrypt from "bcryptjs";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";

// SIGNUP USER SERVICE.
const registerUserService = async (payload) => {
  let cloudinaryResult = null;

  try {
    const existingUser = await User.findOne({ email: payload.email });
    if (existingUser) throw createHttpError(409, MESSAGE.AUTH.USER.USER_EXISTS);

    if (payload.profileImage) {
      const { path, filename, mimetype } = payload.profileImage;

      cloudinaryResult = await uploadToCloudinary(
        path,
        "user_profiles",
        filename,
        mimetype.split("/")[1] // extract 'png' from 'image/png'
      );
    }

    const newUser = await User.create({
      ...payload,
      profileImage: cloudinaryResult?.secure_url || null,
      profileImagePublicId: cloudinaryResult?.public_id || null,
    });

    const safeUser = newUser.toObject();

    return safeUser;
  } catch (error) {
    // Rollback Cloudinary if uploaded
    if (cloudinaryResult?.public_id) {
      await deleteFromCloudinary(cloudinaryResult.public_id);
    }
    throw error;
  } finally {
    // Always delete local file if present
    if (payload.profileImage) deleteLocalFile(payload?.profileImage?.path);
  }
};

// LOGIN USER SERVICE.
const loginUserService = async (payload) => {
  try {
    const { email, password } = payload;

    const getUser = await User.findOne({ email: email.toLowerCase() })
      .select("+password");

    if (!getUser) {
      throw createHttpError(401, "This user does not exist");
    }

    // Check if user is active
    if (getUser.isActive === false) {
      throw createHttpError(
        403, 
        "Your account is deactivated. Please contact the community admin team."
      );
    }

    // Check password
    const passwordMatch = await bcrypt.compare(password, getUser.password);
    if (!passwordMatch) {
      throw createHttpError(400, "Invalid password");
    }

    // Generate tokens
    const refreshToken = generateRefreshToken(getUser._id, "user");
    const accessToken = generateAccessToken(getUser._id, "user");

    // Save refresh token & update status
    getUser.refreshToken = refreshToken;
    getUser.refreshTokenExpiry = Date.now() + 7 * 24 * 60 * 60 * 1000;
    getUser.isAuthenticate = true;
    await getUser.save();

    // console.log(getUser);

    return {
      accessToken,
      refreshToken,
      data: {
        id: getUser._id,
        name: getUser.name,
        email: getUser.email,
        isActive: getUser.isActive,
        isAuthenticate: getUser.isAuthenticate,
      },
    };
  } catch (error) {
    throw error;
  }
};


export { registerUserService, loginUserService };
