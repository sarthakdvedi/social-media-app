import User from "../models/users.js";
import Post from "../models/posts.js";
import { uploadToCloudinary } from "../config/cloudinary.js";

/**
 * Get user profile by username
 * Route: GET /api/users/:username
 */
export const getUserProfile = async (req, res, next) => {
    try {
        const { username } = req.params;

        const user = await User.findOne({ userName: username })
            .populate("followers", "userName profile")
            .populate("following", "userName profile");

        if (!user) {
            res.status(404);
            throw new Error("User not found.");
        }

        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
};

/**
 * Update current logged-in user profile details
 * Route: PATCH /api/users/profile
 */
export const updateUserProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            res.status(404);
            throw new Error("User not found.");
        }

        // Upload new profile picture to Cloudinary if provided
        if (req.file) {
            try {
                const imageUrl = await uploadToCloudinary(req.file.buffer, "profile_pics");
                user.profile.profilePic = imageUrl;
            } catch (uploadError) {
                res.status(500);
                throw new Error("Failed to upload profile picture to Cloudinary: " + uploadError.message);
            }
        }

        const {
            fullName,
            country,
            whatsappNo,
            dateOfBirth,
            gender,
            address,
            instagram,
            facebook,
            telegram,
            x,
            linkedIn,
            youtube
        } = req.body;

        // Update profile subdocument fields
        if (fullName !== undefined) user.profile.fullName = fullName.trim();
        if (country !== undefined) user.profile.country = country.trim();
        if (whatsappNo !== undefined) user.profile.whatsappNo = whatsappNo.trim();
        if (dateOfBirth !== undefined) user.profile.dateOfBirth = dateOfBirth;
        if (gender !== undefined) user.profile.gender = gender;
        if (address !== undefined) user.profile.address = address.trim();

        // Update social links
        if (instagram !== undefined) user.socialLinks.instagram = instagram.trim();
        if (facebook !== undefined) user.socialLinks.facebook = facebook.trim();
        if (telegram !== undefined) user.socialLinks.telegram = telegram.trim();
        if (x !== undefined) user.socialLinks.x = x.trim();
        if (linkedIn !== undefined) user.socialLinks.linkedIn = linkedIn.trim();
        if (youtube !== undefined) user.socialLinks.youtube = youtube.trim();

        const updatedUser = await user.save();
        res.status(200).json(updatedUser);
    } catch (error) {
        next(error);
    }
};

/**
 * Delete account of the current logged-in user (Cascade deletion cleanup)
 * Route: DELETE /api/users/account
 */
export const deleteAccount = async (req, res, next) => {
    try {
        const userId = req.user._id;

        // 1. Delete user's own posts
        await Post.deleteMany({ user: userId });

        // 2. Remove user from followers and following lists of other users
        await User.updateMany(
            { $or: [{ followers: userId }, { following: userId }] },
            { $pull: { followers: userId, following: userId } }
        );

        // 3. Remove user's likes from other posts
        await Post.updateMany(
            { likes: userId },
            { $pull: { likes: userId } }
        );

        // 4. Remove comments made by user on other posts
        await Post.updateMany(
            { "comments.user": userId },
            { $pull: { comments: { user: userId } } }
        );

        // 5. Delete the user document itself
        await User.findByIdAndDelete(userId);

        res.status(200).json({ message: "Account and associated data deleted successfully." });
    } catch (error) {
        next(error);
    }
};
