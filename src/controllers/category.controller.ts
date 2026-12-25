import { categories } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// all category function
function getAllCategories(_req: Request, res: Response) {
    return sendSuccess(res, 200, "All categories are fetched successfully!", categories);
}

// category by id function
function getCategoryById(_req: Request, _res: Response) {
    const categoryId = Number(_req.params.id);

    // Validate category ID
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        throw new ApiError(400, 'Invalid category ID');
    }
   
    const category = categories.find(
        (item) => item.id === categoryId
    );

     if(!category) {
        throw new ApiError(404, 'Category not found');
    }

    return sendSuccess(_res, 200, "Category retrieved successfully", category);
}

// to create category function
function createCategory (req: Request, res: Request) {
    const {name} = req.body;

    // to validate the category name
    if(typeof name !== 'string' || !name.trim()) {
        throw new ApiError(400, 'Category name is required');
    }

    // to remove unnecessary whitespace
    const categoryName = name.trim();

    // check for duplicate category
    const isDuplicate = categories.some(
        (item) => item.name.toLowerCase() === categoryName.toLocaleLowerCase()
    );

    if(isDuplicate) {
        throw new ApiError(409, 'Category already exists');
    }

    // generating new ID
    const newId = categories.length > 0
        ? Math.max(...categories.map((item) => item.id)) + 1
        :1;

    // create new category
    const newCategory = {
        id: newId,
        name: categoryName
    };

    // storing the new category
    categories.push(newCategory);

    // send success response
    return sendSuccess(res, 201,"Category created successfully", newCategory)
}

export {
    getAllCategories,
    getCategoryById,
    createCategory
    // updateCategory,
    // deleteCategory
};
