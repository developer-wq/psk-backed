import readline from "readline";
import bcrypt from "bcryptjs";
import Admin from "../models/auth/adminModel.js";
import connectDB from "../config/dbConfig.js";
import MESSAGE from "../constants/message.js";

const SALT_ROUNDS = 10;

// Secure Password Input (Masking)
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// ASK Question function.
const askQuestion = (query, mask = false) => {
  return new Promise((resolve) => {
    if (!mask) return rl.question(query, resolve);

    process.stdout.write(query);
    let input = "";

    const onData = (char) => {
      char = char + "";
      if (char === "\n" || char === "\r") {
        process.stdin.removeListener("data", onData);
        process.stdout.write("\n");
        resolve(input);
      } else {
        process.stdout.write("*");
        input += char;
      }
    };

    process.stdin.on("data", onData);
  });
};

//  Main function
const createAdmin = async () => {
  await connectDB();

  try {
    const count = await Admin.countDocuments();
    if (count >= 2) {
      console.log(MESSAGE.AUTH.ADMIN.ADMIN_ALLOWED);
      process.exit(0);
    }

    let name = await askQuestion("Enter name: ");
    let email = await askQuestion("Enter email: ");
    let password = await askQuestion("Enter password: ", true); // masked

    name = name.trim();
    email = email.trim();

    // 1. Email format check validation.
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log(MESSAGE.VALIDATION.INVALID_EMAIL);
      process.exit(0);
    }

    // 2. Check if email already exists.
    const exists = await Admin.findOne({ email });
    if (exists) {
      console.log(MESSAGE.AUTH.ADMIN.ADMIN_EXISTS);
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const admin = await Admin.create({
      name,
      email,
      password: hashedPassword,
    });

    console.log(MESSAGE.AUTH.ADMIN.ADMIN_CREATED);
    console.log(`ID: ${admin._id}`);
    console.log(`Email: ${admin.email}`);

  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    rl.close();
    process.exit(0);
  }
};

createAdmin();

// npm run create-admin.
