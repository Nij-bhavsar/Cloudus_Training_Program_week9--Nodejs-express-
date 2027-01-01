import { z } from "zod";

// MongoDB ObjectId validation schema
const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid ID"
);

// Comment creation validation schema
export const createCommentSchema = z.object({
    body: z.object({
        ticketId: objectIdSchema,

        message: z.string()
            .trim()
            .min(1, "Comment message is required!!")
    })
});

// Comment update validation schema
export const updateCommentSchema = z.object({
    params: z.object({
        id: objectIdSchema
    }),

    body: z.object({
        message: z.string()
            .trim()
            .min(1, "Comment message is required!!")
    })
});

// Comment ID parameter validation schema
export const commentIdParamSchema = z.object({
    params: z.object({
        id: objectIdSchema
    })
});
