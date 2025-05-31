"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadImageToS3 = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_1 = require("./s3");
const uuid_1 = require("uuid");
/**
 * Uploads a base64 image to S3 and returns the public URL
 * @param base64Image - The base64 encoded image string
 * @param folder - The folder in S3 to store the image (e.g., 'categories', 'items')
 * @returns The public URL of the uploaded image
 */
const uploadImageToS3 = async (base64Image, folder = 'uploads') => {
    try {
        console.log(`[S3 Upload] Starting upload to folder: ${folder}`);
        // Validate the base64 string
        if (!base64Image) {
            console.error('[S3 Upload] Error: base64Image is empty or undefined');
            throw new Error('Invalid image format: Empty or undefined');
        }
        if (!base64Image.includes('base64')) {
            console.error('[S3 Upload] Error: base64Image does not contain "base64" string');
            console.log('[S3 Upload] First 100 chars of image string:', base64Image.substring(0, 100));
            throw new Error('Invalid image format: Missing base64 encoding');
        }
        // Check environment variables
        if (!process.env.S3_BUCKET_NAME || !process.env.AWS_REGION) {
            console.error('[S3 Upload] Error: Missing required environment variables:', {
                bucket: process.env.S3_BUCKET_NAME ? 'Set' : 'Missing',
                region: process.env.AWS_REGION ? 'Set' : 'Missing',
                accessKey: process.env.S3_ACCESS_KEY_ID ? 'Set' : 'Missing',
                secretKey: process.env.S3_SECRET_ACCESS_KEY ? 'Set' : 'Missing'
            });
            throw new Error('S3 configuration missing. Please check environment variables.');
        }
        // Convert base64 image to buffer
        const buffer = Buffer.from(base64Image.replace(/^data:image\/\w+;base64,/, ""), "base64");
        // Extract file extension and content type from the base64 string
        const contentTypeMatch = base64Image.match(/^data:([^;]+);base64,/);
        if (!contentTypeMatch) {
            console.error('[S3 Upload] Error: Could not extract content type from base64 string');
            console.log('[S3 Upload] First 100 chars of image string:', base64Image.substring(0, 100));
            throw new Error('Invalid image format: Could not determine content type');
        }
        const contentType = contentTypeMatch[1];
        const fileExtension = contentType.split('/')[1];
        console.log('[S3 Upload] Image details:', {
            contentType,
            fileExtension,
            bufferLength: buffer.length
        });
        // Generate a unique filename
        const filename = `${folder}/${(0, uuid_1.v4)()}.${fileExtension}`;
        // Upload to S3
        const uploadParams = {
            Bucket: process.env.S3_BUCKET_NAME,
            Key: filename,
            Body: buffer,
            ContentType: contentType,
        };
        console.log('[S3 Upload] Attempting S3 upload with params:', {
            Bucket: uploadParams.Bucket,
            Key: uploadParams.Key,
            ContentType: uploadParams.ContentType,
        });
        await s3_1.s3.send(new client_s3_1.PutObjectCommand(uploadParams));
        // Generate and return the public URL
        const imageUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${filename}`;
        console.log('[S3 Upload] Upload successful, returning URL:', imageUrl);
        return imageUrl;
    }
    catch (error) {
        console.error('[S3 Upload] Error uploading image to S3:', error);
        throw error;
    }
};
exports.uploadImageToS3 = uploadImageToS3;
