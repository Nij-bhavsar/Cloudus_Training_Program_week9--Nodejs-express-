import express from 'express';

import {
    getAllTickets,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket
} from '../controllers/ticket.controller.js';

import validateRequest from '../middleware/validateRequest.js';
import authenticateUser from '../middleware/auth.js';
import authorizeRoles from '../middleware/authorizeRoles.js';

import {
    createTicketSchema,
    updateTicketSchema,
    ticketIdParamSchema
} from '../validators/ticket.validator.js';

const router = express.Router();

// protected route
router.use(authenticateUser);

// get all tickets
router.get(
    "/",
    authorizeRoles("admin", "agent"),
    getAllTickets);

// get ticket by id
router.get(
    "/:id",
    authorizeRoles("admin", "agent", "user"),
    validateRequest(ticketIdParamSchema),
    getTicketById
);

// creating new ticket
router.post(
    "/",
    authorizeRoles("admin", "agent", "user"),
    validateRequest(createTicketSchema),
    createTicket
);

// updating the ticket
router.put(
    "/:id",
    authorizeRoles("admin", "agent"),
    validateRequest(updateTicketSchema),
    updateTicket
);

// deleting the ticket
router.delete(
    "/:id",
    authorizeRoles("admin"),
    validateRequest(ticketIdParamSchema),
    deleteTicket
);

export default router;
