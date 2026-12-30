import mongoose, { Schema } from "mongoose";

// Comment schema
const commentSchema = new Schema(
    {
        ticketId: {
            type: Schema.Types.ObjectId,
            ref: "Ticket",
            required: true
        },

        message: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// Comment model
const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
