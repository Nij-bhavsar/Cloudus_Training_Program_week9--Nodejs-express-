import express from 'express';

import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from '../controllers/category.controller.js';

import validateRequest from '../middleware/validateRequest.js';

import {
    createCategorySchema,
    updateCategorySchema,
    categoryIdParamSchema
} from '../validators/category.validator.js';

const router = express.Router();

// for showing all categories
router.get("/", getAllCategories);

// for showing categories by id
router.get(
    "/:id",
    validateRequest(categoryIdParamSchema),
    getCategoryById
);

// for creating category
router.post(
    "/",
    validateRequest(createCategorySchema),
    createCategory
);

// for updating the category
router.put(
    "/:id",
    validateRequest(updateCategorySchema),
    updateCategory
);

// for deleting the category
router.delete(
    "/:id",
    validateRequest(categoryIdParamSchema),
    deleteCategory
);

export default router;
