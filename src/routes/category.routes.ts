import express from 'express';

import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
} from '../controllers/category.controller.js';

import validateRequest from '../middleware/validateRequest.js';
import authenticateUser from '../middleware/auth.js';
import authorizeRoles from '../middleware/authorizeRoles.js';

import {
    createCategorySchema,
    updateCategorySchema,
    categoryIdParamSchema
} from '../validators/category.validator.js';

const router = express.Router();

// protected route
router.use(authenticateUser);

// for showing all categories
router.get(
    "/",
    authorizeRoles("admin"),
    getAllCategories);

// for showing categories by id
router.get(
    "/:id",
    authorizeRoles("admin"),
    validateRequest(categoryIdParamSchema),
    getCategoryById
);

// for creating category
router.post(
    "/",
    authorizeRoles("admin"),
    validateRequest(createCategorySchema),
    createCategory
);

// for updating the category
router.put(
    "/:id",
    authorizeRoles("admin"),
    validateRequest(updateCategorySchema),
    updateCategory
);

// for deleting the category
router.delete(
    "/:id",
    authorizeRoles("admin"),
    validateRequest(categoryIdParamSchema),
    deleteCategory
);

export default router;
