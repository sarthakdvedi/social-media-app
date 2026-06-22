import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary with environment variables
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Uploads a file buffer from memory to Cloudinary using streams.
 * @param {Buffer} fileBuffer - The file buffer in RAM.
 * @param {string} folder - The folder name on Cloudinary.
 * @returns {Promise<string>} The secure URL of the uploaded image.
 */
export const uploadToCloudinary = (fileBuffer, folder = "posts") => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder },
            (error, result) => {
                if (error) {
                    return reject(error);
                }
                resolve(result.secure_url);
            }
        );
        stream.end(fileBuffer);
    });
};

export default cloudinary;
