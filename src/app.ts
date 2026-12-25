import express from "express";
import logger from "./middleware/logger.js";
import errorHandler from "./middleware/errorHandler.js";
import categoryRoutes from "./routes/category.routes.js"
const app = express();

// global middleware
app.use(express.json());
app.use(logger);

// route registration
app.use('/api/categories', categoryRoutes);

// error handler
app.use(errorHandler);

export default app;