import { tickets, ticketHistory, comments } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// get all ticket function
function getAllTickets(req: Request, res: Response) {

    // get authenticated user
    const user = req.user!;

    // admin can access all tickets
    if(user.role === "admin") {
        return sendSuccess(res, 200, "All tickets are fetched successfully!", tickets)
    }

    // get tickets assigned to the logged-in agent
    const assignedTickets = tickets.filter((ticket) => ticket.assignedTo === user.id);


    return sendSuccess(res, 200, "All tickets are fetched successfully!", assignedTickets);
}

// ticket by id function
function getTicketById(req: Request, _res: Response) {
    const ticketId = Number(req.params.id);

    const ticket = tickets.find(
        (item) => item.id === ticketId
    );

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // checks the users
    const user = req.user!;

    // check ticket ownership and assignment
    if(user.role === "user" && ticket.createdBy !== user.id) {
        throw new ApiError(403, "You do not have permission to access this ticket!");
    }

    if(user.role === "agent" && ticket.assignedTo !== user.id) {
        throw new ApiError(403, "You do not have permission to access this ticket!!");
    }

    return sendSuccess(_res, 200, "Ticket retrieved successfully", ticket);
}

// create ticket function
function createTicket(req: Request, res: Response) {
    const { title, description, status, priority } = req.body;

    // Check for duplicate ticket title
    const isDuplicate = tickets.some(
        (item) => item.title.toLowerCase() === title.toLowerCase()
    );

    if (isDuplicate) {
        throw new ApiError(409, "Ticket already exists");
    }

    // generating new ID
    const newId = tickets.length > 0
        ? Math.max(...tickets.map((item) => item.id)) + 1
        : 1;

    // create new ticket
    const newTicket = {
        id: newId,
        title,
        description,
        status,
        priority,
        createdBy: req.user!.id,
        assignedTo: null
    };

    // storing the new ticket
    tickets.push(newTicket);

    // generate ticket creation history
    const historyId = Math.max(0, ...ticketHistory.map(item => item.id)) + 1;

    ticketHistory.push({
        id: historyId,
        ticketId: newTicket.id,
        action: "ticket-created",
        oldValue: "",
        newValue: newTicket.title,
        createdAt: new Date().toISOString()
    });

    // send success response
    return sendSuccess(res, 201, "Ticket created successfully", newTicket);
}

// update ticket function
function updateTicket(req: Request, res: Response) {
    const ticketId = Number(req.params.id);

    const ticket = tickets.find(item => item.id === ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!");
    }
    
    // check ticket assignment
    const user = req.user!;

    if(user.role === "agent" && ticket.assignedTo !== user.id) {
        throw new ApiError(403, "You do not have permission to update this ticket!!");
    }

    const { title, description, status, priority } = req.body;

    // storing old ticket values
    const oldTitle = ticket.title;
    const oldDescription = ticket.description;
    const oldStatus = ticket.status;
    const oldPriority = ticket.priority;

    // Check for duplicate ticket title
    const isDuplicate = tickets.some(
        (item) =>
            item.id !== ticketId &&
            item.title.toLowerCase() === title.toLowerCase()
    );

    if (isDuplicate) {
        throw new ApiError(409, "Ticket already exists");
    }

    // Check whether submitted data is the same as existing data
    if (
        oldTitle === title &&
        oldDescription === description &&
        oldStatus === status &&
        oldPriority === priority
    ) {
        throw new ApiError(400, "No changes detected in ticket data");
    }

    // Generate history for title changes
    if (oldTitle !== title) {
        ticketHistory.push({
            id: Math.max(0, ...ticketHistory.map(item => item.id)) + 1,
            ticketId: ticket.id,
            action: "title-updated",
            oldValue: oldTitle,
            newValue: title,
            createdAt: new Date().toISOString()
        });
    }

    // Generate history for description changes
    if (oldDescription !== description) {
        ticketHistory.push({
            id: Math.max(0, ...ticketHistory.map(item => item.id)) + 1,
            ticketId: ticket.id,
            action: "description-updated",
            oldValue: oldDescription,
            newValue: description,
            createdAt: new Date().toISOString()
        });
    }

    // Generate history for status changes
    if (oldStatus !== status) {
        ticketHistory.push({
            id: Math.max(0, ...ticketHistory.map(item => item.id)) + 1,
            ticketId: ticket.id,
            action: "status-updated",
            oldValue: oldStatus,
            newValue: status,
            createdAt: new Date().toISOString()
        });
    }

    // Generate history for priority changes
    if (oldPriority !== priority) {
        ticketHistory.push({
            id: Math.max(0, ...ticketHistory.map(item => item.id)) + 1,
            ticketId: ticket.id,
            action: "priority-updated",
            oldValue: oldPriority,
            newValue: priority,
            createdAt: new Date().toISOString()
        });
    }

    // update ticket properties
    ticket.title = title;
    ticket.description = description;
    ticket.status = status;
    ticket.priority = priority;

    return sendSuccess(res, 200, "Ticket is modified!", ticket);
}

// delete ticket function
function deleteTicket(req: Request, res: Response) {
    const ticketId = Number(req.params.id);

    // find the ticket index
    const index = tickets.findIndex((item) => item.id === ticketId);

    if (index === -1) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // delete associated comments
    for (let i = comments.length - 1; i >= 0; i--) {
        if (comments[i].ticketId === ticketId) {
            comments.splice(i, 1);
        }
    }

    // delete associated ticket history
    for (let i = ticketHistory.length - 1; i >= 0; i--) {
        if (ticketHistory[i].ticketId === ticketId) {
            ticketHistory.splice(i, 1);
        }
    }

    // delete the ticket
    const deletedTicket = tickets.splice(index, 1);

    return sendSuccess(
        res,
        200,
        "Ticket deleted successfully",
        deletedTicket[0]
    );
}

export {
    getAllTickets,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket
};
