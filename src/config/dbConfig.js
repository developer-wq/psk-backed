// config/dbConfig.ts
import mongoose from "mongoose";
import { config } from "./config.js";
import MESSAGE from "../constants/message.js";

const connectDB = async () => {
  try {
    mongoose.connection.on("connected", () => {
      console.log(MESSAGE.DB.CONNECTED);
    });

    mongoose.connection.on("error", (error) => {
      console.error(MESSAGE.DB.ERROR, error);
    });

    mongoose.connection.on("disconnected", () => {
      console.log(MESSAGE.DB.DISCONNECTED);
    });

    process.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log(MESSAGE.DB.TERMINATED);
      process.exit(0);
    });

    await mongoose.connect(
      `mongodb+srv://${config.db_user}:${config.db_pass}@${config.db_cluster}/${config.db_name}?${config.db_options}`
    );
  } catch (error) {
    console.error(MESSAGE.DB.ERROR, error);
    process.exit(1); // server ko band kar deta hai agar db connect na ho
  }
};

export default connectDB;
