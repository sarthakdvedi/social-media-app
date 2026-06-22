import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        required: [true, "Comment text cannot be empty"],
        maxlength: [500, "Comment cannot exceed 500 characters"]
    }
}, {
    timestamps: true // Gives createdAt for comments
});

const postSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        trim: true,
        maxlength: [1000, "Post content cannot exceed 1000 characters"]
    },
    image: {
        type: String, // Cloudinary URL
        default: ""
    },
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    comments: [commentSchema]
}, {
    timestamps: true
});

// Validation rule: A post must contain either text content OR an image
postSchema.pre("validate", function (next) {
    if (!this.content && !this.image) {
        this.invalidate("content", "Post must contain either text content or an image.");
    }
    next();
});

// Indexes
postSchema.index({ createdAt: -1 }); // Fast sorting for feed
postSchema.index({ user: 1 });

const Post = mongoose.model("Post", postSchema);
export default Post;