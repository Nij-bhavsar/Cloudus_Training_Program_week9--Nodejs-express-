import { z } from "zod";

// Comment creation validation schema
export const createCommentSchema = z.object({
    body: z.object({
        ticketId: z.coerce.number()
            .int()
            .positive(),

        message: z.string()
            .trim()
            .min(1, "Comment message is required")
    })
});

// Comment update validation schema
export const updateCommentSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive()
    }),

    body: z.object({
        message: z.string()
            .trim()
            .min(1, "Comment message is required")
    })
});

// Comment ID parameter validation schema
export const commentIdParamSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive()
    })
});
