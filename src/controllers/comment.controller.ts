import { comments, tickets } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// get all comments function
function getAllComments(req: Request, res: Response) {

    // Get authenticated user
    const user = req.user!;

    // Admin can access all comments
    if (user.role === "admin") {
        return sendSuccess(
            res,
            200,
            "All comments are fetched successfully!",
            comments
        );
    }

    // Get tickets assigned to the logged-in agent
    const assignedTicketIds = tickets
        .filter((ticket) => ticket.assignedTo === user.id)
        .map((ticket) => ticket.id);

    // Get comments only for assigned tickets
    const filteredComments = comments.filter(
        (comment) => assignedTicketIds.includes(comment.ticketId)
    );

    return sendSuccess(
        res,
        200,
        "Comments fetched successfully!",
        filteredComments
    );
}

// comment by id function
function getCommentById(req: Request, res: Response) {
    const commentId = Number(req.params.id);

    // Find comment
    const comment = comments.find(
        (item) => item.id === commentId
    );

    if (!comment) {
        throw new ApiError(404, "Comment does not exist");
    }

    // Find associated ticket
    const ticket = tickets.find(
        (item) => item.id === comment.ticketId
    );

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // Get authenticated user
    const user = req.user!;

    // Check ticket ownership and assignment
    if (
        user.role === "user" &&
        ticket.createdBy !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this comment"
        );
    }

    if (
        user.role === "agent" &&
        ticket.assignedTo !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this comment"
        );
    }

    return sendSuccess(
        res,
        200,
        "Comment retrieved successfully",
        comment
    );
}

// to create comment function
function createComment(req: Request, res: Response) {
    const currentTime = new Date().toISOString();
    const { ticketId, message } = req.body;

    // check whether the ticket exists
    const ticket = tickets.find(
        (item) => item.id === ticketId
    );

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!!");
    }

    // get authenticated user
    const user = req.user!;

    // check ticket ownership and assignment
    if(user.role === "user" && ticket.createdBy !== user.id) {
        throw new ApiError(403, "You do not have permission to comment this ticket!");
    }

    if(user.role === "agent" && ticket.assignedTo !== user.id) {
        throw new ApiError(403, "You do not have permission to comment on this ticket!");
    }

    // generating new ID
    const newId = comments.length > 0
        ? Math.max(...comments.map((item) => item.id)) + 1
        : 1;

    // create new comment
    const newComment = {
        id: newId,
        ticketId,
        message,
        createdAt: currentTime,
        updatedAt: currentTime
    };

    // storing the new comment
    comments.push(newComment);

    // send success response
    return sendSuccess(res, 201, "Comment created successfully", newComment);
}

// update comments function
function updateComment(req: Request, res: Response) {
    const commentId = Number(req.params.id);

    // find existing comment
    const comment = comments.find(item => item.id === commentId);

    if (!comment) {
        throw new ApiError(404, "Comment does not exist!");
    }

    // find associated ticket
    const ticket = tickets.find((item) => item.id === comment.ticketId);

    if(!ticket) {
        throw new ApiError(404, "Ticket does not exist");
    }

    // get authenticated user
    const user = req.user!;

    // check agent assignment
    if(user.role === "agent" && ticket.assignedTo !== user.id) {
        throw new ApiError(403, "You do not have permission to update this comment!");
    }

    const { message } = req.body;

    // check whether submitted data is unchanged
    if (comment.message === message) {
        throw new ApiError(400, "No changes detected in comment data");
    }

    // update comment properties
    comment.message = message;
    comment.updatedAt = new Date().toISOString();

    return sendSuccess(res, 200, "Comment is modified!", comment);
}

// delete comment function
function deleteComment(req: Request, res: Response) {
    const commentId = Number(req.params.id);

    // find comment index
    const index = comments.findIndex(item => item.id === commentId);

    if (index === -1) {
        throw new ApiError(404, "Comment does not exist");
    }

    // get existing comment
    const comment = comments[index];

    // find associated ticket
    const ticket = tickets.find((item) => item.id === comment.ticketId);

    if(!ticket) {
        throw new ApiError(404, "Ticket does not exist")
    }

    // get authenticated user
    const user = req.user!;

    // check agent assignment
    if(user.role === "agent" && ticket.assignedTo !== user.id) {
        throw new ApiError(403, "You do not have permission to delete this comment!!");
    }

    // delete the comment
    const deletedComment = comments.splice(index, 1);

    return sendSuccess(res, 200, "Comment deleted successfully", deletedComment[0]);
}

export {
    getAllComments,
    getCommentById,
    createComment,
    updateComment,
    deleteComment
};
