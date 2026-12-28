import { categories } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";
import { Category } from "../Interfaces/category.interface.js";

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
        throw new ApiError(404, `Category does not exist`);
    }

    return sendSuccess(_res, 200, "Category retrieved successfully", category);
}

// to create category function
function createCategory (req: Request, res: Response) {
    const {name} = req.body;

    // to validate the category name
    if(typeof name !== 'string' || !name.trim()) {
        throw new ApiError(400, 'Category name is required');
    }

    // to remove unnecessary whitespace
    const categoryName = name.trim();

    // check for duplicate category
    const isDuplicate = categories.some(
        (item) => item.name.toLowerCase() === categoryName.toLowerCase()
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

// update category function

function updateCategory (req: Request, res: Response) {
    const categoryId = Number(req.params.id);

    if(!Number.isInteger(categoryId) || categoryId <= 0) {
        throw new ApiError(400, 'invalid category');
    }

    const category = categories.find(c => c.id === categoryId);

    if(!category) {
        throw new ApiError(404, 'Category does not exist!');
    }

    const {name} =req.body;
    
    // validates the category name
    if(typeof name !== 'string' || !name.trim()) {
        throw new ApiError(400, 'Category name is required');
    }

    const categoryName = name.trim();

    const isDuplicate = categories.some(
        (item) => 
            item.id !== categoryId &&
            item.name.toLowerCase() === categoryName.toLowerCase()
    );

    if(isDuplicate) {
        throw new ApiError(409, 'category is already exists');
    }

    category.name = categoryName;

    return sendSuccess(res, 200, 'Category is modified!', categoryName);
}

// delete category function
function deleteCategory(req: Request, res: Response) {
    const categoryId = Number(req.params.id);

    // validates the id
    if(!Number.isInteger(categoryId) || categoryId <= 0) {
        throw new ApiError(400, 'invalid category');
    }

    const category = categories.find(item => item.id === categoryId);

    if(!category) {
        throw new ApiError(404, 'Category does not exist');
    }

    // find the category index
    const index = categories.findIndex((item) => item.id === categoryId);

    // deletes the category
    const deleteCategory = categories.splice(index, 1);

    return sendSuccess(res, 200, 'Category deleted successfully', deleteCategory[0] );
}

export {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
};
