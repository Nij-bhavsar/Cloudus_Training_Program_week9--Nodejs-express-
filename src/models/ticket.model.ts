import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

// Ticket schema
const ticketSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        status: {
            type: String,
            enum: ["to-open", "on-progress", "solved"],
            required: true
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            required: true
        },

        categoryId: {
        type: Schema.Types.ObjectId,
        ref: "Category",
        required: true
        },

        createdBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: false
    }
);

// Index for finding tickets assigned to an agent
ticketSchema.index({ assignedTo: 1 });

// Ticket document type
export type TicketDocument = HydratedDocument<
    InferSchemaType<typeof ticketSchema>
>;

// Ticket model
const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
