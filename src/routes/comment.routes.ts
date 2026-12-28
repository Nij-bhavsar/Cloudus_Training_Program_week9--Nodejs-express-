import express from 'express';
import {
    getAllComments,
    getCommentById,
    createComment,
    updateComment,
    deleteComment
} from '../controllers/comment.controller.js';

const router = express.Router();

// get all comments
router.get("/", getAllComments);

// get comment by id
router.get("/:id", getCommentById);

// for creating comment
router.post("/", createComment);

// for updating the comment
router.put("/:id", updateComment);

// for deleting comment
router.delete("/:id", deleteComment);

export default router;