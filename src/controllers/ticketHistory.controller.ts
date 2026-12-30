
import { ticketHistory, tickets } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// Get all ticket history
function getAllTicketHistory(req: Request, res: Response) {
    
    // get authenticated user
    const user = req.user!;
    
    // admin can access all ticket history
    if(user.role === "admin") {
        return sendSuccess(res, 200, "All ticket history records are fetched successfully!!", ticketHistory);
    }

    // get ticket assigned to the logged-in agent
    const  assignedTicketIds = tickets.filter((ticket) => ticket.assignedTo === user.id)
        .map((ticket) => ticket.id);

    // get history only for assigned tickets
    const history = ticketHistory.filter((item) => assignedTicketIds.includes(item.ticketId));

    return sendSuccess(
        res,
        200,
        "All ticket history records are fetched successfully!",
        history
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

    // find the ticket associated with this history
    const ticket = tickets.find(
        (item) => item.id === history.ticketId
    );

    if(!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // get authenticated user
    const user = req.user!;

    // check ticket ownership and assignment
    if(user.role === "user" && ticket.createdBy !== user.id) {
        throw new ApiError(403, "You do not have permission to access this ticket history");
    }

    if(user.role === "agent" && ticket.assignedTo !== user.id) {
        throw new ApiError(403, "You do not have permission to access this ticket history");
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

    // get authenticated user
    const user = req.user!;

    // check ticket ownership and assignment
    if(user.role === "user" && ticket.createdBy !== user.id) {
        throw new ApiError(403, "You do not have permission to access this ticket history!!");
    }

    if(user.role === "agent" && ticket.assignedTo !== user.id) {
        throw new ApiError(403, "You do not have permission to access this ticket history!");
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
