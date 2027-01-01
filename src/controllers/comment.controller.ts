import Comment from "../models/comment.model.js";
import Ticket from "../models/ticket.model.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";
import type { CommentDocument } from "../models/comment.model.js";

// convert comment document into response object
function formatComment(comment: CommentDocument) {
    return {
        id: comment._id.toString(),
        ticketId: comment.ticketId.toString(),
        message: comment.message,
        createdAt: comment.createdAt.toISOString(),
        updatedAt: comment.updatedAt.toISOString()
    };
}

// get all comments function
async function getAllComments(req: Request, res: Response) {

    // Get authenticated user
    const user = req.user!;

    // Admin can access all comments
    if (user.role === "admin") {
        const comments = await Comment.find();

        return sendSuccess(
            res,
            200,
            "All comments are fetched successfully",
            comments.map(formatComment)
        );
    }

    // Get tickets assigned to the logged-in agent
    const assignedTickets = await Ticket.find({
        assignedTo: user.id
    }).select("_id");

    const assignedTicketIds = assignedTickets.map(
        (ticket) => ticket._id
    );

    // Get comments only for assigned tickets
    const filteredComments = await Comment.find({
        ticketId: { $in: assignedTicketIds }
    });

    return sendSuccess(
        res,
        200,
        "Comments fetched successfully",
        filteredComments.map(formatComment)
    );
}

// comment by id function
async function getCommentById(req: Request, res: Response) {
    const commentId = req.params.id;

    // Find comment
    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(404, "Comment does not exist!!");
    }

    // Find associated ticket
    const ticket = await Ticket.findById(comment.ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!!");
    }

    // Get authenticated user
    const user = req.user!;

    // Check ticket ownership and assignment
    if (
        user.role === "user" &&
        ticket.createdBy.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this comment!!!"
        );
    }

    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to access this comment!!!"
        );
    }

    return sendSuccess(
        res,
        200,
        "Comment retrieved successfully",
        formatComment(comment)
    );
}

// to create comment function
async function createComment(req: Request, res: Response) {
    const { ticketId, message } = req.body;

    // check whether the ticket exists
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
            "You do not have permission to comment this ticket!!!"
        );
    }

    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to comment on this ticket!!!"
        );
    }

    // create new comment
    const newComment = await Comment.create({
        ticketId: ticket._id,
        message
    });

    // send success response
    return sendSuccess(
        res,
        201,
        "Comment created successfully",
        formatComment(newComment)
    );
}

// update comments function
async function updateComment(req: Request, res: Response) {
    const commentId = req.params.id;

    // find existing comment
    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(404, "Comment does not exist!!");
    }

    // find associated ticket
    const ticket = await Ticket.findById(comment.ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!!");
    }

    // get authenticated user
    const user = req.user!;

    // check agent assignment
    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to update this comment!!!"
        );
    }

    const { message } = req.body;

    // check whether submitted data is unchanged
    if (comment.message === message) {
        throw new ApiError(
            400,
            "No changes detected in comment data"
        );
    }

    // update comment properties
    comment.message = message;

    await comment.save();

    return sendSuccess(
        res,
        200,
        "Comment is modified!",
        formatComment(comment)
    );
}

// delete comment function
async function deleteComment(req: Request, res: Response) {
    const commentId = req.params.id;

    // find comment
    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(404, "Comment does not exist!!");
    }

    // find associated ticket
    const ticket = await Ticket.findById(comment.ticketId);

    if (!ticket) {
        throw new ApiError(404, "Ticket does not exist!!");
    }

    // get authenticated user
    const user = req.user!;

    // check agent assignment
    if (
        user.role === "agent" &&
        ticket.assignedTo?.toString() !== user.id
    ) {
        throw new ApiError(
            403,
            "You do not have permission to delete this comment!!!"
        );
    }

    // delete the comment
    await Comment.findByIdAndDelete(commentId);

    return sendSuccess(
        res,
        200,
        "Comment deleted successfully!",
        formatComment(comment)
    );
}

export {
    getAllComments,
    getCommentById,
    createComment,
    updateComment,
    deleteComment
};
