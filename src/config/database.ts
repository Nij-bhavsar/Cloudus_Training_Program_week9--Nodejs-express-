import mongoose from "mongoose";

// connect to MongoDB
async function connectDB(): Promise<void> {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
        throw new Error("MongoDB connection URL is not configured!!");
    }

    await mongoose.connect(mongoUri);

    console.log("MongoDB connected successfully");
}

export default connectDB;