
import { ticketHistory, tickets } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// Get all ticket history
function getAllTicketHistory(_req: Request, res: Response) {
    return sendSuccess(
        res,
        200,
        "All ticket history records are fetched successfully!",
        ticketHistory
    );
}

// Get ticket history by ID
function getTicketHistoryById(req: Request, res: Response) {
    const historyId = Number(req.params.id);

    const history = ticketHistory.find(
        (item) => item.id === historyId
    );

    if (!history) {
        throw new ApiError(404, "Ticket history does not exist");
    }

    return sendSuccess(
        res,
        200,
        "Ticket history retrieved successfully!",
        history
    );
}

// Get ticket history by ticket ID
function getTicketHistoryByTicketId(req: Request, res: Response) {
    const ticketId = Number(req.params.ticketId);

    // Check whether ticket exists
    const ticket = tickets.find(
        (item) => item.id === ticketId
    );

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // Find history records for the ticket
    const history = ticketHistory.filter(
        (item) => item.ticketId === ticketId
    );

    return sendSuccess(
        res,
        200,
        "Ticket history retrieved successfully!",
        history
    );
}

export {
    getAllTicketHistory,
    getTicketHistoryById,
    getTicketHistoryByTicketId
};
