import type { RequestHandler } from "express";

const logger: RequestHandler = (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;

        console.log(
            `${req.method} ${req.originalUrl} | Status:${res.statusCode} | ${duration}ms`
        );
    });
    next();
};

export default logger;
