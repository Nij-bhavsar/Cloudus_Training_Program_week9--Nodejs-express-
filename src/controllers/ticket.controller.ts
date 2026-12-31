import Ticket from "../models/ticket.model.js";
import TicketHistory from "../models/ticketHistory.model.js";
import Comment from "../models/comment.model.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";
import type { TicketDocument } from "../models/ticket.model.js";

// escape special regex characters
function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// convert ticket document into response object
function formatTicket(ticket: TicketDocument) {
    return {
        id: ticket._id.toString(),
        title: ticket.title,
        description: ticket.description,
        status: ticket.status,
        priority: ticket.priority,
        createdBy: ticket.createdBy.toString(),
        assignedTo: ticket.assignedTo
            ? ticket.assignedTo.toString()
            : null
    };
}

// get all tickets function
async function getAllTickets(req: Request, res: Response) {

    // get authenticated user
    const user = req.user!;

    // admin can access all tickets
    if (user.role === "admin") {
        const tickets = await Ticket.find();

        return sendSuccess(
            res,
            200,
            "All tickets are fetched successfully!",
            tickets.map(formatTicket)
        );
    }

    // get tickets assigned to the logged-in agent
    const assignedTickets = await Ticket.find({
        assignedTo: user.id
    });

    return sendSuccess(
        res,
        200,
        "All tickets are fetched successfully!",
        assignedTickets.map(formatTicket)
    );
}

// ticket by id function
async function getTicketById(req: Request, res: Response) {
    const ticketId = req.params.id;

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // checks the users
    const user = req.user!;

    // check ticket ownership and assignment
    if (
        user.role === "user" &&
        ticket.createdBy.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this ticket!"
        );
    }

    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this ticket!!"
        );
    }

    return sendSuccess(
        res,
        200,
        "Ticket retrieved successfully",
        formatTicket(ticket)
    );
}

// create ticket function
async function createTicket(req: Request, res: Response) {
    const { title, description, status, priority } = req.body;

    // check for duplicate ticket title
    const isDuplicate = await Ticket.findOne({
        title: {
            $regex: `^${escapeRegex(title)}$`,
            $options: "i"
        }
    });

    if (isDuplicate) {
        throw new ApiError(409, "Ticket already exists");
    }

    // create new ticket
    const newTicket = await Ticket.create({
        title,
        description,
        status,
        priority,
        createdBy: req.user!.id,
        assignedTo: null
    });

    // generate ticket creation history
    await TicketHistory.create({
        ticketId: newTicket._id,
        action: "ticket-created",
        oldValue: "",
        newValue: newTicket.title
    });

    // send success response
    return sendSuccess(
        res,
        201,
        "Ticket created successfully",
        formatTicket(newTicket)
    );
}

// update ticket function
async function updateTicket(req: Request, res: Response) {
    const ticketId = req.params.id;

    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!");
    }

    // check ticket assignment
    const user = req.user!;

    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to update this ticket!!"
        );
    }

    const { title, description, status, priority } = req.body;

    // storing old ticket values
    const oldTitle = ticket.title;
    const oldDescription = ticket.description;
    const oldStatus = ticket.status;
    const oldPriority = ticket.priority;

    // check for duplicate ticket title
    const isDuplicate = await Ticket.findOne({
        title: {
            $regex: `^${escapeRegex(title)}$`,
            $options: "i"
        },
        _id: { $ne: ticketId }
    });

    if (isDuplicate) {
        throw new ApiError(409, "Ticket already exists");
    }

    // check whether submitted data is the same as existing data
    if (
        oldTitle === title &&
        oldDescription === description &&
        oldStatus === status &&
        oldPriority === priority
    ) {
        throw new ApiError(
            400,
            "No changes detected in ticket data"
        );
    }

    // store history records for changed fields
    const historyEntries = [];

    if (oldTitle !== title) {
        historyEntries.push({
            ticketId: ticket._id,
            action: "title-updated",
            oldValue: oldTitle,
            newValue: title
        });
    }

    if (oldDescription !== description) {
        historyEntries.push({
            ticketId: ticket._id,
            action: "description-updated",
            oldValue: oldDescription,
            newValue: description
        });
    }

    if (oldStatus !== status) {
        historyEntries.push({
            ticketId: ticket._id,
            action: "status-updated",
            oldValue: oldStatus,
            newValue: status
        });
    }

    if (oldPriority !== priority) {
        historyEntries.push({
            ticketId: ticket._id,
            action: "priority-updated",
            oldValue: oldPriority,
            newValue: priority
        });
    }

    // update ticket properties
    ticket.title = title;
    ticket.description = description;
    ticket.status = status;
    ticket.priority = priority;

    await ticket.save();

    // save ticket history
    await TicketHistory.insertMany(historyEntries);

    return sendSuccess(
        res,
        200,
        "Ticket is modified!",
        formatTicket(ticket)
    );
}

// delete ticket function
async function deleteTicket(req: Request, res: Response) {
    const ticketId = req.params.id;

    // find the ticket
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // delete associated comments
    await Comment.deleteMany({ ticketId: ticket._id });

    // delete associated ticket history
    await TicketHistory.deleteMany({ ticketId: ticket._id });

    // delete the ticket
    await Ticket.findByIdAndDelete(ticketId);

    return sendSuccess(
        res,
        200,
        "Ticket deleted successfully",
        formatTicket(ticket)
    );
}

export {
    getAllTickets,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket
};
