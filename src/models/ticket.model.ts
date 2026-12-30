import mongoose, { Schema } from "mongoose";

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
            required: true
        },

        priority: {
            type: String,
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

// Ticket model
const Ticket = mongoose.model("Ticket", ticketSchema);

export default Ticket;
