import { z } from "zod";

// MongoDB ObjectId validation schema
const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid ID!!"
);

// Ticket history ID parameter validation schema
export const ticketHistoryIdParamSchema = z.object({
    params: z.object({
        id: objectIdSchema
    })
});

// Ticket ID parameter validation schema
export const ticketHistoryTicketIdParamSchema = z.object({
    params: z.object({
        ticketId: objectIdSchema
    })
});
