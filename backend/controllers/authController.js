import User from "../models/users.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Helper function to generate JWT tokens
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

/**
 * Register a new user
 * Route: POST /api/auth/signup
 */
export const signup = async (req, res, next) => {
    try {
        const { userName, email, password, fullName } = req.body;

        // Validation checks
        if (!userName || !email || !password || !fullName) {
            res.status(400);
            throw new Error("All fields (userName, email, password, fullName) are required.");
        }

        // Validate username formatting
        if (!/^[a-zA-Z0-9_]+$/.test(userName)) {
            res.status(400);
            throw new Error("Username can only contain alphanumeric characters and underscores.");
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase() },
                { userName: userName.trim() }
            ]
        });

        if (existingUser) {
            res.status(400);
            if (existingUser.email === email.toLowerCase()) {
                throw new Error("Email is already registered.");
            } else {
                throw new Error("Username is already taken.");
            }
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user document
        const user = await User.create({
            userName: userName.trim(),
            email: email.toLowerCase(),
            password: hashedPassword,
            profile: {
                fullName: fullName.trim(),
                profilePic: ""
            }
        });

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            token,
            user: {
                _id: user._id,
                userName: user.userName,
                email: user.email,
                profile: user.profile
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Login user
 * Route: POST /api/auth/login
 */
export const login = async (req, res, next) => {
    try {
        const { emailOrUserName, password } = req.body;

        if (!emailOrUserName || !password) {
            res.status(400);
            throw new Error("Please provide email/username and password.");
        }

        // Fetch user from DB, including password field for verification
        const user = await User.findOne({
            $or: [
                { email: emailOrUserName.toLowerCase().trim() },
                { userName: emailOrUserName.trim() }
            ]
        }).select("+password");

        if (!user) {
            res.status(401);
            throw new Error("Invalid credentials.");
        }

        // Compare entered password with stored hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            res.status(401);
            throw new Error("Invalid credentials.");
        }

        const token = generateToken(user._id);

        res.status(200).json({
            token,
            user: {
                _id: user._id,
                userName: user.userName,
                email: user.email,
                profile: user.profile
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get current logged in user details
 * Route: GET /api/auth/me
 */
export const getMe = async (req, res, next) => {
    try {
        res.status(200).json(req.user);
    } catch (error) {
        next(error);
    }
};
