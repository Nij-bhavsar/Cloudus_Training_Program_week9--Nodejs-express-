import type { RequestHandler } from "express";

const logger: RequestHandler = (req, res, next) => {
    const startTime = Date.now();

    // when the execution finishes then this executes the duration
    res.on('finish', () => {
        const duration = Date.now() - startTime;

        console.log(
            `${req.method} ${req.originalUrl} | Status:${res.statusCode} | ${duration}ms`
        );
    });
    next();
};

export default logger;
