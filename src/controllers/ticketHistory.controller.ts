import TicketHistory from "../models/ticketHistory.model.js";
import Ticket from "../models/ticket.model.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";
import type { TicketHistoryDocument } from "../models/ticketHistory.model.js";

// convert ticket history document into response object
function formatTicketHistory(history: TicketHistoryDocument) {
    return {
        id: history._id.toString(),
        ticketId: history.ticketId.toString(),
        action: history.action,
        oldValue: history.oldValue,
        newValue: history.newValue,
        createdAt: history.createdAt.toISOString()
    };
}

// Get all ticket history
async function getAllTicketHistory(req: Request, res: Response) {

    // get authenticated user
    const user = req.user!;

    // admin can access all ticket history
    if (user.role === "admin") {
        const history = await TicketHistory.find();

        return sendSuccess(
            res,
            200,
            "All ticket history records are fetched successfully",
            history.map(formatTicketHistory)
        );
    }

    // get tickets assigned to the logged-in agent
    const assignedTickets = await Ticket.find({
        assignedTo: user.id
    }).select("_id");

    const assignedTicketIds = assignedTickets.map(
        (ticket) => ticket._id
    );

    // get history only for assigned tickets
    const history = await TicketHistory.find({
        ticketId: { $in: assignedTicketIds }
    });

    return sendSuccess(
        res,
        200,
        "All ticket history records are fetched successfully",
        history.map(formatTicketHistory)
    );
}

// Get ticket history by ID
async function getTicketHistoryById(req: Request, res: Response) {
    const historyId = req.params.id;

    // find history record
    const history = await TicketHistory.findById(historyId);

    if (!history) {
        throw new ApiError(404, "Ticket history does not exist!!");
    }

    // find the ticket associated with this history
    const ticket = await Ticket.findById(history.ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!!");
    }

    // get authenticated user
    const user = req.user!;

    // check ticket ownership and assignment
    if (
        user.role === "user" &&
        ticket.createdBy.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this ticket history!!!"
        );
    }

    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this ticket history!!!"
        );
    }

    return sendSuccess(
        res,
        200,
        "Ticket history retrieved successfully",
        formatTicketHistory(history)
    );
}

// Get ticket history by ticket ID
async function getTicketHistoryByTicketId(req: Request, res: Response) {
    const ticketId = req.params.ticketId;

    // check whether ticket exists
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!!");
    }

    // get authenticated user
    const user = req.user!;

    // check ticket ownership and assignment
    if (
        user.role === "user" &&
        ticket.createdBy.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this ticket history!!!"
        );
    }

    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this ticket history!!!"
        );
    }

    // find history records for the ticket
    const history = await TicketHistory.find({
        ticketId: ticket._id
    });

    return sendSuccess(
        res,
        200,
        "Ticket history retrieved successfully",
        history.map(formatTicketHistory)
    );
}

export {
    getAllTicketHistory,
    getTicketHistoryById,
    getTicketHistoryByTicketId
};
