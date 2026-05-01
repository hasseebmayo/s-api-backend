"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.multer_img = exports.multer_img_doc = exports.multer_doc = void 0;
const multer_1 = __importDefault(require("multer"));
const node_path_1 = __importDefault(require("node:path"));
const error_handler_1 = require("./error-handler");
const destinationPath = node_path_1.default.join(__dirname, "../../data");
const imagePattern = /\.(jpeg|JPEG|jpg|JPG|png|PNG|svg|SVG)$/;
const docPattern = /\.(pdf|PDF|doc|DOC|docx|DOCX)$/;
function upload(variant) {
    return (0, multer_1.default)({
        storage: multer_1.default.diskStorage({
            destination(_req, _file, cb) {
                cb(null, destinationPath);
            },
            filename(_req, file, cb) {
                cb(null, `${new Date().getTime()}_${file.originalname}`);
            },
        }),
        fileFilter: (_req, file, cb) => {
            if (variant === "image") {
                if (!file.originalname.match(imagePattern)) {
                    // Return an error and reject the file upload
                    return cb(new error_handler_1.HttpError("Invalid file type, only images are allowed", 400));
                }
            }
            else if (variant === "docs") {
                if (!file.originalname.match(docPattern)) {
                    // Return an error and reject the file upload
                    return cb(new error_handler_1.HttpError("Invalid file type, only documents are allowed", 400));
                }
            }
            else if (variant === "both") {
                if (!file.originalname.match(imagePattern) &&
                    !file.originalname.match(docPattern)) {
                    // Return an error and reject the file upload
                    return cb(new error_handler_1.HttpError("Invalid file type, only images and documents are allowed", 400));
                }
            }
            else {
                return cb(new error_handler_1.HttpError("Invalid upload variant", 400));
            }
            // Continue with the file upload process
            cb(null, true);
        },
    });
}
const multer_img = upload("image");
exports.multer_img = multer_img;
const multer_doc = upload("docs");
exports.multer_doc = multer_doc;
const multer_img_doc = upload("both");
exports.multer_img_doc = multer_img_doc;
