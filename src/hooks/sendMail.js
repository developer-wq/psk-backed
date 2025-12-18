import { config } from "../config/config.js";
import nodemailer from "nodemailer";
import createHttpError from "http-errors";

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;

  const port = config.EMAIL_PORT ? parseInt(config.EMAIL_PORT, 10) : 587;

  const auth =
    config.EMAIL_USER && config.EMAIL_PASSWORD
      ? { user: config.EMAIL_USER, pass: config.EMAIL_PASSWORD }
      : undefined;

  transporter = nodemailer.createTransport({
    host: config.EMAIL_HOST,
    port,
    auth,
  });

  return transporter;
};

export async function verifyTransporter() {
  const t = getTransporter();
  try {
    await t.verify();
    return true;
  } catch (err) {
    console.error("SMTP verification failed:", err.message || err);
    throw err;
  }
}

const sendEmail = async ({ to, subject, text, html, attachments }) => {
  if (!to) throw new createHttpError(400, "sendEmail: `to` is required");
  if (!subject)
    throw new createHttpError(400, "sendEmail: `subject` is required");
  if (!text && !html)
    throw new createHttpError(
      400,
      "sendEmail: either `text` or `html` is required"
    );

  const t = getTransporter();

  const mailOptions = {
    from: config.EMAIL_FROM || `"No Reply" <no-reply@example.com>`,
    to,
    subject,
    text,
    html,
    attachments,
  };

  try {
    const info = await t.sendMail(mailOptions);
    return info;
  } catch (err) {
    throw createHttpError(400, err);
  }
};

// Default export for convenience
export { sendEmail, getTransporter };
