"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const winston_1 = require("winston");
const colorette_1 = require("colorette");
// Define color functions for different log levels
const colors = {
    info: colorette_1.blue,
    warn: colorette_1.yellow,
    error: colorette_1.red,
    debug: colorette_1.green,
};
// Create a custom format for colorizing log messages
const colorizeFormat = winston_1.format.printf(({ level, message }) => {
    const colorFn = colors[level];
    if (colorFn) {
        return colorFn(`[${level.toUpperCase()}] ${message}`);
    }
    return `[${level.toUpperCase()}] ${message}`;
});
// Create a custom logger instance with colorized output
const logger = (0, winston_1.createLogger)({
    level: "debug", // Set log level
    format: winston_1.format.combine(winston_1.format.timestamp(), // Add timestamp to log messages
    colorizeFormat),
    transports: [new winston_1.transports.Console()], // Log to console
});
// Export the custom logger instance
exports.default = logger;
