import adminRouter from "../routers/auth/adminRouter.js";
import userRouter from "../routers/auth/userRouter.js";
import refreshRouter from "./auth/refreshRouter.js";
import contactRouter from "./contactRouter.js";
import eventRouter from "./eventRouter.js";
import storyRouter from "./storyRouter.js";
import aboutKuwaitRouter from "./aboutKuwaitRouter.js";
import loanRouter from "./loanRouter.js";
import jobRouter from "./jobRouter.js";

const configRoutres = (app) => {
  // Admin Authentication.
  app.use("/api/v1/admin", adminRouter);
  // User Authentication.
  app.use("/api/v1/user", userRouter);
  // Global Refresh Token Route
  app.use("/api/v1/auth", refreshRouter);
  // contact
  app.use("/api/v1/contact", contactRouter);
  // event
  app.use("/api/v1/event", eventRouter);
  // latest story.
  app.use("/api/v1/story", storyRouter);
  // about Kuwait.
  app.use("/api/v1/about-kuwait", aboutKuwaitRouter);

  app.use("/api/v1/loan", loanRouter);

  app.use("/api/v1/job", jobRouter);
};

export default configRoutres;
