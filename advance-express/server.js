import dotenv from "dotenv";
import app from "./app.js";

// Load environment variables
dotenv.config();

// Get port from environment
const PORT = process.env.PORT || 3000;

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:3000/`);
});
