import dotenv from "dotenv";
import app from "./src/app.js";
import connectDB from "./src/config/database.js";

// Load environment variables
dotenv.config();

const PORT = Number(process.env.PORT) || 3000;

// start server after database connection
async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Service running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
}

startServer();
