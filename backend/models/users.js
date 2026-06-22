import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: [true, "Username is required"],
        unique: true,
        trim: true,
        minlength: [3, "Username must be at least 3 characters"],
        maxlength: [20, "Username cannot exceed 20 characters"],
        match: [/^[a-zA-Z0-9_]+$/, "Username can only contain alphanumeric characters and underscores"]
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/, "Please fill a valid email address"]
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        select: false, // Do not fetch password by default
        minlength: [6, "Password must be at least 6 characters"]
    },
    profile: {
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true
        },
        profilePic: {
            type: String,
            default: ""
        },
        country: { type: String, default: "" },
        whatsappNo: { type: String, default: "" },
        dateOfBirth: { type: Date },
        gender: { type: String, enum: ["Male", "Female", "Other", ""] },
        address: { type: String, default: "" }
    },
    socialLinks: {
        instagram: { type: String, default: "" },
        facebook: { type: String, default: "" },
        telegram: { type: String, default: "" },
        x: { type: String, default: "" },
        linkedIn: { type: String, default: "" },
        youtube: { type: String, default: "" }
    },
    followers: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ],
    following: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    ]
}, {
    timestamps: true
});



const User = mongoose.model("User", userSchema);
export default User;
