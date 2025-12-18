import MESSAGE from "../constants/message.js";
import User from "../models/auth/userModel.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import createHttpError from "http-errors";
import { sendEmail } from "../hooks/sendMail.js";
import { config } from "../config/config.js";

const createPasswordResetToken = () => {
  // 32 bytes -> 64 hex chars
  const resetToken = crypto.randomBytes(32).toString("hex");

  // Hash to store in DB (sha256)
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  return { resetToken, hashedToken };
};

const forgotPasswordService = async (payload) => {
  try {
    const email = payload;
    // find user by email (emails are unique)
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      throw createHttpError(409, `This email is not registered.`);
    }

    // Generate token & hashed token
    const { resetToken, hashedToken } = createPasswordResetToken();

    // Expiry: e.g., 1 hour
    const expires = Date.now() + parseInt("60", 10) * 60 * 1000;

    // Store hashed token & expiry on user
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(expires);
    // Optionally reset attempts counter
    user.passwordResetAttempts = 0;

    // Save without running full validation (in case required fields missing on partial docs)
    await user.save({ validateBeforeSave: false });

    // Build reset URL (frontend endpoint that accepts token)
    // e.g. https://yourapp.com/reset-password?token=XXXX&email=abc@...
    const frontendBase = `${config.frontend_url}`;
    const resetUrl = `${frontendBase}/reset-password?token=${resetToken}&email=${encodeURIComponent(
      user.email
    )}`;

    // Email content (professional, short)
    const subject = "Password reset request";
    const text = `Dear ${user.name},
  
  We received a request to reset the password for your account (${
    user.email
  }). Please use the link below to set a new password. The link is valid for ${60} minutes.
  
  ${resetUrl}
  
  If you did not request this, please ignore this email — no changes will be made.
  
  Best regards,
  Support Team`;

    const html = `
        <p>Dear <strong>${user.name}</strong>,</p>
        <p>We received a request to reset the password for your account (<strong>${
          user.email
        }</strong>).</p>
        <p>Please click the link below to set a new password. This link will expire in <strong>${60} minutes</strong>.</p>
        <p><a href="${resetUrl}">Reset your password</a></p>
        <p>If you did not request this, you can safely ignore this email — your account is still secure.</p>
        <p>Best regards,<br/>Support Team</p>
      `;

    // Send email (fire-and-forget pattern: if email fails, we might want to roll back token — here we try/catch)
    try {
      await sendEmail({
        to: user.email,
        subject,
        text,
        html,
      });
    } catch (emailErr) {
      // If email failed, clear token fields to avoid leaving a valid token lying around
      user.resetPasswordToken = null;
      user.resetPasswordExpires = null;
      await user.save({ validateBeforeSave: false });
      throw createHttpError(400, emailErr);
    }

    return user;
  } catch (error) {
    throw createHttpError(400, error);
  }
};

const resetPasswordService = async ({ token, email, password }) => {
  try {
    if (typeof password !== "string" || password.length < 8) {
      throw createHttpError(400, MESSAGE.VALIDATION.INVALID_PASSWORD);
    }

    // Hash incoming token to compare to stored hashed token
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    // Find user with matching reset token and not expired
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if (!user) {
      throw createHttpError(400, MESSAGE.VALIDATION.NOT_FOUND);
    }

    // All good — set new hashed password
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;

    // Clear reset fields and set passwordChangedAt
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.passwordChangedAt = new Date();

    // Optionally reset attempts
    user.passwordResetAttempts = user.passwordResetAttempts + 1;

    await user.save();

    // Optionally: send confirmation email
    try {
      await sendEmail({
        to: user.email,
        subject: "Your password has been changed",
        text: `Dear ${user.name},
  
  Your password was successfully changed. If you did not perform this action, please contact support immediately.`,

        html: `<p>Dear <strong>${user.name}</strong>,</p>
          <p>Your password was successfully changed. If you did not perform this action, please contact support immediately.</p>
          <p>Best regards,<br/>Support Team</p>`,
      });
    } catch (err) {
      throw createHttpError(400, err);
    }

    return user;
  } catch (error) {
    throw createHttpError(400, error);
  }
};

export { forgotPasswordService, resetPasswordService };
