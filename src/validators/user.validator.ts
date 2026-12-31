
import { z } from "zod";

// MongoDB ObjectId validation
const objectIdSchema = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid user ID"
);

// User creation validation schema
export const createUserSchema = z.object({
    body: z.object({
        name: z.string()
            .trim()
            .min(1, "User name is required"),

        email: z.string()
            .trim()
            .pipe(
                z.email({
                    error: "Please provide a valid email address"
                })
            ),

        password: z.string()
            .min(8, "Password must contain at least 8 characters")
            .refine(
                (password) => Buffer.byteLength(password, "utf8") <= 72,
                "Password cannot exceed 72 UTF-8 bytes"
            ),

        role: z.enum(["admin", "agent", "user"], {
            error: "Invalid user role!"
        })
    }).strict()
});

// User update validation schema
export const updateUserSchema = z.object({
    params: z.object({
        id: objectIdSchema
    }),

    body: z.object({
        name: z.string()
            .trim()
            .min(1, "User name is required"),

        email: z.string()
            .trim()
            .pipe(
                z.email({
                    error: "Please provide a valid email address"
                })
            ),

        password: z.string()
            .min(8, "Password must contain at least 8 characters")
            .refine(
                (password) => Buffer.byteLength(password, "utf8") <= 72,
                "Password cannot exceed 72 UTF-8 bytes"
            )
            .optional(),

        role: z.enum(["admin", "agent", "user"], {
            error: "Invalid user role!"
        })
    }).strict()
});

// User ID parameter validation schema
export const userIdParamSchema = z.object({
    params: z.object({
        id: objectIdSchema
    })
});
