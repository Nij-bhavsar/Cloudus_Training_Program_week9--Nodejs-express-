import express from 'express';
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} from '../controllers/user.controller.js';

const router = express.Router();

// for showing all users
router.get("/", getAllUsers);

// for showing user by id
router.get("/:id", getUserById);

// for creating user
router.post("/", createUser);

// for updating the user
router.put("/:id", updateUser);

// for deleting user
router.delete("/:id", deleteUser);

export default router;