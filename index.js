import app from "./src/app.js";
import { config } from "./src/config/config.js";
import MESSAGE from "./src/constants/message.js";
import connectDB from "./src/config/dbConfig.js";

const PORT = config.port || 8081;

// SERVER STARTS.
const serverStart = () => {
  connectDB();
  app.listen(PORT, () => {
    console.log(`${MESSAGE.SERVER.RUNNING} ${PORT}`);
  });
};

serverStart();
