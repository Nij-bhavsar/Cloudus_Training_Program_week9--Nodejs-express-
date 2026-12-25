import { categories } from "../data/store.js";
import { sendSuccess } from "../utils/response.js";
function getAllCategories(_req, res) {
    return sendSuccess(res, 200, "All categories are fetched successfully!", categories);
}
function getCategoryById(_req, _res) {
}
export { getAllCategories, getCategoryById
// createCategory,
// updateCategory,
// deleteCategory
 };
