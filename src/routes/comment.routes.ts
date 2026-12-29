
import express from 'express';

import {
    getAllComments,
    getCommentById,
    createComment,
    updateComment,
    deleteComment
} from '../controllers/comment.controller.js';

import validateRequest from '../middleware/validateRequest.js';

import {
    createCommentSchema,
    updateCommentSchema,
    commentIdParamSchema
} from '../validators/comment.validator.js';

const router = express.Router();

// get all comments
router.get("/", getAllComments);

// get comment by id
router.get(
    "/:id",
    validateRequest(commentIdParamSchema),
    getCommentById
);

// for creating comment
router.post(
    "/",
    validateRequest(createCommentSchema),
    createComment
);

// for updating the comment
router.put(
    "/:id",
    validateRequest(updateCommentSchema),
    updateComment
);

// for deleting the comment
router.delete(
    "/:id",
    validateRequest(commentIdParamSchema),
    deleteComment
);

export default router;
