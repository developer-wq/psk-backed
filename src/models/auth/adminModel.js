import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false, // secure password.
    },

    // Refresh token (optional but useful)
    refreshToken: { type: String, default: null },
    refreshTokenExpiry: { type: Date, default: null },

    // FORGOT PASSWORD
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },

    // When password changed → old tokens invalid
    passwordChangedAt: { type: Date },

    // Admin active hai ya nahi
    isActive: { type: Boolean, default: true },
    isAuthenticate: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// PRE-SAVE: Only allow max 2 admins
adminSchema.pre("save", async function (next) {
  if (!this.isNew) return next();

  const count = await mongoose.model("Admin").countDocuments();

  if (count >= 2) {
    return next(new Error("Maximum 2 admins allowed."));
  }

  next();
});

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;
