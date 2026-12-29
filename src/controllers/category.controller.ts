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

    const category = categories.find(
        (item) => item.id === categoryId
    );

    if (!category) {
        throw new ApiError(404, "Category does not exist");
    }

    return sendSuccess(_res, 200, "Category retrieved successfully", category);
}

// to create category function
function createCategory(req: Request, res: Response) {
    const { name } = req.body;

    // check for duplicate category
    const isDuplicate = categories.some(
        (item) => item.name.toLowerCase() === name.toLowerCase()
    );

    if (isDuplicate) {
        throw new ApiError(409, "Category already exists");
    }

    // generating new ID
    const newId = categories.length > 0
        ? Math.max(...categories.map((item) => item.id)) + 1
        : 1;

    // create new category
    const newCategory = {
        id: newId,
        name
    };

    // storing the new category
    categories.push(newCategory);

    // send success response
    return sendSuccess(res, 201, "Category created successfully", newCategory);
}

// update category function
function updateCategory(req: Request, res: Response) {
    const categoryId = Number(req.params.id);

    const category = categories.find(item => item.id === categoryId);

    if (!category) {
        throw new ApiError(404, "Category does not exist!");
    }

    const { name } = req.body;

    // check for duplicate category
    const isDuplicate = categories.some(
        (item) =>
            item.id !== categoryId &&
            item.name.toLowerCase() === name.toLowerCase()
    );

    if (isDuplicate) {
        throw new ApiError(409, "Category already exists");
    }

    // update category name
    category.name = name;

    return sendSuccess(res, 200, "Category is modified!", category);
}

// delete category function
function deleteCategory(req: Request, res: Response) {
    const categoryId = Number(req.params.id);

    // find the category index
    const index = categories.findIndex((item) => item.id === categoryId);

    if (index === -1) {
        throw new ApiError(404, "Category does not exist");
    }

    // delete the category
    const deletedCategory = categories.splice(index, 1);

    return sendSuccess(res, 200, "Category deleted successfully", deletedCategory[0]);
}

export {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
};
