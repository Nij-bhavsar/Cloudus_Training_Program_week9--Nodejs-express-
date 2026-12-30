import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { AuthUser } from "../Interfaces/user.interface.js";
import ApiError from "../utils/ApiError.js";

// authentication middleware
function authenticateUser(
    req: Request,
    _res: Response,
    next: NextFunction
) {
    // get authorization header
    const authHeader = req.headers.authorization;

    // check whether authorization header exists
    if (!authHeader) {
        throw new ApiError(401, "Authentication token is required");
    }

    // extract bearer token
    const [scheme, token] = authHeader.split(" ");

    // validate bearer token format
    if (scheme !== "Bearer" || !token) {
        throw new ApiError(401, "Invalid authorization format");
    }

    // get JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new ApiError(500, "JWT secret is not configured");
    }

    try {
        // verify JWT token
        const decoded = jwt.verify(token, jwtSecret);

        // validate token payload
        if (
            typeof decoded === "string" ||
            typeof decoded.id !== "string" ||
            !/^[0-9a-fA-F]{24}$/.test(decoded.id) ||
            typeof decoded.email !== "string" ||
            !["admin", "agent", "user"].includes(decoded.role as string)
        ) {
            throw new ApiError(401, "Invalid token payload");
        }

        // attach authenticated user information to request
        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role as AuthUser["role"]
        };

        // continue to next middleware or controller
        next();

    } catch (error) {
        // preserve our custom API errors
        if (error instanceof ApiError) {
            throw error;
        }

        // handle invalid or expired token
        throw new ApiError(401, "Invalid or expired authentication token");
    }
}

export default authenticateUser;
