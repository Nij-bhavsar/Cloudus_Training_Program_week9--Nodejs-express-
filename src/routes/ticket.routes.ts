import express from 'express';
import {
    getAllTickets,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket
} from '../controllers/ticket.controller.js'

const router = express.Router();

// get all tickets
router.get("/", getAllTickets);

// get ticket by id
router.get("/:id", getTicketById);

// creating new ticket
router.post("/", createTicket);

// updating the ticket
router.put("/:id", updateTicket);

// deleting the ticket
router.delete("/:id", deleteTicket);

export default router;