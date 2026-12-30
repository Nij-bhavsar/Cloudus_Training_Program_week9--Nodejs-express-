import User from "../models/user.model.js";
import { sendSuccess } from "../utils/response.js";
import ApiError from "../utils/ApiError.js";
import type { Request, Response } from "express";
import bcrypt from "bcrypt";

// get all users function
async function getAllUsers(_req: Request, res: Response) {

    // fetch all users without passwords
    const safeUsers = await User.find().select("-password");

    // send success response
    return sendSuccess(
        res,
        200,
        "All Users are fetched successfully!",
        safeUsers.map((user) => ({
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt
        }))
    );
}

// get user by id function
async function getUserById(req: Request, res: Response) {
    const userId = req.params.id;

    // find user by MongoDB ID
    const user = await User.findById(userId).select("-password");

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    // prepare safe user response
    const safeUser = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };

    return sendSuccess(res, 200, "User retrieved successfully", safeUser);
}

// to create user function
async function createUser(req: Request, res: Response) {
    const { name, email, password, role } = req.body;

    // normalize email
    const userEmail = email.toLowerCase();

    // check for duplicate email
    const existingUser = await User.findOne({
        email: userEmail
    });

    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // create new user in MongoDB
    const newUser = await User.create({
        name,
        email: userEmail,
        password: hashedPassword,
        role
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
    return sendSuccess(res, 201, "User created successfully", safeUser);
}

// update user function
async function updateUser(req: Request, res: Response) {
    const userId = req.params.id;

    // find user
    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User does not exist!");
    }

    const { name, email, password, role } = req.body;

    // normalize email
    const userEmail = email.toLowerCase();

    // check duplicate email
    const existingUser = await User.findOne({
        email: userEmail,
        _id: { $ne: userId }
    });

    if (existingUser) {
        throw new ApiError(409, "Email is already registered");
    }

    // check whether any data has changed
    const isUnmodified =
        user.name === name &&
        user.email === userEmail &&
        user.role === role;

    // compare new password with existing password hash
    const isSamePassword = await bcrypt.compare(password, user.password);

    if (isUnmodified && isSamePassword) {
        throw new ApiError(400, "No change in user-data!");
    }

    // hash the new password
    const hashedPassword = isSamePassword
        ? user.password
        : await bcrypt.hash(password, 12);

    // update user information
    user.name = name;
    user.email = userEmail;
    user.password = hashedPassword;
    user.role = role;

    await user.save();

    // prepare safe user response
    const safeUser = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };

    return sendSuccess(res, 200, "User updated successfully!", safeUser);
}

// delete user function
async function deleteUser(req: Request, res: Response) {
    const userId = req.params.id;

    // delete user from MongoDB
    const deletedUser = await User.findByIdAndDelete(userId);

    if (!deletedUser) {
        throw new ApiError(404, "User does not exist");
    }

    // prepare safe user response
    const safeUser = {
        id: deletedUser._id.toString(),
        name: deletedUser.name,
        email: deletedUser.email,
        role: deletedUser.role,
        createdAt: deletedUser.createdAt,
        updatedAt: deletedUser.updatedAt
    };

    return sendSuccess(res, 200, "User deleted successfully", safeUser);
}

export {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
