import mongoose, { Schema } from "mongoose";

// blacklisted token schema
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

// automatically delete expired blacklist records
blacklistedTokenSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// blacklisted token model
const BlacklistedToken = mongoose.model(
    "BlacklistedToken",
    blacklistedTokenSchema
);

export default BlacklistedToken;
