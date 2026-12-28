import express from "express";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import categoryRoutes from "./routes/category.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import { Request, Response } from "express";
import { sendError } from "./utils/response.js";
const app = express();

// global middleware
app.use(express.json());
app.use(logger);

// starting server message
app.get('/', (req: Request, res: Response) => {
    res.status(200).json({
        message: "service-desk-api is started"
    })
})
// category route registration
app.use('/api/categories', categoryRoutes);

// ticket route registration
app.use('/api/tickets', ticketRoutes);

// comment route registration
app.use('/api/comments', commentRoutes);

// error handler
app.use(errorHandler);

// Unknown route handler
app.use((req: Request, res: Response) => {
    return sendError(
        res,
        404,
        `Route not found: ${req.method} ${req.originalUrl}`
    );
});

export default app;