import express from "express";
import {
    getAllTicketHistory,
    getTicketHistoryById,
    getTicketHistoryByTicketId
} from "../controllers/ticketHistory.controller.js";

import validateRequest from "../middleware/validateRequest.js";

import {
    ticketHistoryIdParamSchema,
    ticketHistoryTicketIdParamSchema
} from "../validators/ticketHistory.validator.js";

const router = express.Router();

// Get all ticket history
router.get("/", getAllTicketHistory);

// Get ticket history by ID
router.get(
    "/:id",
    validateRequest(ticketHistoryIdParamSchema),
    getTicketHistoryById
);

// Get ticket history by ticket ID
router.get(
    "/ticket/:ticketId",
    validateRequest(ticketHistoryTicketIdParamSchema),
    getTicketHistoryByTicketId
);

export default router;