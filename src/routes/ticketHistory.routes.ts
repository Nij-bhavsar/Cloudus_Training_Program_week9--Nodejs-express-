import express from "express";
import {
    getAllTicketHistory,
    getTicketHistoryById,
    getTicketHistoryByTicketId
} from "../controllers/ticketHistory.controller.js";

import validateRequest from "../middleware/validateRequest.js";
import authenticateUser from "../middleware/auth.js";
import authorizeRoles from "../middleware/authorizeRoles.js";

import {
    ticketHistoryIdParamSchema,
    ticketHistoryTicketIdParamSchema
} from "../validators/ticketHistory.validator.js";

const router = express.Router();

// protected routes
router.use(authenticateUser);

// Get all ticket history
router.get(
    "/",
    authorizeRoles("admin", "agent"), 
    getAllTicketHistory);

// Get ticket history by ID
router.get(
    "/:id",
    authorizeRoles("admin", "agent", "user"),
    validateRequest(ticketHistoryIdParamSchema),
    getTicketHistoryById
);

// Get ticket history by ticket ID
router.get(
    "/ticket/:ticketId",
    authorizeRoles("admin", "agent", "user"),
    validateRequest(ticketHistoryTicketIdParamSchema),
    getTicketHistoryByTicketId
);

export default router;