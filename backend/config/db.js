import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully\n");
    } catch (error) {
        console.error("Error connecting to MongoDB", error);
        process.exit(1) // means exit with failure
    }
}