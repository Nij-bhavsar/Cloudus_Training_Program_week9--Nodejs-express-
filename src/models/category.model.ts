import mongoose, { Schema } from "mongoose";

// Category schema
const categorySchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: false
    }
);

// Unique case-insensitive index for category name
categorySchema.index(
    { name: 1 },
    {
        unique: true,
        collation: {
            locale: "en",
            strength: 2
        }
    }
);

// Category model
const Category = mongoose.model("Category", categorySchema);

export default Category;
