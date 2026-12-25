import express from 'express';
import {
    getAllCategories,
    getCategoryById,
    createCategory,
    // updateCategory,
    // deleteCategory
} from '../controllers/category.controller.js'

const router = express.Router();

// for showing all categories
router.get("/", getAllCategories);

// for showing categories by id
router.get("/:id", getCategoryById);

// for creating category
router.post("/", createCategory);

// // for updating the category
// router.put("/:id", updateCategory);

// // for deleting category
// router.delete("/:id", deleteCategory);

export default router;