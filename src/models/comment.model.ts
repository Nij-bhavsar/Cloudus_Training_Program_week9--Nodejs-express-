import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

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

// Index for finding comments by ticket ID
commentSchema.index({ ticketId: 1 });

// Comment document type
export type CommentDocument = HydratedDocument<
    InferSchemaType<typeof commentSchema>
>;

// Comment model
const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
