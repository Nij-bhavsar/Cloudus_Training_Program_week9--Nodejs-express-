import { z } from "zod";

// MongoDB ObjectId validation
const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid category ID!!"
);

// Category creation validation schema
export const createCategorySchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Category name is required!!")
    })
});

// Category update validation schema
export const updateCategorySchema = z.object({
    params: z.object({
        id: objectIdSchema
    }),

    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Category name is required!!")
    })
});

// Category ID parameter validation schema
export const categoryIdParamSchema = z.object({
    params: z.object({
        id: objectIdSchema
    })
});
