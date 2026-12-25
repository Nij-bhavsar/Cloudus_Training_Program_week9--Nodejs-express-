function sendSuccess(res, statusCode, message, data) {
    return res.status(statusCode).json({
        success: true,
        message,
        data
    });
}
function sendError(res, statusCode, message) {
    return res.status(statusCode).json({
        success: false,
        message
    });
}
export { sendSuccess, sendError };
