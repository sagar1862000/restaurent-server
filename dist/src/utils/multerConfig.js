"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.excelUpload = exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
// Configure multer to use memory storage instead of disk storage
const storage = multer_1.default.memoryStorage();
// Initialize multer with memory storage
exports.upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
            cb(null, false);
            return;
        }
        cb(null, true);
    }
});
// For Excel file uploads
exports.excelUpload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept Excel files only
        if (!file.originalname.match(/\.(xlsx|xls)$/)) {
            cb(null, false);
            return;
        }
        cb(null, true);
    }
});
