import express from "express";

import userRoutes from "./routes/userRoutes.js";

// Create Express application
const app = express();

// Middleware
app.use(express.json());

// Register routes
app.use("/api/users", userRoutes);

// Default route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to Advanced Express API"
    });
});

// Export application
export default app;
