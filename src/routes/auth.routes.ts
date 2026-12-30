import express from "express";
import { registerUser, loginUser } from "../controllers/auth.controller.js";
import validateRequest from "../middleware/validateRequest.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";

const router = express.Router();

// register user
router.post(
    "/register",
    validateRequest(registerSchema),
    registerUser
);

// login user
router.post(
    "/login",
    validateRequest(loginSchema),
    loginUser
);

export default router;
