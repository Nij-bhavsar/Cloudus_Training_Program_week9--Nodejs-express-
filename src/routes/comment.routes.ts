import express from 'express';

import {
    getAllComments,
    getCommentById,
    createComment,
    updateComment,
    deleteComment
} from '../controllers/comment.controller.js';

import validateRequest from '../middleware/validateRequest.js';
import authenticateUser from '../middleware/auth.js';
import authorizeRoles from '../middleware/authorizeRoles.js';

import {
    createCommentSchema,
    updateCommentSchema,
    commentIdParamSchema
} from '../validators/comment.validator.js';

const router = express.Router();

// protected route 
router.use(authenticateUser);

// get all comments
router.get(
    "/",
    authorizeRoles("admin", "agent"), 
    getAllComments);

// get comment by id
router.get(
    "/:id",
    authorizeRoles("admin", "agent", "user"),
    validateRequest(commentIdParamSchema),
    getCommentById
);

// for creating comment
router.post(
    "/",
    authorizeRoles("admin", "agent", "user"),
    validateRequest(createCommentSchema),
    createComment
);

// for updating the comment
router.put(
    "/:id",
    authorizeRoles("admin", "agent"),
    validateRequest(updateCommentSchema),
    updateComment
);

// for deleting the comment
router.delete(
    "/:id",
    authorizeRoles("admin", "agent"),
    validateRequest(commentIdParamSchema),
    deleteComment
);

export default router;
