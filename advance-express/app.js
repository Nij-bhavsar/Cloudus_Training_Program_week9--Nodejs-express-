import express from "express";

import userRoutes from "./routes/userRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";

// Create Express application
const app = express();

// Middleware
app.use(express.json());

// Register routes
app.use("/users", userRoutes);

// user by id
app.use("/users/:id", userRoutes);

// adding new user
app.use("/users", userRoutes);

// delete the user
app.use("users/:id", userRoutes);
// Default route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to Advanced Express API"
    });
});

// 404 middleware
app.use(notFoundMiddleware);

// centralized error handling
app.use(errorMiddleware);

// Export application
export default app;
