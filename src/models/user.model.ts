import mongoose, { Schema } from "mongoose";

// User schema
const userSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ["admin", "agent", "user"],
            default: "user",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// User model
const User = mongoose.model("User", userSchema);

export default User;
