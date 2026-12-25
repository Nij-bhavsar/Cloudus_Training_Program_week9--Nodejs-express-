import { sendError } from "../utils/response.js";
const errorHandler = (err, _req, res, next) => {
    const error = err instanceof Error
        ? err
        : new Error(String(err));
    if (res.headersSent) {
        return next(error);
    }
    const isExpectedClientError = Number.isInteger(error.statusCode) &&
        error.statusCode >= 400 &&
        error.statusCode < 500;
    const statusCode = isExpectedClientError ? error.statusCode : 500;
    const message = isExpectedClientError
        ? error.message
        : 'Internal server error';
    if (statusCode === 500) {
        console.log(err);
    }
    return sendError(res, statusCode, message);
};
export default errorHandler;
