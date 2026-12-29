import { z } from "zod";

// Ticket history ID parameter validation schema
export const ticketHistoryIdParamSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive()
    })
});

// Ticket ID parameter validation schema
export const ticketHistoryTicketIdParamSchema = z.object({
    params: z.object({
        ticketId: z.coerce.number().int().positive()
    })
});
