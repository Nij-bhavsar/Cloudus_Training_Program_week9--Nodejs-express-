import { users } from "../data/store.js";
import type { User } from "../Interfaces/user.interface.js";
import { sendSuccess } from "../utils/response.js";
import ApiError from "../utils/ApiError.js";
import type {Request, Response} from "express";
import bcrypt from "bcrypt";

// get all users function
function getAllUsers(_req: Request, res: Response) {

    // create a new array without password
    const safeUsers = users.map((user) => {
        const{password: _password, ...safeUser} = user;

        return safeUser;
    });

    return sendSuccess(res, 200, "All Users are fetched successfully!", safeUsers);
}

// get user by id function
function getUserById(_req: Request, _res: Response) {
    const userId = Number(_req.params.id);

    // Validate user ID
    if (!Number.isInteger(userId) || userId <= 0) {
        throw new ApiError(400, 'Invalid user ID');
    }
   
    // finds the user id
    const user = users.find(
        (item) => item.id === userId
    );

    if(!user) {
        throw new ApiError(404, `User does not exist`);
    }

    // remove password from user response
    const { password: _password, ...safeUser} = user;

    return sendSuccess(_res, 200, "User retrieved successfully", safeUser);
}

// to create user function
async function createUser (req: Request, res: Response) {
    const {name, email, password, role} = req.body;

    // to validate the user name
    if(typeof name !== 'string' || !name.trim()) {
        throw new ApiError(400, 'User name is required');
    }

    // to remove unnecessary whitespace
    const userName = name.trim();

    // validate user email
    if (typeof email !== 'string' || !email.trim()) {
        throw new ApiError(400, 'User email is required');
    }

    // handles the uppercase
    const userEmail = email.trim().toLowerCase();

    // checks the email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(userEmail)) {
        throw new ApiError(400, 'Invalid email format');
    }

    // check for duplicate email
    const isDuplicateEmail = users.some(
        (item) => item.email.toLowerCase() === userEmail
    );

    if (isDuplicateEmail) {
        throw new ApiError(409, 'Email is already registered');
    }

    // validate user password
    if (typeof password !== 'string' || password.length < 8) {
        throw new ApiError(400, 'Password must be at least 8 characters long');
    }

    // bcrypt supports 72 bytes
    if (Buffer.byteLength(password, 'utf8') > 72) {
        throw new ApiError(400, 'Password must not exceed 72 bytes');
    }

    const allowedRoles: string[] = ["admin", "agent", "user"];

    if(typeof role !== 'string' || !allowedRoles.includes(role)) {
        throw new ApiError(400, 'Invalid user role!');
    }

    const userRole = role as User["role"];

    const hashedPassword = await bcrypt.hash(password, 12);

    // generating new ID
    const newId = users.length > 0
        ? Math.max(...users.map((item) => item.id)) + 1
        :1;

    // generating current time
    const currentTime = new Date().toISOString();

    // create new user
    const newUser = {
        id: newId,
        name: userName,
        email: userEmail,
        password: hashedPassword,
        role: userRole,
        createdAt: currentTime,
        updatedAt: currentTime
    };

    const { password: _password, ...safeUser } = newUser;

    // storing the new user
    users.push(newUser);

    // send success response
    return sendSuccess(res, 201,"User created successfully", safeUser)
}

// update user function
async function updateUser(req: Request, res: Response) {
    const userId = Number(req.params.id);

    // validate user ID
    if (!Number.isInteger(userId) || userId <= 0) {
        throw new ApiError(400, 'Invalid user!');
    }

    // find user
    const user = users.find(item => item.id === userId);

    if (!user) {
        throw new ApiError(404, 'User does not exist!');
    }

    const { name, email, password, role } = req.body;

    // validate name
    if (typeof name !== 'string' || !name.trim()) {
        throw new ApiError(400, 'User name is required');
    }

    const userName = name.trim();

    // validate email
    if (typeof email !== 'string' || !email.trim()) {
        throw new ApiError(400, 'User email is required');
    }

    const userEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(userEmail)) {
        throw new ApiError(400, 'Invalid email format');
    }

    // validate password
    if (typeof password !== 'string' || password.length < 8) {
        throw new ApiError(400, 'Password must be at least 8 characters long');
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
        throw new ApiError(400, 'Password must not exceed 72 bytes');
    }

    // validate role
    const allowedRoles: string[] = ["admin", "agent", "user"];

    if (typeof role !== 'string' || !allowedRoles.includes(role)) {
        throw new ApiError(400, 'Invalid user role!');
    }

    const userRole = role as User["role"];

    // check duplicate email
    const isDuplicateEmail = users.some(
        item => item.id !== userId && item.email === userEmail
    );

    if (isDuplicateEmail) {
        throw new ApiError(409, 'Email is already registered');
    }

    // check whether any data has changed
    const isUnmodified =
        user.name === userName &&
        user.email === userEmail &&
        user.role === userRole;

    // compare the new password with existing password hash
    const isSamePassword = await bcrypt.compare(password, user.password);

    if (isUnmodified && isSamePassword) {
        throw new ApiError(400, 'No change in user-data!');
    }

    // hash the new password
    const hashedPassword = isSamePassword
        ? user.password
        : await bcrypt.hash(password, 12);

    // update user information
    user.name = userName;
    user.email = userEmail;
    user.password = hashedPassword;
    user.role = userRole;
    user.updatedAt = new Date().toISOString();

    // remove password from response
    const { password: _password, ...safeUser } = user;

    return sendSuccess(res, 200, 'User updated successfully!', safeUser);
}

// delete user function
function deleteUser(req: Request, res: Response) {
    const userId = Number(req.params.id);

    // validates the user id
    if(!Number.isInteger(userId) || userId <= 0) {
        throw new ApiError(400, 'Invalid user');
    }

    const user = users.find(item => item.id === userId);

    if(!user) {
        throw new ApiError(404, 'User does not exist');
    }

    // find the user index
    const index = users.findIndex((item) => item.id === userId);

    // deletes the user
    const deletedUser = users.splice(index, 1);

    // access the delete user object
    const userData = deletedUser[0];

    // removes password hash from response
    const { password: _password, ...safeUser } = userData;

    return sendSuccess(res, 200, 'User deleted successfully', safeUser );
}

export {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};
