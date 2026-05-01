"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyToken = exports.createToken = void 0;
const logger_1 = __importDefault(require("../lib/logger"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = __importDefault(require("../env"));
const createToken = (payload) => {
    return jsonwebtoken_1.default.sign(payload, env_1.default.JWT_SECRET);
};
exports.createToken = createToken;
const verifyToken = (token) => {
    try {
        const payload = jsonwebtoken_1.default.verify(token, env_1.default.JWT_SECRET);
        return payload;
    }
    catch (error) {
        logger_1.default.error(error);
        throw new Error("Invalid Token");
    }
};
exports.verifyToken = verifyToken;
