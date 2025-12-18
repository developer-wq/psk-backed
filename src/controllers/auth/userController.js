// USER CONTROLLER, AUTH, CRUD.  SIGNIN SIGNUP.
import MESSAGE from "../../constants/message.js";
import sendResponse from "../../utils/sendResponse.js";
import {
  loginUserService,
  registerUserService,
} from "../../services/authService.js";
import User from "../../models/auth/userModel.js";
import createHttpError from "http-errors";
import { sendEmail } from "../../hooks/sendMail.js";
import { generatePassword } from "../../utils/passwordGenerator.js";
import bcrypt from "bcryptjs";
import { config } from "../../config/config.js";
import {
  forgotPasswordService,
  resetPasswordService,
} from "../../services/userPasswordService.js";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "../../config/cloudinary.js";
import { deleteLocalFile } from "../../utils/deleteLocalFile.js";
import { makePskId } from "../../utils/pskId.js";

// SIGNUP
const userRegistration = async (req, res, next) => {
  try {
    // console.log(req.file);
    // 1. Validate input
    const userData = req.validatedData;

    // 2. Create user
    const user = await registerUserService(userData);
    // console.log(user);

    // 3. Sanitize sensitive fields before sending response
    const safeUser = {
      id: user._id,
      profileImage: user.profileImage,
      profileImagePublicId: user.profileImagePublicId,
      name: user.name,
      sex: user.sex,
      birthDate: user.birthDate,
      fatherOrHusbandName: user.fatherOrHusbandName,
      motherName: user.motherName,
      inKuwaitFromYear: user.inKuwaitFromYear,
      visaArticle: user.visaArticle,
      presentStatusInKuwait: user.presentStatusInKuwait,
      kwtMobileNumber: user.kwtMobileNumber,
      email: user.email,
      iAgree: user.iAgree,
      currentDate: user.currentDate,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    // 4. Send response (flat JSON)
    return sendResponse(res, 201, true, MESSAGE.AUTH.USER.SIGNUP_SUCCESS, {
      user: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

// SIGNIN.
const userLogin = async (req, res, next) => {
  try {
    const user = req.validatedData;

    const myUser = await loginUserService(user);

    // set refresh token cookie here
    res.cookie("refreshToken", myUser.refreshToken, {
      httpOnly: true,
      secure: config.cookie_secure,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // console.log(myUser);

    sendResponse(res, 200, true, MESSAGE.AUTH.USER.LOGIN_SUCCESS, {
      user: {
        accessToken: myUser.accessToken,
        data: myUser.data,
      },
    });
  } catch (error) {
    next(error);
  }
};

// USER SIGNOUT/LOGOUT.
const userLogout = async (req, res, next) => {
  try {
    const { id, role } = req.user;
    // console.log(role);
    if (role !== "user") {
      throw createHttpError(403, MESSAGE.AUTH.USER.USER_ONLY);
    }

    const user = await User.findById(id);
    user.refreshToken = null;
    user.refreshTokenExpiry = null;
    user.isAuthenticate = false;
    await user.save();

    sendResponse(res, 200, true, MESSAGE.AUTH.USER.LOGOUT_SUCCESS);
  } catch (error) {
    next(error);
  }
};

// GET ALL USERS.
const getAllUsers = async (req, res, next) => {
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
    const users = await User.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // console.log("users", users);

    // 3. Total count
    const totalUsers = await User.countDocuments();
    const totalPages = Math.ceil(totalUsers / limit);

    // 4. Sanitize users
    const safeUsers = users.map((user) => ({
      id: user._id,
      profileImage: user.profileImage,
      profileImagePublicId: user.profileImagePublicId,
      name: user.name,
      pskId: user.pskId,
      sex: user.sex,
      birthDate: user.birthDate,
      fatherOrHusbandName: user.fatherOrHusbandName,
      motherName: user.motherName,
      inKuwaitFromYear: user.inKuwaitFromYear,
      visaArticle: user.visaArticle,
      presentStatusInKuwait: user.presentStatusInKuwait,
      kwtMobileNumber: user.kwtMobileNumber,
      whatsappNumber: user.whatsappNumber,
      email: user.email,
      chokla: user.chokla,
      gaav: user.gaav,
      gotra: user.gotra,
      atak: user.atak,
      bloodGroup: user.bloodGroup,
      place: user.place,
      iAgree: user.iAgree,
      isActive: user.isActive,
      signature: user.signature,
      currentDate: user.currentDate,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));

    // 5. Response
    return sendResponse(res, 200, true, MESSAGE.AUTH.USER.FETCH_SUCCESS, {
      pagination: {
        currentPage: page,
        totalPages,
        totalUsers,
        limit,
      },
      users: safeUsers,
    });
  } catch (error) {
    next(error);
  }
};

// activate user by admin only.
const activateUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    let generatedPassword = "";
    let hashedPassword = "";
    console.log("isActive ka data ::", isActive);
    // Validate user ID
    if (!id) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    // Validate isActive (allow false)
    if (isActive === undefined) throw createHttpError(400, "Missing isActive");

    // Generate and hash password (only if activating)
    if (isActive === true) {
      generatedPassword = generatePassword();
      hashedPassword = await bcrypt.hash(generatedPassword, 10);
    }

    // FIXED: Safe update data
    const updateData = {
      isActive,
    };

    if (isActive === true) {
      updateData.password = hashedPassword;
    }

    if (updateData.pskId == null) {
      const data = await User.findById(id).lean();
      const member = await User.countDocuments();

      const psk_id = makePskId(data.chokla, data.gaav, member);

      if (psk_id) {
        updateData.pskId = psk_id;
      }
    }

    // Update user
    const userData = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .select("+password")
      .lean();

    if (!userData) {
      throw createHttpError(400, "User not found");
    }

    // Send email only if activating
    if (isActive === true) {
      await sendEmail({
        to: userData.email,
        subject: `Welcome to Our Community, ${userData.name}!`,
        text: `Dear ${userData.name},

Welcome to our community! Your account has been successfully created.

You can log in using the credentials below:

Email: ${userData.email}
Password: ${generatedPassword}

For security purposes, we recommend changing your password after your first login.

Warm regards,
The Support Team`,
        html: `
        <p>Dear <strong>${userData.name}</strong>,</p>
        <p>Welcome to our community! Your account has been successfully created.</p>

        <p><strong>Here are your login credentials:</strong></p>
        <ul>
          <li><strong>Email:</strong> ${userData.email}</li>
          <li><strong>Password:</strong> ${generatedPassword}</li>
        </ul>

        <p style="color:#d9534f"><em>Please change your password after logging in for security reasons.</em></p>

        <p>Warm regards,<br><strong>The Support Team</strong></p>
        `,
      });
    }

    // Prepare safe user object
    const safeUsers = {
      id: userData._id,
      profileImage: userData.profileImage,
      profileImagePublicId: userData.profileImagePublicId,
      name: userData.name,
      sex: userData.sex,
      birthDate: userData.birthDate,
      fatherOrHusbandName: userData.fatherOrHusbandName,
      motherName: userData.motherName,
      inKuwaitFromYear: userData.inKuwaitFromYear,
      visaArticle: userData.visaArticle,
      presentStatusInKuwait: userData.presentStatusInKuwait,
      kwtMobileNumber: userData.kwtMobileNumber,
      whatsappNumber: userData.whatsappNumber,
      email: userData.email,
      iAgree: userData.iAgree,
      isActive: userData.isActive,
      currentDate: userData.currentDate,
      createdAt: userData.createdAt,
      updatedAt: userData.updatedAt,
    };

    // Conditional message based on isActive
    const message = isActive
      ? "User Activated Successfully!!"
      : "User Deactivated Successfully!!";

    return sendResponse(res, 200, true, message, { safeUsers });
  } catch (error) {
    next(error);
  }
};

// FORGOT PASSWORD.
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw createHttpError(409, MESSAGE.VALIDATION.MISSING_BODY);
    }

    await forgotPasswordService(email);

    return sendResponse(
      res,
      200,
      true,
      "A password reset link has been sent to your email."
    );
  } catch (err) {
    next(err);
  }
};

// RESET PASSWORD.
const resetPassword = async (req, res, next) => {
  try {
    const payload = req.body;

    if (!payload.email || !payload.token || !payload.password) {
      throw createHttpError(409, MESSAGE.VALIDATION.MISSING_BODY);
    }

    await resetPasswordService(payload);

    return sendResponse(
      res,
      200,
      true,
      "Your password has been changed successfully."
    );
  } catch (err) {
    next(err);
  }
};

// GET USER BY ID.
const getUserById = async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const user = await User.findById(userId).lean();
    // 3. Total count
    const totalUsers = await User.countDocuments();

    if (!user) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: user`);
    }

    // console.log(user);

    const safeUsers = {
      id: user._id,
      profileImage: user.profileImage,
      profileImagePublicId: user.profileImagePublicId,
      name: user.name,
      pskId: user.pskId,
      sex: user.sex,
      birthDate: user.birthDate,
      fatherOrHusbandName: user.fatherOrHusbandName,
      motherName: user.motherName,
      inKuwaitFromYear: user.inKuwaitFromYear,
      visaArticle: user.visaArticle,
      atak: user.atak,
      gotra: user.gotra,
      chokla: user.chokla,
      gaav: user.pskId,
      bloodGroup: user.bloodGroup,
      presentStatusInKuwait: user.presentStatusInKuwait,
      kwtMobileNumber: user.kwtMobileNumber,
      whatsappNumber: user.whatsappNumber,
      email: user.email,
      signature: user.signature,
      place: user.place,
      iAgree: user.iAgree,
      isActive: user.isActive,
      currentDate: user.currentDate,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      totalUsers,
    };

    return sendResponse(res, 200, true, MESSAGE.CRUD.FETCH_SUCCESS, {
      user: safeUsers,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE USER BY ID
const updateUserById = async (req, res, next) => {
  let cloudinaryUploadedPublicId = null; // store for rollback

  try {
    const userId = req.params.id;
    if (!userId) throw createHttpError(401, "User ID is required");

    const updatePayload = req.validatedData || {};

    console.log("profileImage ::", updatePayload.profileImage);

    // Handle new profile image if uploaded
    if (req.file) {
      const existingUser = await User.findById(userId).lean();

      // Delete old Cloudinary image first
      if (existingUser?.profileImagePublicId) {
        await deleteFromCloudinary(existingUser.profileImagePublicId);
      }

      const { path, originalname, mimetype } = req.file;
      const ext = mimetype?.split("/")[1];

      // Upload to Cloudinary
      const uploadResult = await uploadToCloudinary(
        path,
        "user_profiles",
        originalname,
        ext
      );

      updatePayload.profileImage = uploadResult.secure_url;
      updatePayload.profileImagePublicId = uploadResult.public_id;

      // store for rollback
      cloudinaryUploadedPublicId = uploadResult.public_id;

      // remove local file
      deleteLocalFile(path);
    }

    // Remove empty fields
    const filteredPayload = {};
    for (const key in updatePayload) {
      if (
        updatePayload[key] !== undefined &&
        updatePayload[key] !== null &&
        updatePayload[key] !== ""
      ) {
        filteredPayload[key] = updatePayload[key];
      }
    }

    // Update database
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: filteredPayload },
      { new: true, runValidators: true, context: "query" }
    ).lean();

    if (!updatedUser) {
      throw createHttpError(404, "User not found");
    }

    // return sanitized user
    const safeUser = { ...updatedUser, id: updatedUser._id };

    return sendResponse(res, 200, true, "User Profile Updated!", {
      updatedUser: safeUser,
    });
  } catch (err) {
    console.error("Update User Error:", err);

    // ROLLBACK NEW UPLOADED IMAGE (if DB update failed)
    if (cloudinaryUploadedPublicId) {
      try {
        await deleteFromCloudinary(cloudinaryUploadedPublicId);
        console.log("Rollback: Deleted newly uploaded cloudinary image");
      } catch (rollbackErr) {
        console.error("Rollback Failed:", rollbackErr);
      }
    }

    next(err);
  }
};

const deleteUserById = async (req, res, next) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      throw createHttpError(400, MESSAGE.VALIDATION.MISSING_ID);
    }

    const existingUser = await User.findById(userId).lean();

    if (!existingUser) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: User`);
    }
    // Delete old Cloudinary image first
    if (existingUser?.profileImage) {
      await deleteFromCloudinary(existingUser?.profileImagePublicId);
    }

    // Attempt to delete the event
    const deletedUser = await User.findByIdAndDelete(userId).lean();

    if (deletedUser) {
      await sendEmail({
        to: existingUser.email,
        subject: `Your Account Rejected/Deleted by Admin - Please Register Again`,
        text: `
        Hello ${existingUser.name},
        
        Your account has been rejected/deleted by an administrator due to:
        - Application rejection or
        - Account removal
        
        You can register again at any time using the same email address (${existingUser.email}) to reapply or create a new account.
        
        Thank you,  
        PSK Admin Team
        `,
      });
    }

    if (!deletedUser) {
      throw createHttpError(400, `${MESSAGE.VALIDATION.NOT_FOUND}: User`);
    }

    return sendResponse(res, 200, true, MESSAGE.CRUD.DELETE_SUCCESS, {
      user: deletedUser,
    });
  } catch (error) {
    // invalid ObjectId (CastError) or other DB errors will be forwarded
    next(error);
  }
};

export {
  userRegistration,
  userLogin,
  userLogout,
  getAllUsers,
  activateUserById,
  forgotPassword,
  resetPassword,
  getUserById,
  updateUserById,
  deleteUserById,
};
