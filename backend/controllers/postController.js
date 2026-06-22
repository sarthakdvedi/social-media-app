import Post from "../models/posts.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

/**
 * Create a new post (text and/or image upload)
 * Route: POST /api/posts
 */
export const createPost = async (req, res, next) => {
    try {
        const { content } = req.body;
        let imageUrl = "";

        if (req.file) {
            imageUrl = await uploadToCloudinary(req.file.buffer, "posts");
        }

        // Trigger manual check (complements model validation)
        if (!content && !imageUrl) {
            res.status(400);
            throw new Error("Post must contain either text content or an image.");
        }

        const post = await Post.create({
            user: req.user._id,
            content: content ? content.trim() : "",
            image: imageUrl
        });

        const populatedPost = await Post.findById(post._id).populate("user", "userName profile");

        res.status(201).json(populatedPost);
    } catch (error) {
        next(error);
    }
};

/**
 * Get public feed of latest posts with pagination
 * Route: GET /api/posts/feed
 */
export const getFeed = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const totalPosts = await Post.countDocuments();
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate("user", "userName profile")
            .populate("comments.user", "userName profile");

        res.status(200).json({
            posts,
            currentPage: page,
            totalPages: Math.ceil(totalPosts / limit),
            totalPosts
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get single post details by ID
 * Route: GET /api/posts/:postId
 */
export const getPostById = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const post = await Post.findById(postId)
            .populate("user", "userName profile")
            .populate("comments.user", "userName profile");

        if (!post) {
            res.status(404);
            throw new Error("Post not found.");
        }

        res.status(200).json(post);
    } catch (error) {
        next(error);
    }
};

/**
 * Update an existing post (Ownership verified)
 * Route: PATCH /api/posts/:postId
 */
export const updatePost = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const post = await Post.findById(postId);

        if (!post) {
            res.status(404);
            throw new Error("Post not found.");
        }

        // Verify that current user owns the post
        if (post.user.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error("You are not authorized to update this post.");
        }

        const { content } = req.body;
        if (content !== undefined) {
            post.content = content.trim();
        }

        if (req.file) {
            const imageUrl = await uploadToCloudinary(req.file.buffer, "posts");
            post.image = imageUrl;
        }

        const updatedPost = await post.save();
        const populatedPost = await Post.findById(updatedPost._id).populate("user", "userName profile");

        res.status(200).json(populatedPost);
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a post (Ownership verified)
 * Route: DELETE /api/posts/:postId
 */
export const deletePost = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const post = await Post.findById(postId);

        if (!post) {
            res.status(404);
            throw new Error("Post not found.");
        }

        // Verify that current user owns the post
        if (post.user.toString() !== req.user._id.toString()) {
            res.status(403);
            throw new Error("You are not authorized to delete this post.");
        }

        await Post.findByIdAndDelete(postId);
        res.status(200).json({ message: "Post deleted successfully." });
    } catch (error) {
        next(error);
    }
};

/**
 * Toggle like and unlike on a post (Prevents duplicate likes)
 * Route: POST /api/posts/:postId/like
 */
export const toggleLike = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const post = await Post.findById(postId);

        if (!post) {
            res.status(404);
            throw new Error("Post not found.");
        }

        const userId = req.user._id;
        const likeIndex = post.likes.indexOf(userId);
        let message = "";

        if (likeIndex > -1) {
            // Already liked -> Unlike it
            post.likes.splice(likeIndex, 1);
            message = "Post unliked successfully.";
        } else {
            // Not liked yet -> Add like
            post.likes.push(userId);
            message = "Post liked successfully.";
        }

        await post.save();
        res.status(200).json({
            message,
            likes: post.likes,
            likeCount: post.likes.length
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Add a comment subdocument to a post
 * Route: POST /api/posts/:postId/comments
 */
export const addComment = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const { content } = req.body;

        if (!content || content.trim() === "") {
            res.status(400);
            throw new Error("Comment text cannot be empty.");
        }

        const post = await Post.findById(postId);
        if (!post) {
            res.status(404);
            throw new Error("Post not found.");
        }

        post.comments.push({
            user: req.user._id,
            content: content.trim()
        });

        await post.save();

        // Fetch post and populate user details in comments
        const updatedPost = await Post.findById(postId).populate("comments.user", "userName profile");
        const newComment = updatedPost.comments[updatedPost.comments.length - 1];

        res.status(201).json({
            message: "Comment added successfully.",
            comment: newComment,
            commentCount: updatedPost.comments.length
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Delete a comment subdocument from a post (Ownership verified)
 * Route: DELETE /api/posts/:postId/comments/:commentId
 */
export const deleteComment = async (req, res, next) => {
    try {
        const { postId, commentId } = req.params;
        const post = await Post.findById(postId);

        if (!post) {
            res.status(404);
            throw new Error("Post not found.");
        }

        const comment = post.comments.id(commentId);
        if (!comment) {
            res.status(404);
            throw new Error("Comment not found.");
        }

        // Authorization check: User must be either the comment writer OR the post creator
        const isCommentOwner = comment.user.toString() === req.user._id.toString();
        const isPostOwner = post.user.toString() === req.user._id.toString();

        if (!isCommentOwner && !isPostOwner) {
            res.status(403);
            throw new Error("You are not authorized to delete this comment.");
        }

        // Pull the subdocument from the array
        post.comments.pull(commentId);
        await post.save();

        res.status(200).json({
            message: "Comment deleted successfully.",
            commentCount: post.comments.length
        });
    } catch (error) {
        next(error);
    }
};
