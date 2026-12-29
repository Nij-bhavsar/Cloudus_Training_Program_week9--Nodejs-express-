import express from 'express';

import {
    getAllTickets,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket
} from '../controllers/ticket.controller.js';

import validateRequest from '../middleware/validateRequest.js';

import {
    createTicketSchema,
    updateTicketSchema,
    ticketIdParamSchema
} from '../validators/ticket.validator.js';

const router = express.Router();

// get all tickets
router.get("/", getAllTickets);

// get ticket by id
router.get(
    "/:id",
    validateRequest(ticketIdParamSchema),
    getTicketById
);

// creating new ticket
router.post(
    "/",
    validateRequest(createTicketSchema),
    createTicket
);

// updating the ticket
router.put(
    "/:id",
    validateRequest(updateTicketSchema),
    updateTicket
);

// deleting the ticket
router.delete(
    "/:id",
    validateRequest(ticketIdParamSchema),
    deleteTicket
);

export default router;
