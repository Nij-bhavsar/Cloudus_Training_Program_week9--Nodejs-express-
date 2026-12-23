const express = require("express");

const app = express ();

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to the staring of service-desk-api-project"
    })
})


app.listen(3000, () => {
    console.log(`service running on http://localhost:3000`)
})
