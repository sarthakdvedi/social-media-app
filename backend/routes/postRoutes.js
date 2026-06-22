import express from "express";
import { 
    createPost, 
    getFeed, 
    getPostById, 
    updatePost, 
    deletePost, 
    toggleLike, 
    addComment, 
    deleteComment 
} from "../controllers/postController.js";
import { protect } from "../middlewares/authMiddleware.js";
import { upload } from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Feed and Posts fetching
router.get("/feed", getFeed);
router.get("/:postId", getPostById);

// Post creation & management (Authentication required)
router.post("/", protect, upload.single("image"), createPost);
router.patch("/:postId", protect, upload.single("image"), updatePost);
router.delete("/:postId", protect, deletePost);

// Likes interaction
router.post("/:postId/like", protect, toggleLike);

// Comments subdocuments interactions
router.post("/:postId/comments", protect, addComment);
router.delete("/:postId/comments/:commentId", protect, deleteComment);

export default router;
