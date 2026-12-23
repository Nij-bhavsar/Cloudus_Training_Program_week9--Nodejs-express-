import AppError from "../utils/AppError.js"


const notFoundMiddleware = (req, res, next) => {
    throw new AppError(`Route "${req.originalUrl}" not found`, 404);
};

export default notFoundMiddleware;