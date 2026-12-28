import { tickets } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

const ticketStatus: string[] = ["to-open", "on-progress", "solved"]
const ticketPriority: string[] = ["low", "medium", "high"]

// all ticket function
function getAllTickets(_req: Request, res: Response) {
    return sendSuccess(res, 200, "All tickets are fetched successfully!", tickets);
}

// ticket by id function
function getTicketById(_req: Request, _res: Response) {
    const ticketId = Number(_req.params.id);

    // Validate ticket ID
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
        throw new ApiError(400, 'Invalid ticket ID');
    }
   
    const ticket = tickets.find(
        (item) => item.id === ticketId
    );

    if(!ticket) {
        throw new ApiError(404, `ticket does not exist`);
    }

    return sendSuccess(_res, 200, "ticket retrieved successfully", ticket);
}

// create ticket function
function createTicket (req: Request, res: Response) {
    const {title, description, status, priority} = req.body;

    // to validate the ticket title
    if(typeof title!== 'string' || !title.trim()) {
        throw new ApiError(400, 'ticket title is required');
    }

    // to validate the ticket description
    if(typeof description!== 'string' || !description.trim()) {
        throw new ApiError(400, 'ticket description is required');
    }

    // to validate the status
    if(typeof status!== 'string' || !ticketStatus.includes(status)) {
        throw new ApiError(400, 'Invalid ticket status');
    }

    // to validate the status prefrence
    if(typeof priority!== 'string' || !ticketPriority.includes(priority)) {
        throw new ApiError(400, 'Invalid ticket priority');
    }

    // to remove unnecessary whitespace
    const ticketTitle = title.trim();
    const ticketDescription = description.trim();

    // Check for duplicate ticket title
    const isDuplicate = tickets.some(
        (item) => item.title.toLowerCase() === ticketTitle.toLowerCase()
    );

    if (isDuplicate) {
        throw new ApiError(409, "Ticket already exists");
    }

    // generating new ID
    const newId = tickets.length > 0
        ? Math.max(...tickets.map((item) => item.id)) + 1
        :1;

    // create new ticket
    const newTicket = {
        id: newId,
        title: ticketTitle,
        description: ticketDescription,
        status,
        priority
    };

    // storing the new ticket
    tickets.push(newTicket);

    // send success response
    return sendSuccess(res, 201,"ticket created successfully", newTicket)
}

// update ticket function

function updateTicket (req: Request, res: Response) {
    const ticketId = Number(req.params.id);

    // validate the ticket id
    if(!Number.isInteger(ticketId) || ticketId <= 0) {
        throw new ApiError(400, 'Invalid ticket ID');
    }

    const ticket = tickets.find(item => item.id === ticketId);

    if(!ticket) {
        throw new ApiError(404, 'Ticket does not exist!');
    }

    const {title, description, status, priority} =req.body;
    
    // validates the ticket title
    if(typeof title !== 'string' || !title.trim()) {
        throw new ApiError(400, 'Ticket title is required!');
    }

    // validate the ticket description
    if(typeof description !== 'string' || !description.trim()) {
        throw new ApiError(400, 'Ticket description is required!');
    }
    
    // validate the ticket priority
    if(typeof priority !== 'string' || !ticketPriority.includes(priority)) {
        throw new ApiError(400, 'Invalid ticket priority');
    }
    
    // validate the status
    if(typeof status !== 'string' || !ticketStatus.includes(status)) {
        throw new ApiError(400, 'Invalid ticket status');
    }

    // update ticket properties
    ticket.title = title.trim();
    ticket.description = description.trim();

    // Check for duplicate ticket title
    const isDuplicate = tickets.some(
        (item) =>
            item.id !== ticketId &&
            item.title.toLowerCase() === title.trim().toLowerCase()
    );

    if (isDuplicate) {
        throw new ApiError(409, "Ticket already exists");
    }

    // Check whether submitted data is the same as existing data
    if (
        ticket.title === title &&
        ticket.description === description &&
        ticket.status === status &&
        ticket.priority === priority
    ) {
        throw new ApiError(400, "No changes detected in ticket data");
    }
    
    ticket.status = status;
    ticket.priority = priority;

    return sendSuccess(res, 200, 'ticket is modified!', ticket);
}

// delete ticket function
function deleteTicket(req: Request, res: Response) {
    const ticketId = Number(req.params.id);

    // validates the id
    if(!Number.isInteger(ticketId) || ticketId <= 0) {
        throw new ApiError(400, 'invalid ticket');
    }

    // find the ticket index
    const index = tickets.findIndex((item) => item.id === ticketId);

    if(index === -1) {
        throw new ApiError(404, "Ticket does not exist")
    }

    // deletes the ticket
    const deleteTicket = tickets.splice(index, 1);

    return sendSuccess(res, 200, 'ticket deleted successfully', deleteTicket[0] );
}

export {
    getAllTickets,
    getTicketById,
    createTicket,
    updateTicket,
    deleteTicket
};
