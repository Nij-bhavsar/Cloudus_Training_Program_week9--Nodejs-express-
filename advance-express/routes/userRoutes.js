import express from "express";

const router = express.Router();

// GET all users
router.get("/", (req, res) => {
    res.status(200).json({
        message: "Users fetched successfully",
        users: [
            { id: 1, name: "Nij" },
            { id: 2, name: "Rahul" }
        ]
    });
});

export default router;
