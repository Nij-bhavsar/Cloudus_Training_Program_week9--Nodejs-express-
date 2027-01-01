import User from "../models/user.model.js";
import BlacklistedToken from "../models/blackListedToken.model.js";
import { sendSuccess } from "../utils/response.js";
import ApiError from "../utils/ApiError.js";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "node:crypto";

// register user function
async function registerUser(req: Request, res: Response) {
    const { name, email, password } = req.body;

    // normalize email
    const userEmail = email.trim().toLowerCase();

    // check for duplicate email
    const existingUser = await User.findOne({
        email: userEmail
    });

    if (existingUser) {
        throw new ApiError(409, "Email is already registered!!");
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // create new user in MongoDB
    const newUser = await User.create({
        name,
        email: userEmail,
        password: hashedPassword,
        role: "user"
    });

    // prepare safe user response
    const safeUser = {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt
    };

    // send success response
    return sendSuccess(
        res,
        201,
        "User registered successfully",
        safeUser
    );
}

// login user function
async function loginUser(req: Request, res: Response) {
    const { email, password } = req.body;

    // normalize email
    const userEmail = email.toLowerCase();

    // find user by email in MongoDB
    const existingUser = await User.findOne({
        email: userEmail
    });

    // check whether user exists
    if (!existingUser) {
        throw new ApiError(401, "Invalid email!!");
    }

    // compare entered password with stored password hash
    const isPasswordValid = await bcrypt.compare(
        password,
        existingUser.password
    );

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid password!!");
    }

    // get JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new ApiError(500, "JWT secret is not configured!!");
    }

    // generate JWT token
    const token = jwt.sign(
        {
            id: existingUser._id.toString(),
            email: existingUser.email,
            role: existingUser.role,
            // Ensure each login issues a distinct token, even within one second.
            jti: crypto.randomUUID()
        },
        jwtSecret,
        {
            expiresIn: (process.env.JWT_EXPIRES_IN || "1h") as jwt.SignOptions["expiresIn"]
        }
    );

    // prepare safe user response
    const safeUser = {
        id: existingUser._id.toString(),
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
        createdAt: existingUser.createdAt,
        updatedAt: existingUser.updatedAt
    };

    // send success response
    return sendSuccess(
        res,
        200,
        "Login successful",
        {
            user: safeUser,
            token
        }
    );
}

// logout user function
async function logoutUser(req: Request, res: Response) {

    // get JWT token from authorization header
    const authHeader = req.headers.authorization;
    const token = authHeader?.split(" ")[1];

    if (!token) {
        throw new ApiError(401, "Authentication token is required!!");
    }

    // decode token to get its expiration time
    // The authentication middleware has already verified this token.
    const decoded = jwt.decode(token);

    if (
        !decoded ||
        typeof decoded === "string" ||
        typeof decoded.exp !== "number"
    ) {
        throw new ApiError(401, "Invalid authentication token!!");
    }

    // generate SHA-256 hash of the token
    const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    // save token hash in MongoDB blacklist
    await BlacklistedToken.create({
        tokenHash,
        expiresAt: new Date(decoded.exp * 1000)
    });

    // send success response
    return sendSuccess(
        res,
        200,
        "Logged out successfully!",
        null
    );
}

export {
    registerUser,
    loginUser,
    logoutUser
};
