import express from 'express';

import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} from '../controllers/user.controller.js';

import validateRequest from '../middleware/validateRequest.js';
import authenticateUser from '../middleware/auth.js';
import authorizeRoles from '../middleware/authorizeRoles.js';

import {
    createUserSchema,
    updateUserSchema,
    userIdParamSchema
} from '../validators/user.validator.js';

const router = express.Router();

// protect all user routes
router.use(authenticateUser);

// for showing all users
router.get("/", authorizeRoles("admin"),getAllUsers);

// for showing user by id
router.get(
    "/:id",
    authorizeRoles("admin"),
    validateRequest(userIdParamSchema),
    getUserById
);

// for creating user
router.post(
    "/",
    authorizeRoles("admin"),
    validateRequest(createUserSchema),
    createUser
);

// for updating the user
router.put(
    "/:id",
    authorizeRoles("admin"),
    validateRequest(updateUserSchema),
    updateUser
);

// for deleting user
router.delete(
    "/:id",
    authorizeRoles("admin"),
    validateRequest(userIdParamSchema),
    deleteUser
);

export default router;
