import mongoose, { Schema } from "mongoose";

// Ticket History schema
const ticketHistorySchema = new Schema(
    {
        ticketId: {
            type: Schema.Types.ObjectId,
            ref: "Ticket",
            required: true
        },

        action: {
            type: String,
            required: true,
            trim: true
        },

        oldValue: {
            type: String,
            default: ""
        },

        newValue: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: false
        }
    }
);

// Ticket History model
const TicketHistory = mongoose.model("TicketHistory", ticketHistorySchema);

export default TicketHistory;
