
import { z } from "zod";

// MongoDB ObjectId validation schema
const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid ticket ID!!"
);

// Ticket creation validation schema
export const createTicketSchema = z.object({
    body: z.object({
        title: z.string()
            .trim()
            .min(1, "Ticket title is required!!"),

        description: z.string()
            .trim()
            .min(1, "Ticket description is required!!"),

        status: z.enum(["to-open", "on-progress", "solved"], {
            error: "Invalid ticket status!!"
        }),

        priority: z.enum(["low", "medium", "high"], {
            error: "Invalid ticket priority!!"
        }),

        categoryId: objectIdSchema
    }).strict()
});

// Ticket update validation schema
export const updateTicketSchema = z.object({
    params: z.object({
        id: objectIdSchema
    }),

    body: z.object({
        title: z.string()
            .trim()
            .min(1, "Ticket title is required!!"),

        description: z.string()
            .trim()
            .min(1, "Ticket description is required!!"),

        status: z.enum(["to-open", "on-progress", "solved"], {
            error: "Invalid ticket status!!"
        }),

        priority: z.enum(["low", "medium", "high"], {
            error: "Invalid ticket priority!!"
        }),

        categoryId: objectIdSchema
    })
});

// Ticket ID parameter validation schema
export const ticketIdParamSchema = z.object({
    params: z.object({
        id: objectIdSchema
    })
});
