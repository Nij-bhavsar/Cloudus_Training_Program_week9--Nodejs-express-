import app from "./app.js";

// Define server port
const PORT = 3000;

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
