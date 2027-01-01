import mongoose, { Schema } from "mongoose";

// Blacklisted token schema
const blacklistedTokenSchema = new Schema(
    {
        tokenHash: {
            type: String,
            required: true,
            unique: true
        },

        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Automatically delete expired blacklist records
blacklistedTokenSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// Blacklisted token model
const BlacklistedToken = mongoose.model(
    "BlacklistedToken",
    blacklistedTokenSchema
);

export default BlacklistedToken;
