import { users } from "../data/store.js";
import type { User } from "../Interfaces/user.interface.js";
import { sendSuccess } from "../utils/response.js";
import ApiError from "../utils/ApiError.js";
import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

// register user function
async function registerUser(req: Request, res: Response) {
    const { name, email, password } = req.body;

    // normalize email
    const userEmail = email.toLowerCase();

    // check for duplicate email
    const isDuplicateEmail = users.some(
        (item) => item.email.toLowerCase() === userEmail
    );

    if (isDuplicateEmail) {
        throw new ApiError(409, "Email is already registered");
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // generate new ID
    const newId = users.length > 0
        ? Math.max(...users.map((item) => item.id)) + 1
        : 1;

    // generate current timestamp
    const currentTime = new Date().toISOString();

    // create new user
    const newUser: User = {
        id: newId,
        name,
        email: userEmail,
        password: hashedPassword,
        role: "user",
        createdAt: currentTime,
        updatedAt: currentTime
    };

    // store the new user
    users.push(newUser);

    // remove password from response
    const { password: _password, ...safeUser } = newUser;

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

    // find user by email
    const existingUser = users.find(
        (item) => item.email.toLowerCase() === userEmail
    );

    // check whether user exists
    if (!existingUser) {
        throw new ApiError(401, "Invalid email or password");
    }

    // compare entered password with stored password hash
    const isPasswordValid = await bcrypt.compare(
        password,
        existingUser.password
    );

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid email or password");
    }

    // get JWT secret
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new ApiError(500, "JWT secret is not configured");
    }

    // generate JWT token
    const token = jwt.sign(
        {
            id: existingUser.id,
            email: existingUser.email,
            role: existingUser.role
        },
        jwtSecret,
        {
            expiresIn: (process.env.JWT_EXPIRES_IN || "1h") as jwt.SignOptions["expiresIn"]
        }
    );

    // remove password from response
    const { password: _password, ...safeUser } = existingUser;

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


export {
    registerUser,
    loginUser
};
