const whatsappNumber = /^\+?\d{7,15}$/;
const ALLOWED_SEX = ["male", "female", "other"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{}|\\,.?:]).{8,}$/;
const KUWAIT_MOBILE_REGEX = /^[569]\d{7}$/;
const WHATSAPP_REGEX = /^\d{8,15}$/;
const BIRTH_YEAR_MIN = 1900;
const IN_KUWAIT_FROM_YEAR_MIN = 1950;

export {
  whatsappNumber,
  ALLOWED_SEX,
  EMAIL_REGEX,
  STRONG_PASSWORD_REGEX,
  KUWAIT_MOBILE_REGEX,
  WHATSAPP_REGEX,
  BIRTH_YEAR_MIN,
  IN_KUWAIT_FROM_YEAR_MIN,
};
