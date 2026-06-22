import jwt from "jsonwebtoken";
import User from "../models/users.js";

/**
 * Protect routes by verifying JWT token in Authorization header.
 * Attaches the user object (excluding password) to req.user.
 */
export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        try {
            // Get token from header
            token = req.headers.authorization.split(" ")[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from the token, excluding the password field
            req.user = await User.findById(decoded.id);

            if (!req.user) {
                res.status(401);
                return next(new Error("Not authorized, user not found"));
            }

            return next();
        } catch (error) {
            console.error("JWT verification error:", error.message);
            res.status(401);
            return next(new Error("Not authorized, token failed"));
        }
    }

    if (!token) {
        res.status(401);
        return next(new Error("Not authorized, no token provided"));
    }
};
