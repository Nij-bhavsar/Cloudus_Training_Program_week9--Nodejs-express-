import { z } from "zod";

// registration validation schema
export const registerSchema = z.object({
    body: z.object({
        // your validations here
        name: z.string()
            .trim()
            .min(1, "User name is required!"),

        email: z.string()
            .trim()
            .toLowerCase()
            .pipe(
                z.email({
                    error: "Please provide a valid email address!"
                })
            ),

        password: z.string()
            .min(8, "Password must contain at least 8 characters!!")
            .refine(
                (password) => Buffer.byteLength(password, "utf8") <= 72,
                "Password cannot exceed 72 UTF-8 bytes!!"
            )
    })
});

// login validation schema
export const loginSchema = z.object({
    body: z.object({
        email: z.string()
            .trim()
            .toLowerCase()
            .pipe(
                z.email({
                    error: "Please provide a valid email address!!"
                })
            ),

        password: z.string()
            .min(1, "Password is required!!")
    })
});