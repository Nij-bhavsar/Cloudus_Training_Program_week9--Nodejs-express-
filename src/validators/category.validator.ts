import { z } from "zod";

// Category creation validation schema
export const createCategorySchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Category name is required")
    })
});

// Category update validation schema
export const updateCategorySchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive()
    }),

    body: z.object({
        name: z.string()
            .trim()
            .min(1, "Category name is required")
    })
});

// Category ID parameter validation schema
export const categoryIdParamSchema = z.object({
    params: z.object({
        id: z.coerce.number().int().positive()
    })
});
