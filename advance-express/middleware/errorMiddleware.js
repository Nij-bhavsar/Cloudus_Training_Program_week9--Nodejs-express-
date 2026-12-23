const errorMiddleware = (err, req, res, next) => {

    // default status code
    const statusCode = err.statusCode || 500;

    // default error msg
    const message = err.message || "Internal Server Error";

    res.status(statusCode).json({
        success: false,
        status: err.status || "error",
        message: message
    });
}

export default errorMiddleware;