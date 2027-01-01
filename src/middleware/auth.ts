import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import type { AuthUser } from "../Interfaces/user.interface.js";
import ApiError from "../utils/ApiError.js";
import BlacklistedToken from "../models/blackListedToken.model.js";

// authentication middleware
async function authenticateUser(
    req: Request,
    _res: Response,
    next: NextFunction
) {
    // get authorization header
    const authHeader = req.headers.authorization;

    // check whether authorization header exists
    if (!authHeader) {
        throw new ApiError(401, "Authentication token is required!!!");
    }

    // extract bearer token
    const [scheme, token] = authHeader.split(" ");

    // validate bearer token format
    if (scheme !== "Bearer" || !token) {
        throw new ApiError(401, "Invalid authorization format!!");
    }

    // get JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new ApiError(500, "JWT secret is not configured!!");
    }

    let decoded: jwt.JwtPayload;

    // verify JWT token
    try {
        const verifiedToken = jwt.verify(token, jwtSecret);

        if (typeof verifiedToken === "string") {
            throw new ApiError(401, "Invalid token payload!!");
        }

        decoded = verifiedToken;

    } catch (error) {
    console.error("JWT verification error:", error);

    throw new ApiError(
        401,
        "Invalid or expired authentication token!!"
    );
    }

    // validate token payload
    if (
        typeof decoded.id !== "string" ||
        !/^[0-9a-fA-F]{24}$/.test(decoded.id) ||
        typeof decoded.email !== "string" ||
        !["admin", "agent", "user"].includes(decoded.role as string)
    ) {
        throw new ApiError(401, "Invalid token payload!!");
    }

    // generate SHA-256 hash of the token
    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    // check whether token is blacklisted
    // Database errors are no longer converted into JWT errors.
    const blacklistedToken = await BlacklistedToken.findOne({
        tokenHash
    });

    if (blacklistedToken) {
        throw new ApiError(401, "Token has been logged out!");
    }

    // attach authenticated user information to request
    req.user = {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role as AuthUser["role"]
    };

    // continue to next middleware or controller
    next();
}

export default authenticateUser;
