import {ticketHistory, tickets} from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// all ticket history function
function getAllTicketHistory(_req: Request, res: Response) {
    return sendSuccess(res, 200, "All ticket history records are fetched successfully!", ticketHistory)
}

// ticket history by id function
function getTicketHistoryById(_req: Request, res: Response) {
    const historyId = Number(_req.params.id);

    // validate ticket history ID
    if (!Number.isInteger(historyId) || historyId <= 0) {
        throw new ApiError(400, "Invalid ticket history ID");
    }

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

// ticket history by ticket id function
function getTicketHistoryByTicketId(_req: Request, res: Response) {
    const ticketId = Number(_req.params.ticketId);

    // validate ticket ID
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
        throw new ApiError(400, "Invalid ticket ID");
    }

    // check whether ticket exists
    const ticket = tickets.find(
        (item) => item.id === ticketId
    );

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // find history records for the ticket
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