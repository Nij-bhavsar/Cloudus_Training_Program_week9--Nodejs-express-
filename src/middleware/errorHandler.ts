import mongoose from "mongoose";
import { sendError } from "../utils/response.js";
import type { ErrorRequestHandler } from "express";

// Global error-handling middleware
const errorHandler: ErrorRequestHandler = (err: unknown, _req, res, next) => {

    // Pass the error to Express if response headers are already sent
    if (res.headersSent) {
        return next(err);
    }

    // Convert unknown errors into a standard Error object
    const error: Error & { statusCode?: number; code?: number } = err instanceof Error
        ? err as Error & { statusCode?: number; code?: number }
        : new Error(String(err));

    let statusCode = 500;
    let message = "Internal server error!";

    // Handle duplicate key errors
    if (error.code === 11000) {
        statusCode = 409;
        message = "A record with this value already exists!!";
    }

    // Handle invalid MongoDB values and ObjectIds
    else if (error instanceof mongoose.Error.CastError) {
        statusCode = 400;
        message = "Invalid ID or database value!!";
    }

    // Handle Mongoose schema validation errors
    else if (error instanceof mongoose.Error.ValidationError) {
        statusCode = 400;
        message = error.message;
    }

    // Handle existing ApiError and other expected client errors
    else if (
        Number.isInteger(error.statusCode) &&
        error.statusCode! >= 400 &&
        error.statusCode! < 500
    ) {
        statusCode = error.statusCode!;
        message = error.message;
    }

    // Log unexpected server errors for debugging
    if (statusCode === 500) {
        console.error(err);
    }

    // Send the standardized error response
    return sendError(res, statusCode, message);
};

export default errorHandler;
