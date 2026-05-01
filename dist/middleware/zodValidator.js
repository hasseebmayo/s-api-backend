"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schemaParseMiddleWare = void 0;
const zod_1 = require("zod");
const logger_1 = __importDefault(require("~/lib/logger"));
const schemaParseMiddleWare = (schema) => (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield schema.parseAsync(req.body);
        next();
    }
    catch (error) {
        logger_1.default.error(error);
        if (error instanceof zod_1.ZodError) {
            return res.status(400).json({
                message: "Validation error",
                errors: error.issues.map((err) => err.message),
            });
        }
        return res.status(500).json({ message: "Internal server error" });
    }
});
exports.schemaParseMiddleWare = schemaParseMiddleWare;
