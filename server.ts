import "dotenv/config";
import app from "./src/app.js";

// acquire the port number
const PORT = Number(process.env.PORT) || 3000;

// start the server
app.listen(PORT, () => {
    console.log(`Service running on http://localhost:${PORT}`);
});