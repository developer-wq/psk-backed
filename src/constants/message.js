const MESSAGE = Object.freeze({
  SERVER: {
    APP_NAME: "PANCHAL SAMAJ COMMUNITY BACKEND",
    STARTUP: "Server started successfully.",
    RUNNING: "Server is running.",
    ERROR: "Server encountered an error.",
    SHUTDOWN: "Server is shutting down.",
    PORT_IN_USE: "Port is already in use.",
    INVALID_ENV: "Invalid or missing environment variables.",
  },

  DB: {
    CONNECTED: "Database connected successfully.",
    DISCONNECTED: "Database disconnected.",
    ERROR: "Database connection error.",
    TERMINATED: "Database connection closed.",
    TIMEOUT: "Database connection timed out.",
    DUPLICATE_KEY: "Duplicate key found.",
    VALIDATION_FAILED: "Database validation failed.",
    RECORD_NOT_FOUND: "Record not found.",
    CONNECTION_RETRY: "Retrying database connection...",
    ONLY_ONE_DOCUMENT_ALLOWED: "Only one document is allowed.",
  },

  CRUD: {
    CREATE_SUCCESS: "Record created.",
    CREATE_FAILED: "Failed to create record.",
    UPDATE_SUCCESS: "Record updated.",
    UPDATE_FAILED: "Failed to update record.",
    DELETE_SUCCESS: "Record deleted.",
    DELETE_FAILED: "Failed to delete record.",
    FETCH_SUCCESS: "Records retrieved.",
    FETCH_FAILED: "Failed to retrieve records.",
    SAVE_SUCCESS: "Saved successfully.",
    SAVE_FAILED: "Save failed.",
    DUPLICATE_ENTRY: "Duplicate entry.",
    RECORD_NOT_FOUND: "Record not found.",
    BULK_UPLOAD_SUCCESS: "Bulk upload successful.",
    BULK_UPLOAD_FAILED: "Bulk upload failed.",
    STATUS_CHANGED: "Status updated.",
    STATUS_CHANGE_FAILED: "Failed to update status.",
    // CONTACT.
    CONTACT_UPDATE_SUCCESS: "The contact has been updated successfully.",
    CONTACT_CREATE_SUCCESS: "A new contact has been created successfully.",
    CONTACT_NOT_FOUND: "No contacts found.",
    CONTACT_FETCH_SUCCESS: "Contact retrieved successfully.",
  },

  // ===================== AUTH MESSAGES =====================
  AUTH: {
    // ----- ADMIN AUTH -----
    ADMIN: {
      ADMIN_ONLY: "Admin Only",
      LOGIN_SUCCESS: "Admin logged in successfully.",
      LOGOUT_SUCCESS: "Admin logged out successfully.",
      EMAIL_INVALID: "Invalid admin email.",
      PASSWORD_INVALID: "Invalid admin password.",
      ADMIN_EXISTS: "This email is already registered as admin!.",
      ADMIN_CREATED: "Admin created successfully.",
      ADMIN_NOT_FOUND: "Admin not found.",
      UNAUTHORIZED: "Unauthorized admin access.",
      ACCESS_DENIED: "Admin access denied.",
      ACTION_RESTRICTED: "Admin action restricted.",
      ADMIN_ALLOWED: "Maximum 2 admins allowed. Creation blocked.",
    },

    // ----- USER AUTH -----
    USER: {
      USER_ONLY: "User Only",
      SIGNUP_SUCCESS: "User registered successfully.",
      LOGIN_SUCCESS: "User logged in successfully.",
      LOGOUT_SUCCESS: "User logged out successfully.",
      LOGIN_FAILED: "User login failed.",
      USER_EXISTS: "User already exists.",
      USER_CREATED: "User created successfully.",
      USER_NOT_FOUND: "User not found.",
      EMAIL_INVALID: "Invalid user email.",
      PASSWORD_INVALID: "Invalid user password.",
      ACCESS_DENIED: "User access denied.",
      PASSWORD_MISMATCH: "Passwords do not match.",
      INVALID_PASSWORD: "Invalid password.",
      UNAUTHORIZED: "Unauthorized user access.",
      FORBIDDEN: "Access forbidden.",
    },

    // ----- TOKEN / SESSION AUTH -----
    TOKEN: {
      // Access Tokens
      ACCESS_TOKEN_MISSING: "Access token is missing.",
      ACCESS_TOKEN_INVALID: "Access token is invalid.",
      ACCESS_TOKEN_EXPIRED: "Access token has expired.",
      ACCESS_TOKEN_REFRESHED: "Access token has been refreshed.",
      ACCESS_TOKEN_UNAUTHORIZED: "Unauthorized access or session has expired.",

      // Refresh Tokens
      REFRESH_TOKEN_MISSING: "Refresh token is missing.",
      REFRESH_TOKEN_INVALID: "Refresh token is invalid or expired.",
      REFRESH_TOKEN_EXPIRED: "Refresh token has expired.",
      REFRESH_TOKEN_MISMATCH: "Refresh token does not match our records.",
      REFRESH_TOKEN_ISSUED: "A new refresh token has been issued.",
      REFRESH_TOKEN_VERIFICATION_FAILED: "Failed to verify refresh token.",
    },
  },

  // ===================== VALIDATION ERRORS =====================
  VALIDATION: {
    REQUIRED_FIELD: "This field is required.",
    INVALID_EMAIL: "Please enter a valid email address.",
    INVALID_PASSWORD: "Password format is invalid.",
    PASSWORD_TOO_SHORT: "Password must be at least 6 characters long.",
    INVALID_USERNAME: "Please enter a valid username.",
    INVALID_PHONE: "Please enter a valid phone number.",
    INVALID_DATE: "Please provide a valid date.",
    INVALID_NUMBER: "Please enter a valid number.",
    INVALID_ID: "Invalid ID format.",
    INVALID_ROLE: "Invalid role specified.",
    INVALID_STATUS: "Invalid status value.",
    FIELD_TOO_LONG: "Input exceeds the maximum allowed length.",
    FIELD_TOO_SHORT: "Input is shorter than the minimum required length.",
    INVALID_FILE_TYPE: "Unsupported file type.",
    FILE_TOO_LARGE: "Uploaded file size exceeds the allowed limit.",
    INVALID_OTP: "Invalid or expired OTP.",
    INVALID_YEAR: "Enter a valid year.",
    AT_LEAST_ONE_CONTACT: "At least one contact method must be provided.",
    MISSING_BODY: "Request body cannot be empty.",
    MISSING_ID: "An ID value is required.",
    NOT_FOUND: "Data not found",
    // Contact
    CONTACT_MISSING_ID: "Contact ID is required to perform this operation.",
    CONTACT_INVALID_ID: "The provided Contact ID is invalid.",
    CONTACT_NOT_FOUND: "No contact found with the specified ID.",
    CONTACT_CREATION_TIME_CHECKING: "No valid data provided to create a contact." 
  },
});

export default MESSAGE;
