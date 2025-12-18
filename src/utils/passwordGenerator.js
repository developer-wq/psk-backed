import crypto from "crypto";

/**
 * Generate a cryptographically secure, complex password.
 * @param {number} length - Desired password length (default: 12)
 * @returns {string} Secure random password
 */
export const generatePassword = (length = 12) => {
  if (length < 8) {
    throw new Error("Password length should be at least 8 characters for security.");
  }

  // Define character groups for guaranteed diversity
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const digits = "0123456789";
  const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  const allChars = upper + lower + digits + symbols;

  // Helper function to get a secure random character
  const randomChar = (charset) => {
    const byte = crypto.randomBytes(1)[0];
    return charset[byte % charset.length];
  };

  // Ensure at least one from each category
  const required = [
    randomChar(upper),
    randomChar(lower),
    randomChar(digits),
    randomChar(symbols),
  ];

  // Fill the rest of the password
  const remaining = Array.from({ length: length - required.length }, () =>
    randomChar(allChars)
  );

  // Combine and shuffle for unpredictability
  const combined = [...required, ...remaining];
  for (let i = combined.length - 1; i > 0; i--) {
    const j = crypto.randomBytes(1)[0] % (i + 1);
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }

  return combined.join("");
};
