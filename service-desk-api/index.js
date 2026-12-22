const express = require("express");

const app = express();

const ticketRoutes = require("./routes/ticketRoutes");
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

// Parse incoming JSON data
app.use(express.json());

// Logging middleware
app.use(logger);

// Main API route
app.use("/api/tickets", ticketRoutes);

// Handle unknown routes
app.use((req, res, next) => {
  const error = new Error("Route not found");
  error.status = 404;
  next(error);
});

// Central error handler (must come after routes)
app.use(errorHandler);

// Start the server
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
