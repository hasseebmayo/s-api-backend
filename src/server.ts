import "~/env";
import express from "express";
import cors from "cors";
// import helmet from "helmet";
import morgan from "morgan";
import errorHandle from "~/middleware/error-handler";
import logger from "~/lib/logger";

const app = express();
app.use(cors());

// Middleware

// app.use(
//   helmet({
//     crossOriginResourcePolicy: {
//       policy: "cross-origin",
//     },
//   }),
// );
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes

// Error handler middleware
app.use(errorHandle);

// Start the server
app.listen(process.env.PORT_NO, () => {
  logger.info(`Server started on port :${process.env.PORT_NO}`);
});
