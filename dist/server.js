"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("~/env");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
// import helmet from "helmet";
const morgan_1 = __importDefault(require("morgan"));
const error_handler_1 = __importDefault(require("~/middleware/error-handler"));
const logger_1 = __importDefault(require("~/lib/logger"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
// Middleware
// app.use(
//   helmet({
//     crossOriginResourcePolicy: {
//       policy: "cross-origin",
//     },
//   }),
// );
app.use((0, morgan_1.default)("dev"));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// API routes
// Error handler middleware
app.use(error_handler_1.default);
// Start the server
app.listen(process.env.PORT_NO, () => {
    logger_1.default.info(`Server started on port :${process.env.PORT_NO}`);
});
