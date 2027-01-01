import Category from "../models/category.model.js";
import { sendSuccess } from "../utils/response.js";
import type { Request, Response } from "express";
import ApiError from "../utils/ApiError.js";

// all category function
async function getAllCategories(_req: Request, res: Response) {
    const categories = await Category.find();

    // prepare category response
    const safeCategories = categories.map((category) => ({
        id: category._id.toString(),
        name: category.name
    }));

    return sendSuccess(
        res,
        200,
        "All categories are fetched successfully",
        safeCategories
    );
}

// category by id function
async function getCategoryById(req: Request, res: Response) {
    const categoryId = req.params.id;

    // find category by MongoDB ID
    const category = await Category.findById(categoryId);

    if (!category) {
        throw new ApiError(404, "Category does not exist!!");
    }

    // prepare category response
    const safeCategory = {
        id: category._id.toString(),
        name: category.name
    };

    return sendSuccess(res, 200, "Category retrieved successfully", safeCategory);
}

// to create category function
async function createCategory(req: Request, res: Response) {
    const { name } = req.body;

    // check for duplicate category
    const existingCategory = await Category.findOne({
        name: name.trim()
    }).collation({
        locale: "en",
        strength: 2
    });

    if (existingCategory) {
        throw new ApiError(409, "Category already exists!!");
    }

    // create category in MongoDB
    const newCategory = await Category.create({
        name
    });

    // prepare category response
    const safeCategory = {
        id: newCategory._id.toString(),
        name: newCategory.name
    };

    return sendSuccess(res, 201, "Category created successfully", safeCategory);
}

// update category function
async function updateCategory(req: Request, res: Response) {
    const categoryId = req.params.id;

    // find category
    const category = await Category.findById(categoryId);

    if (!category) {
        throw new ApiError(404, "Category does not exist!!");
    }

    const { name } = req.body;

    // check for duplicate category
    const existingCategory = await Category.findOne({
        name: name.trim(),
        _id: { $ne: categoryId }
    }).collation({
        locale: "en",
        strength: 2
    });

    if (existingCategory) {
        throw new ApiError(409, "Category already exists!!");
    }

    // update category name
    category.name = name;

    await category.save();

    // prepare category response
    const safeCategory = {
        id: category._id.toString(),
        name: category.name
    };

    return sendSuccess(res, 200, "Category is modified!", safeCategory);
}

// delete category function
async function deleteCategory(req: Request, res: Response) {
    const categoryId = req.params.id;

    // delete category from MongoDB
    const deletedCategory = await Category.findByIdAndDelete(categoryId);

    if (!deletedCategory) {
        throw new ApiError(404, "Category does not exist!!");
    }

    // prepare category response
    const safeCategory = {
        id: deletedCategory._id.toString(),
        name: deletedCategory.name
    };

    return sendSuccess(res, 200, "Category deleted successfully!", safeCategory);
}

export {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
};
