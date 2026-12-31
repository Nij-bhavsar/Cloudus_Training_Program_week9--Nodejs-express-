import express from "express";
import defaultMessage from "./utils/default.js";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/auth.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import ticketHistoryRoutes from "./routes/ticketHistory.routes.js";
import userRoutes from "./routes/user.routes.js";
import notFound from "./middleware/notFound.js";

const app = express();

// global middleware
app.use(express.json());
app.use(logger);

// auth route registration
app.use('/api/auth', authRoutes);

// category route registration
app.use('/api/categories', categoryRoutes);

// ticket route registration
app.use('/api/tickets', ticketRoutes);

// comment route registration
app.use('/api/comments', commentRoutes);

// tickethistory route registration
app.use('/api/ticket-history', ticketHistoryRoutes);

// user route registration
app.use('/api/users', userRoutes);

// default message
app.get('/', defaultMessage);

//unknown route handler middleware
app.use(notFound);

// error handler middleware
app.use(errorHandler);

export default app;