import mongoose, { Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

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

// Index for finding ticket history by ticket ID
ticketHistorySchema.index({ ticketId: 1 });

// Ticket History document type
export type TicketHistoryDocument = HydratedDocument<
    InferSchemaType<typeof ticketHistorySchema>
>;

// Ticket History model
const TicketHistory = mongoose.model("TicketHistory", ticketHistorySchema);

export default TicketHistory;
