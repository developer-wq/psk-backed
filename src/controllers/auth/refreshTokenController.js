import createHttpError from "http-errors";
import { generateAccessToken, verifyRefreshToken } from "../../utils/generateToken.js";
import Admin from "../../models/auth/adminModel.js";
import User from "../../models/auth/userModel.js";


const refreshTokenController = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      throw createHttpError(401, "Refresh Token missing !!");
    }

    // VERIFY TOKEN AND CHECK ITS ROLE. (USER, ADMIN);
    const decode = await verifyRefreshToken(token);
    const { id, role } = decode;
    
    let account;

    // 3. Check DB based on role
    if (role === "admin") {
      account = await Admin.findById(id);
      if (!account || account.refreshToken !== token) {
        throw createHttpError(401, "Invalid admin refresh token");
      }
    } else if (role === "user") {
      account = await User.findById(id);
      if (!account || account.refreshToken !== token) {
        throw createHttpError(401, "Invalid user refresh token");
      }
    } else {
      throw createHttpError(401, "Unknown role");
    }

    // 4. Generate new Access Token
    const newAccessToken = generateAccessToken(id, role);

    // 5. Return new access token
    return res.status(200).json({
      success: true,
      message: "Access token refreshed",
      accessToken: newAccessToken,
      // refreshToken:token,
      role,
    });
  } catch (error) {
    next(error);
  }
};

export default refreshTokenController;
