import { PutObjectCommand, ObjectCannedACL } from "@aws-sdk/client-s3";
import { s3 } from "./s3";
import { v4 as uuidv4 } from "uuid";

/**
 * Uploads a base64 image to S3 and returns the public URL
 * @param base64Image - The base64 encoded image string
 * @param folder - The folder in S3 to store the image (e.g., 'categories', 'items')
 * @returns The public URL of the uploaded image
 */
export const uploadImageToS3 = async (base64Image: string, folder: string = 'uploads'): Promise<string> => {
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
    const buffer = Buffer.from(
      base64Image.replace(/^data:image\/\w+;base64,/, ""),
      "base64"
    );
    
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
    const filename = `${folder}/${uuidv4()}.${fileExtension}`;
    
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
    
    await s3.send(new PutObjectCommand(uploadParams));
    
    // Generate and return the public URL
    const imageUrl = `https://${process.env.S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${filename}`;
    console.log('[S3 Upload] Upload successful, returning URL:', imageUrl);
    return imageUrl;
  } catch (error) {
    console.error('[S3 Upload] Error uploading image to S3:', error);
    throw error;
  }
}; 