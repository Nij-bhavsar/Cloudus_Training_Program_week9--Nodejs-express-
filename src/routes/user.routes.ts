
import express from 'express';

import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} from '../controllers/user.controller.js';

import validateRequest from '../middleware/validateRequest.js';

import {
    createUserSchema,
    updateUserSchema,
    userIdParamSchema
} from '../validators/user.validator.js';

const router = express.Router();

// for showing all users
router.get("/", getAllUsers);

// for showing user by id
router.get(
    "/:id",
    validateRequest(userIdParamSchema),
    getUserById
);

// for creating user
router.post(
    "/",
    validateRequest(createUserSchema),
    createUser
);

// for updating the user
router.put(
    "/:id",
    validateRequest(updateUserSchema),
    updateUser
);

// for deleting user
router.delete(
    "/:id",
    validateRequest(userIdParamSchema),
    deleteUser
);

export default router;
