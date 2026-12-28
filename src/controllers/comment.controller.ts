import { comments, tickets } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// get all comments function
function getAllComments(_req: Request, res: Response) {
    return sendSuccess(res, 200, "All comments are fetched successfully!", comments);
}

// comment by id function
function getCommentById(req: Request, res: Response) {
    const commentId = Number(req.params.id);

    // Validate comment ID
    if (!Number.isInteger(commentId) || commentId <= 0) {
        throw new ApiError(400, 'Invalid comment ID');
    }
   
    const comment = comments.find(
        (item) => item.id === commentId
    );

    if(!comment) {
        throw new ApiError(404, `Comment does not exist`);
    }

    return sendSuccess(res, 200, "Comment retrieved successfully", comment);
}

// to create comment function
function createComment (req: Request, res: Response) {
    
    const currentTime = new Date().toISOString();
    const { ticketId, message } = req.body;

    // validate ticket ID
    if (!Number.isInteger(ticketId) || ticketId <= 0) {
        throw new ApiError(400, "Invalid Ticket ID!!");
    }

    // check whether the ticket exists.
    const ticket = tickets.find(
        (item) => item.id === ticketId
    );

    if(!ticket) {
        throw new ApiError(404, "Ticket does not exist!!");
    }

    // to validate the comment message
    if(typeof message !== 'string' || !message.trim()) {
        throw new ApiError(400, 'Comment message is required');
    }

    // to remove unnecessary whitespace
    const commentMessage = message.trim();

    // generating new ID
    const newId = comments.length > 0
        ? Math.max(...comments.map((item) => item.id)) + 1
        :1;

    // create new comment
    const newComment = {
        id: newId,
        ticketId,
        message: commentMessage,
        createdAt: currentTime,
        updatedAt: currentTime
    };

    // storing the new comment
    comments.push(newComment);

    // send success response
    return sendSuccess(res, 201,"Comment created successfully", newComment)
}

// update comments function

function updateComment (req: Request, res: Response) {
    const commentId = Number(req.params.id);

    // validate comment ID
    if(!Number.isInteger(commentId) || commentId <= 0) {
        throw new ApiError(400, 'invalid comment ID');
    }

    // find existing comment
    const comment = comments.find(item => item.id === commentId);

    if(!comment) {
        throw new ApiError(404, 'Comment does not exist!');
    }

    const {message} =req.body;
    
    // validates the comment message
    if(typeof message !== 'string' || !message.trim()) {
        throw new ApiError(400, 'Comment message is required');
    }

    // removes unnecessary whitespace
    const commentMessage = message.trim();

    // check whether submitted data is unchanged
    if(comment.message === commentMessage) {
        throw new ApiError(400, 'No changes detected in comment data');
    }

    // update comment properties
    comment.message = commentMessage;
    comment.updatedAt = new Date().toISOString();

    return sendSuccess(res, 200, 'Comment is modified!', comment);
}

// delete comment function
function deleteComment(req: Request, res: Response) {
    const commentId = Number(req.params.id);

    // validates the id
    if(!Number.isInteger(commentId) || commentId <= 0) {
        throw new ApiError(400, 'invalid comment ID');
    }

    // find comment index
    const index = comments.findIndex(item => item.id === commentId);

    if(index === -1) {
        throw new ApiError(404, 'Comment does not exist');
    }

    // deletes the comment
    const deleteComment = comments.splice(index, 1);

    return sendSuccess(res, 200, 'Comment deleted successfully', deleteComment[0] );
}

export {
    getAllComments,
    getCommentById,
    createComment,
    updateComment,
    deleteComment
};
