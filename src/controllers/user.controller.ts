
import { users } from "../data/store.js";
import type { User } from "../Interfaces/user.interface.js";
import { sendSuccess } from "../utils/response.js";
import ApiError from "../utils/ApiError.js";
import type { Request, Response } from "express";
import bcrypt from "bcrypt";

// get all users function
function getAllUsers(_req: Request, res: Response) {

    // create a new array without password
    const safeUsers = users.map((user) => {
        const { password: _password, ...safeUser } = user;

        return safeUser;
    });

    return sendSuccess(res, 200, "All Users are fetched successfully!", safeUsers);
}

// get user by id function
function getUserById(req: Request, res: Response) {
    const userId = Number(req.params.id);

    // find user by id
    const user = users.find(
        (item) => item.id === userId
    );

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    // remove password from user response
    const { password: _password, ...safeUser } = user;

    return sendSuccess(res, 200, "User retrieved successfully", safeUser);
}

// to create user function
async function createUser(req: Request, res: Response) {
    const { name, email, password, role } = req.body;

    // normalize email
    const userEmail = email.toLowerCase();

    // check for duplicate email
    const isDuplicateEmail = users.some(
        (item) => item.email.toLowerCase() === userEmail
    );

    if (isDuplicateEmail) {
        throw new ApiError(409, "Email is already registered");
    }

    const userRole = role as User["role"];

    // hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // generating new ID
    const newId = users.length > 0
        ? Math.max(...users.map((item) => item.id)) + 1
        : 1;

    // generating current time
    const currentTime = new Date().toISOString();

    // create new user
    const newUser = {
        id: newId,
        name,
        email: userEmail,
        password: hashedPassword,
        role: userRole,
        createdAt: currentTime,
        updatedAt: currentTime
    };

    // remove password from response
    const { password: _password, ...safeUser } = newUser;

    // storing the new user
    users.push(newUser);

    // send success response
    return sendSuccess(res, 201, "User created successfully", safeUser);
}

// update user function
async function updateUser(req: Request, res: Response) {
    const userId = Number(req.params.id);

    // find user
    const user = users.find(item => item.id === userId);

    if (!user) {
        throw new ApiError(404, "User does not exist!");
    }

    const { name, email, password, role } = req.body;

    // normalize email
    const userEmail = email.toLowerCase();

    const userRole = role as User["role"];

    // check duplicate email
    const isDuplicateEmail = users.some(
        item => item.id !== userId &&
            item.email.toLowerCase() === userEmail
    );

    if (isDuplicateEmail) {
        throw new ApiError(409, "Email is already registered");
    }

    // check whether any data has changed
    const isUnmodified =
        user.name === name &&
        user.email.toLowerCase() === userEmail &&
        user.role === userRole;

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
    user.role = userRole;
    user.updatedAt = new Date().toISOString();

    // remove password from response
    const { password: _password, ...safeUser } = user;

    return sendSuccess(res, 200, "User updated successfully!", safeUser);
}

// delete user function
function deleteUser(req: Request, res: Response) {
    const userId = Number(req.params.id);

    // find the user index
    const index = users.findIndex((item) => item.id === userId);

    if (index === -1) {
        throw new ApiError(404, "User does not exist");
    }

    // delete the user
    const deletedUser = users.splice(index, 1);

    // access the deleted user object
    const userData = deletedUser[0];

    // remove password hash from response
    const { password: _password, ...safeUser } = userData;

    return sendSuccess(res, 200, "User deleted successfully", safeUser);
}

export {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
