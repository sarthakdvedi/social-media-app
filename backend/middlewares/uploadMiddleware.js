import multer from "multer";

// Store file in memory as a buffer rather than writing to disk
const storage = multer.memoryStorage();

// Validate that the uploaded file is indeed an image
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Invalid file type. Only image files (jpeg, png, webp, etc.) are allowed."), false);
    }
};

// Initialize multer upload middleware with a 5MB size limit
export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB limits
    }
});
