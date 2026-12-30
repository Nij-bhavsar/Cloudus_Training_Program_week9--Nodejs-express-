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

// Category model
const Category = mongoose.model("Category", categorySchema);

export default Category;
