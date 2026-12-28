import { sendError } from "../utils/response.js";
import type { ErrorRequestHandler } from "express";

// Global error-handling middleware
const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, next) => {

    // Convert unknown errors into a standard Error object
    const error: Error & { statusCode?: number } = err instanceof Error
        ? err as Error & { statusCode?: number }
        : new Error(String(err));

    // Pass the error to Express if response headers are already sent
    if(res.headersSent) {
        return next(error);
    }

    // Check whether the error is an expected client error (400–499)
    const isExpectedClientError = 
        Number.isInteger(error.statusCode) &&
        error.statusCode! >= 400 &&
        error.statusCode! < 500;

    // Use the error status code for client errors, otherwise return 500
    const statusCode = isExpectedClientError ? error.statusCode! : 500;

    // Show the actual error message for client errors
    // Hide internal error details for server errors
    const message = isExpectedClientError
        ? error.message
        : 'Internal server error';

    // Log unexpected server errors for debugging
    if(statusCode === 500) {
        console.log(err);
    }

    // Send the standardized error response
    return sendError(res, statusCode, message);
}

export default errorHandler;