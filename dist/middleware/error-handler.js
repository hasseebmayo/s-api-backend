"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HttpError = void 0;
const logger_1 = __importDefault(require("~/lib/logger"));
const errorHandler = (err, _req, res, _next) => {
    logger_1.default.debug("Running for testing");
    logger_1.default.error(err.stack); // Log the error stack trace for debugging
    // Set the status code based on the error type
    const statusCode = err instanceof HttpError ? err.statusCode : 500;
    // Send the error response
    return res.status(statusCode).json({
        message: err.message || "Internal Server Error",
    });
};
exports.default = errorHandler;
// Define a custom HttpError class for handling specific status codes
class HttpError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}
exports.HttpError = HttpError;
