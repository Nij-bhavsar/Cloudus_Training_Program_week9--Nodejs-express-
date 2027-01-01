import express from "express";
import { registerUser, loginUser, logoutUser } from "../controllers/auth.controller.js";
import validateRequest from "../middleware/validateRequest.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";
import authenticateUser from "../middleware/auth.js";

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

// logout user
router.post(
    "/logout", 
    authenticateUser,
    logoutUser
)

export default router;
