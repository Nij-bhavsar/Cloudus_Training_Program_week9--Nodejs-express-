import express from "express";
import {
    getAllTicketHistory, 
    getTicketHistoryById,
    getTicketHistoryByTicketId
} from '../controllers/ticketHistory.controller.js';
const router = express.Router();

// to get all ticket history
router.get("/", getAllTicketHistory);

// to get ticket history by id
router.get("/:id", getTicketHistoryById);

// to get ticket history by ticketId
router.get("/ticket/:ticketId", getTicketHistoryByTicketId)

export default router;