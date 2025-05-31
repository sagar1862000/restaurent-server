"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3 = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const dotenv_1 = __importDefault(require("dotenv"));
// Ensure environment variables are loaded
dotenv_1.default.config();
// Check if required environment variables are set
const requiredEnvVars = [
    'AWS_REGION',
    'S3_ACCESS_KEY_ID',
    'S3_SECRET_ACCESS_KEY',
    'S3_BUCKET_NAME'
];
const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);
if (missingEnvVars.length > 0) {
    console.error('Missing required S3 environment variables:', missingEnvVars);
    console.warn('S3 functionality may not work correctly without these variables.');
}
// Log S3 configuration (without sensitive values)
console.log('Initializing S3 client with config:', {
    region: process.env.AWS_REGION,
    bucket: process.env.S3_BUCKET_NAME,
    hasAccessKey: !!process.env.S3_ACCESS_KEY_ID,
    hasSecretKey: !!process.env.S3_SECRET_ACCESS_KEY
});
// Initialize S3 client
exports.s3 = new client_s3_1.S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
});
