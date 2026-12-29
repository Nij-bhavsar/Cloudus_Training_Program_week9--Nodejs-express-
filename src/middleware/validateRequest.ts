import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import ApiError from "../utils/ApiError.js";

// define the expected validated request structure
type RequestData = {
    body?: unknown;
    params?: unknown;
    query?: unknown;
};

// reusable validation middleware
function validateRequest<T extends ZodType<RequestData>>(schema: T) {

    return (req: Request, _res: Response, next: NextFunction) => {

        // validate request body, params and query
        const result = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query
        });

        // check validation result
        if (!result.success) {

            // extract validation error messages
            const errorMessages = result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message
            }));

            // pass validation error to global error handler
            return next(
                new ApiError(
                    400,
                    errorMessages.map((error) =>
                        `${error.field}: ${error.message}`
                    ).join(", ")
                )
            );
        }

        // extract validated data
        const { body, params, query } = result.data;

        // replace request body with validated data
        if (body !== undefined) {
            req.body = body;
        }

        // replace request parameters with validated data
        if (params !== undefined) {
            Object.assign(req.params, params);
        }

        // replace request query with validated data
        if (query !== undefined) {
            Object.assign(req.query, query);
        }

        // validation successful
        next();
    };
}

export default validateRequest;
